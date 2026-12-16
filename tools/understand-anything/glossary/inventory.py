#!/usr/bin/env python3
"""Read pinned Git objects and emit a lexical review queue, without source lines."""
import argparse
from collections import Counter
import hashlib
import json
from pathlib import Path
import re
import subprocess


def exclusion(path, mode, size):
    if not mode.startswith(b'100'):
        return 'link_or_submodule'
    if path.name.startswith('.env') or path.suffix.lower() in {'.pem', '.key', '.p12', '.jks'}:
        return 'sensitive_path'
    if {'node_modules', 'out-docs-domain', 'dist', 'target'} & set(path.parts[:-1]):
        return 'generated_directory'
    if path.name in {'package-lock.json', 'yarn.lock', 'pnpm-lock.yaml'}:
        return 'dependency_lock'
    if int(size) > 2 * 1024 * 1024:
        return 'over_2_MiB'


def texts(repo, sha, stats):
    """Use raw blobs to avoid checkout filters, export-ignore and export-subst."""
    git = ['git', '--no-replace-objects', '-C', str(repo)]
    if subprocess.check_output(git + ['cat-file', '-t', sha]).strip() != b'commit':
        raise ValueError(f'{repo.name} expected commit')
    tree = subprocess.check_output(git + ['ls-tree', '-rlz', sha])
    with subprocess.Popen(git + ['cat-file', '--batch'], stdin=subprocess.PIPE,
                          stdout=subprocess.PIPE) as blobs:
        for record in tree.split(b'\0'):
            if not record:
                continue
            stats['tracked'] += 1
            header, raw_path = record.split(b'\t', 1)
            mode, _, oid, size = header.split()
            path = Path(raw_path.decode())
            skip = exclusion(path, mode, size)
            if skip:
                stats['excluded'][skip] += 1
                continue
            blobs.stdin.write(oid + b'\n')
            blobs.stdin.flush()
            if blobs.stdout.readline().split() != [oid, b'blob', size]:
                raise ValueError(f'{repo.name} invalid object for {path}')
            raw = blobs.stdout.read(int(size))
            if blobs.stdout.read(1) != b'\n':
                raise ValueError(f'{repo.name} incomplete object for {path}')
            if b'\0' in raw:
                stats['excluded']['binary_or_encoding'] += 1
                continue
            try:
                text = raw.decode('utf-8-sig')
            except UnicodeDecodeError:
                stats['excluded']['binary_or_encoding'] += 1
                continue
            stats['scanned'] += 1
            stats['lines'] += len(text.splitlines())
            yield path, text
        blobs.stdin.close()
        if blobs.wait():
            raise ValueError(f'{repo.name} git cat-file failed')


# Match inflections and compounds. Reviewers distinguish examples from prose.
GERMAN = {
    label: re.compile(r'\b(?:' + stem + r')\w*', re.I)
    for label, stem in {
        'Träger': 'träger|traeger', 'Beratungsstelle': 'beratungsstell',
        'Ratsuchende': 'ratsuchend', 'Berater': 'berater|beratende',
        'Fachbereich': 'fachbereich', 'Mandant': 'mandant', 'Erstantwort': 'erstantwort',
        'Anliegen': 'anliegen', 'Anfrage': 'anfrag', 'Einwilligung': 'einwilligung',
        'Datenschutz': 'datenschutz', 'Impressum': 'impressum', 'Besprechung': 'besprechung',
        'Direkteinladung': 'direkteinladung', 'Warteraum': 'warteraum',
    }.items()
}


def decision(repo, path, text):
    if path.suffix.lower() not in {'.md', '.mdx'}:
        return
    if not (path.name.lower().startswith('adr-') or path.parent.name in {'adr', 'adr-drafts'}):
        return
    edition = path.parts[2] if path.parts[:2] == ('site', 'translations') else 'source'
    row = dict(repo=repo, path=str(path), edition=edition)
    if edition != 'de':
        lines = list(enumerate(text.splitlines(), start=1))
        row['terms'] = {}
        for label, pattern in GERMAN.items():
            hits = [n for n, line in lines if pattern.search(line)]
            if hits:
                row['terms'][label] = hits
    return row


# Only emit identifier stems with domain-oriented suffixes. The raw matches
# stay transient, including when a single source file repeats the same name.
STEM = re.compile(
    r'\b([A-Z][a-zA-Z]{3,48}?)(?:Entity|Repository|Service|Facade|Controller|'
    r'Dto|DTO|Event|Model|Request|Response|Status|Type|Settings|Permission|'
    r'State|Mapper|Command|Policy|Role)\b')
GENERIC = set("""Base Default Abstract Test Generic Error ApiResponse Http HttpClient
    Request Response HttpServlet Servlet WebClient Rest ClientResponse Application
    AuthenticationException SecurityContext Executor Data Page Form Component
    App Root Global View Modal Local Loading SpringBoot Json Object Config
    Return Keyboard Mockito Mouse Abort Enum ILogging Network Pointer Custom
    Current Link Display With Path Source Change Focus Sync Theme Icon
    Element Live Preview Event Relation Group Access LockMode Generation""".split())
CODE = {'.java', '.ts', '.tsx', '.js', '.jsx', '.mjs', '.go', '.py', '.sql'}


def key(term):
    return re.sub(r'[\W_]', '', term).casefold()


