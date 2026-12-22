"""Integration checks using a temporary local repository and the public CLI."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

CLI = Path(__file__).resolve().parents[1] / 'inventory.py'


class InventoryTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.repo = self.root / 'ORISO-Sample'
        self.git = lambda *args: subprocess.check_output(
            ['git', '-C', str(self.repo), *args], text=True).strip()
        self.repo.mkdir()
        self.git('init', '-q')

    def scan(self, files):
        for name, data in files.items():
            path = self.repo / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(data if isinstance(data, bytes) else data.encode())
        self.git('add', '-f', '.')
        self.git('-c', 'user.name=Test', '-c', 'user.email=test@example.org',
                 'commit', '-qm', 'sample')
        pins = self.root / 'pins.json'
        pins.write_text(json.dumps({self.repo.name: self.git('rev-parse', 'HEAD')}))
        (self.repo / 'untracked.txt').write_text('local only')
        (self.repo / next(iter(files))).write_text('dirty')
        return json.loads(subprocess.check_output([
            sys.executable, str(CLI), '--repositories', str(self.root), '--pins', str(pins)]))

    def test_pinned_git_coverage_accounts_for_every_entry(self):
        result = self.scan({'a b.sql': 'SELECT 1;\nSELECT 2;', 'blob': b'a\0b',
                            'bad': b'\xff', 'notes.md': 'one', '.env': 'VALUE=private'})
        stats = result['repositories'][self.repo.name]
        self.assertEqual((stats['tracked'], stats['scanned'], stats['lines']), (5, 2, 3))
        self.assertEqual(stats['excluded'], {'binary_or_encoding': 2, 'sensitive_path': 1})
        self.assertNotIn('private', json.dumps(result))

    def test_decisions_are_separate_from_translations_and_do_not_leak_lines(self):
        path = 'docs/adr/001-roster.md'
        text = '# ADR-001: Shift roster\nThe Träger approves.\nBeraterinnen are assigned. PRIVATE'
        result = self.scan({path: text, 'site/translations/en/' + path: text,
                            'site/translations/de/' + path: text})
        decisions = result['adrs']
        self.assertEqual([d['edition'] for d in decisions], ['source', 'de', 'en'])
        self.assertEqual(decisions[0]['path'], path)
        self.assertEqual(decisions[0]['terms'], {'Träger': [2], 'Berater': [3]})
        self.assertNotIn('terms', decisions[1])
        self.assertNotIn('PRIVATE', json.dumps(result))

    def test_recurring_domain_stems_omit_known_aliases_and_generic_names(self):
        result = self.scan({
            'docs/adr/001-roster.md': '# ADR-001: Shift roster\n',
            'model.java': 'class ShiftRosterEntity {} class TenantEntity {} class BaseEntity {}',
            'api.ts': 'interface ShiftRosterDto {} interface TenantDto {} interface BaseDto {}',
            'tests.ts': 'new ShiftRosterService(); new TenantService(); new BaseService();',
        })
        self.assertEqual([x['stem'] for x in result['candidates']], ['ShiftRoster'])
        self.assertEqual(result['candidates'][0]['files'], 3)
        self.assertEqual(result['candidates'][0]['adrHeadings'], 1)

    def test_docs_alone_cannot_generate_an_identifier_candidate(self):
        result = self.scan({'notes.md': 'RosterEntity', 'graph.json': '"RosterEntity"',
                            'docs/adr/001.md': '# Roster\nRosterService'})
        self.assertEqual(result['candidates'], [])

    def test_rejects_moving_refs_before_reading_any_repository(self):
        pins = self.root / 'pins.json'
        pins.write_text(json.dumps({self.repo.name: 'origin/dev'}))
        result = subprocess.run([sys.executable, str(CLI), '--repositories', str(self.root),
                                 '--pins', str(pins)], capture_output=True, text=True)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn('full commit SHA', result.stderr)
        self.assertEqual(result.stdout, '')

    def test_release_summary_uses_release_pins_without_exposing_source_paths(self):
        report = self.scan({'docs/adr/001-private.md': '# Roster\nThe Träger approves.'})
        sha = report['repositories'][self.repo.name]['commit']
        inventory = self.root / 'inventory.json'
        inventory.write_text(json.dumps({'mode': 'released-inputs', 'skipped': [],
            'included': [{'name': self.repo.name, 'sourceSHA': sha}]}))
        command = [sys.executable, str(CLI), '--repositories', str(self.root),
                   '--release-inventory', str(inventory), '--summary']
        result = subprocess.check_output(command, text=True)
        self.assertIn('1 of 1 tracked', result)
        self.assertIn('1 of 1 ADR', result)
        self.assertNotIn('private', result)
        inventory.write_text(json.dumps({'mode': 'released-inputs', 'skipped': ['omitted']}))
        self.assertNotEqual(subprocess.run(command, capture_output=True).returncode, 0)

    def test_release_checks_pinned_naming_lines_without_saving_source_text(self):
        self.scan({'model.java': 'class DemoEntity {} // internal detail'})
        catalog = self.root / 'catalog.json'
        sources = [{'repository': self.repo.name, 'path': 'model.java',
                    'line': 1, 'symbol': symbol} for symbol in ['DemoEntity', 'FormerName', 'Entity']]
        catalog.write_text(json.dumps({'concepts': [], 'namingReview': {'rows': [
            {'id': source['symbol'], 'sources': [source]} for source in sources]}}))
        result = json.loads(subprocess.check_output([sys.executable, str(CLI),
            '--repositories', str(self.root), '--pins', str(self.root / 'pins.json'),
            '--catalog', str(catalog)]))
        self.assertEqual(result['evidenceChecks'], {'checked': 3, 'changed': ['Entity', 'FormerName']})
        self.assertNotIn('internal detail', json.dumps(result))
