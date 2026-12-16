# Glossary discovery across repositories

The 16 repositories in [inventory-pins.json](inventory-pins.json) are the scope
of this scan. These are the dev revisions selected on 2026-12-16. The published
graph, deployed services and historical [naming audit](README.md) each have
their own revision history. The inventory never changes the catalog or ADRs.

The graph refresh runs this inventory against the exact release inputs from
`ua_sources.py`. Only aggregate counts go into the Actions run summary. This
advisory step cannot block publication or approve new terms. For the detailed
report use the release manifest's repository and sourceSHA pairs as pins below,
or replace `--pins ...` with `--release-inventory /path/to/inventory.json` if
you have the corresponding local output of `ua_sources.py`.

## Reproduce

From `tools/understand-anything`, set `REPOS` to a directory with a local Git
checkout per repository name. Each checkout must contain its pinned commit.
Python 3 and Git suffice. Keep the report in a private working directory.

```sh
python3 -m unittest glossary/test/inventory_test.py
python3 glossary/inventory.py --repositories "$REPOS" \
  --pins glossary/inventory-pins.json > "$REPORT_DIR/inventory.json"
```

The report records every source SHA and the SHA-256 of the comparison
catalog. By default this is the adjacent working copy of `catalog.json`.
Use `--catalog PATH` to repeat a comparison against earlier catalog bytes.

To refresh, first review the repository list. Fetch `origin dev` in each
checkout and resolve `git rev-parse --verify 'refs/remotes/origin/dev^{commit}'`.
Use the full commit IDs in a new pins file, run the command against it and
review coverage, exclusions and candidate changes before updating the tracked
pins and counts together. An unavailable commit fails the run.

## Coverage on 2026-12-16

| Repository | Tracked entries | Scanned files | Lines |
| --- | ---: | ---: | ---: |
| ORISO-Admin | 4151 | 3491 | 429565 |
| ORISO-AgencyService | 671 | 669 | 83548 |
| ORISO-ConsultingTypeService | 382 | 353 | 41479 |
| ORISO-Database | 55 | 51 | 11852 |
| ORISO-Docs | 1656 | 1343 | 231172 |
| ORISO-ElementCall | 1010 | 824 | 130934 |
| ORISO-Frontend | 9662 | 5807 | 1119958 |
| ORISO-HealthDashboard | 41 | 40 | 4852 |
| ORISO-Helm | 839 | 836 | 140645 |
| ORISO-Keycloak | 170 | 168 | 25699 |
| ORISO-Kubernetes | 197 | 173 | 19005 |
| ORISO-Livekit | 47 | 46 | 6284 |
| ORISO-SigNoz | 21 | 19 | 1333 |
| ORISO-Status | 34 | 32 | 1431 |
| ORISO-TenantService | 604 | 602 | 81759 |
| ORISO-UserService | 4164 | 4160 | 635050 |
| **Total** | **23704** | **18614** | **2964566** |

Each Git tree entry counts once. The scan reads committed UTF-8 blobs,
including tests, specifications, migrations, docs and generated sources.
The 5,090 exclusions comprise 3,129 blobs containing NUL or invalid UTF-8,
1,936 files under `dist`, `target`, `node_modules` or `out-docs-domain`,
11 dependency locks, 7 sensitive paths and 7 blobs over 2 MiB.
Links and submodules are never followed.

## Review the report

- **Candidates** are PascalCase stems from identifiers such as
  `TemporaryAccountSettings` and `DirectInvitationRequest`. Each appears in
  at least three files with a matching suffix, including at least one source
  file from the `CODE` list in [inventory.py](inventory.py). `files` counts
  all matching files, `codeFiles` the source subset and `example` one source
  path. Tests and generated clients can inflate both counts. Catalog IDs,
  DE/EN terms, aliases and deprecated terms are compared without case,
  punctuation or spacing. Generic stems are filtered. Up to 100 candidates
  are listed, prioritising matches in source ADR titles, then file count.
  Common prose, database names and identifiers outside the suffix pattern
  can be missed. Review meaning and existing aliases before adding a term.
- **ADR entries** cover Markdown and MDX files named `ADR-*` or in `adr`
  or `adr-drafts` directories, including amendments and plans. The report
  separates 61 source files from 49 English and 49 German site copies.
  German word stems occur in 40 source files and 35 English copies. German
  copies are counted separately and exempt from this check. Each term lists
  one-based line numbers per path. The scan matches word-initial stems (including Trägerverbund,
  excluding Dachträger). It includes code,
  quotations and intentional bilingual explanations. It does not infer a
  document's language or decide whether a match needs editing.