def candidates(catalog, counts, code_counts, examples, headings):
    known = set()
    for concept in json.loads(catalog)['concepts']:
        known.add(key(concept['id']))
        for lang in ('de', 'en'):
            known.add(key(concept[lang]['term']))
            known.update(map(key, concept['aliases'][lang]))
        known.update(key(t['term']) for t in concept['deprecatedTerms'])
    queue = []
    for stem, count in counts.items():
        if count < 3 or not code_counts[stem] or stem in GENERIC or key(stem) in known:
            continue
        if stem.endswith('s') and key(stem[:-1]) in known:
            continue
        words = re.sub(r'([a-z])([A-Z])', r'\1 \2', stem).lower()
        match = re.compile(r'\b' + words + r's?\b')
        hits = sum(bool(match.search(title)) for title in headings)
        queue.append(dict(stem=stem, files=count, codeFiles=code_counts[stem],
                          adrHeadings=hits, example=examples[stem]))
    queue.sort(key=lambda c: (-bool(c['adrHeadings']), -c['files'], c['stem']))
    return queue[:100]


def inventory(root, pins, catalog):
    if not isinstance(pins, dict) or not pins:
        raise ValueError('Expected a non-empty repository to commit mapping')
    counts = Counter()
    code_counts = Counter()
    examples = {}
    headings = []
    adrs = []
    repositories = {}
    evidence = {}
    changed = set()
    for row in json.loads(catalog).get('namingReview', {}).get('rows', []):
        for source in row['sources']:
            pair = (source['repository'], source['path'])
            evidence.setdefault(pair, []).append((row['id'], source['line'], source['symbol']))
    checked = sum(map(len, evidence.values()))
    for name, sha in sorted(pins.items()):
        if not re.fullmatch(r'[\w-]+', name) or not re.fullmatch(r'[0-9a-f]{40}', sha):
            raise ValueError('Expected a repository name and full commit SHA')
        stats = dict(commit=sha, tracked=0, scanned=0, lines=0, excluded=Counter())
        repositories[name] = stats
        for path, text in texts(root / name, sha, stats):
            references = evidence.pop((name, str(path)), [])
            if references:
                lines = text.splitlines()
                for finding, line, symbol in references:
                    pattern = rf'(?<!\w){re.escape(symbol)}(?!\w)'
                    if line < 1 or line > len(lines) or not re.search(pattern, lines[line - 1]):
                        changed.add(finding)
            adr = decision(name, path, text)
            if adr:
                adrs.append(adr)
                if adr['edition'] == 'source':
                    title = re.search(r'^# +(.+)$', text, re.M)
                    if title:
                        headings.append(re.sub(r'[\W_]+', ' ', title[1].lower()))
            stems = set(STEM.findall(text))
            counts.update(stems)
            if path.suffix.lower() in CODE:
                code_counts.update(stems)
                for stem in stems:
                    examples.setdefault(stem, f'{name}/{path}')
    for missing in evidence.values():
        changed.update(finding for finding, _, _ in missing)
    return dict(evidenceChecks=dict(checked=checked, changed=sorted(changed)),
                candidates=candidates(catalog, counts, code_counts, examples, headings),
                adrs=adrs, repositories=repositories, catalogSha256=hashlib.sha256(catalog).hexdigest())


def release_pins(path):
    data = json.loads(path.read_bytes())
    if data.get('mode') != 'released-inputs' or data.get('skipped') != []:
        raise ValueError('Expected complete release inputs from ua_sources.py')
    pins = {item['name']: item['sourceSHA'] for item in data['included']}
    if len(pins) != len(data['included']):
        raise ValueError('Duplicate release repository')
    return pins


def summary(report):
    repos = report['repositories'].values()
    total = sum(r['tracked'] for r in repos)
    scanned = sum(r['scanned'] for r in repos)
    adrs = [a for a in report['adrs'] if a['edition'] == 'source']
    mixed = sum(bool(a['terms']) for a in adrs)
    checks = report['evidenceChecks']
    candidates = report['candidates']
    titles = sum(bool(c['adrHeadings']) for c in candidates)
    return (f"### Glossary review\n\n"
            f"Scanned {scanned} of {total} tracked entries across {len(repos)} repositories. "
            f"Compared {checks['checked']} code references. "
            f"{len(checks['changed'])} findings have changed or missing evidence. "
            f"German search terms occur in {mixed} of {len(adrs)} ADR sources. "
            f"Of the top {len(candidates)} candidate identifiers, {titles} also occur in ADR titles. "
            "These are review leads. See tools/understand-anything/glossary/inventory.md "
            "to reproduce the report with the release commits.")


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--repositories', type=Path, required=True)
    inputs = parser.add_mutually_exclusive_group(required=True)
    inputs.add_argument('--pins', type=Path)
    inputs.add_argument('--release-inventory', type=Path)
    parser.add_argument('--summary', action='store_true')
    parser.add_argument('--catalog', type=Path, default=Path(__file__).with_name('catalog.json'))
    args = parser.parse_args()
    pins = release_pins(args.release_inventory) if args.release_inventory else json.loads(args.pins.read_bytes())
    result = inventory(args.repositories, pins, args.catalog.read_bytes())
    print(summary(result) if args.summary else json.dumps(result, indent=2, ensure_ascii=False))
