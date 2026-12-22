# Understand Anything: reliable source evidence

Developers need a graph that tells them which revision it describes, keeps uncertain
relationships visibly uncertain, and fails when an update is incomplete. This directory
owns the ORISO graph producer, delivery client, semantic models, platform builder and
compatibility patch. It replaces machine-local scripts with a reproducible release.
Delivery is tracked in [ORISO-Docs#110](https://github.com/OpenResilienceInitiative/ORISO-Docs/issues/110).

A current graph is source evidence. It does not establish that a deployed application,
encrypted conversation, deletion or notification works for a real user. Ordered flows link
to source and test definitions; only separately recorded executions establish runtime results.

## One generation, one source vector

```mermaid
flowchart LR
  R[Fetch every declared source ref] --> S[Immutable source snapshots]
  S --> X[Extract identities and dependencies]
  X --> E[Assess semantic claims and ordered flows]
  E --> A[Build platform and supergraph]
  A --> V[Validate schema, identities, coverage and checksums]
  V --> P[Atomic current pointer]
  P --> D[Download named immutable generation]
  D --> C[Validate then atomically publish local cache]
  C --> U[Same source for Codex, Claude and viewer]
```

`bundle/` owns the generation contract, publication, transport and rollback. A manifest
binds full source SHAs and refs, successful fetch timestamps, graph files, checksums,
coverage and the generation identifier. Graphs and metadata are sealed together. A failed
required source, build, validation or transfer leaves the last complete generation intact.
`current` is a symlink to an immutable generation; readers resolve it once and fetch that
specific generation. `previous` preserves a complete rollback package.

The public producer uses the exact tag and full commit of each repository in the
published release manifest. Branch-based generations are available for local source
inspection. The producer requires all declared sources to fetch successfully and analyses
them in detached snapshots.

## Install a producer and consumer together

`toolchain.lock.json` pins the upstream repository commit, ORISO patch checksum, Node image
digest, package manager and TypeScript version. `package-lock.json` pins the ORISO dependency
tree. The upstream MIT license remains in the installed upstream checkout. The ORISO patch
is maintained beside its tests; upstream caches are not edited during development.

```bash
# Hosted producer: builds inside the exact locked Node container.
# Agent profile installation is deliberately excluded from this deployment.
python3 install.py --runtime-root /opt/oriso-understand/toolchain --docker

# macOS / local: optionally expose the installed tools to an agent profile.
python3 install.py --runtime-root /path/to/oriso-ua-runtime \
  --profile /path/to/agent-profile
```

Choose explicit absolute directories. Installation creates a content-addressed release,
then updates `current` after successful dependency installation and core/dashboard builds.
It preserves `previous`. The optional `--profile` flag exposes the same reviewed `oriso-graph` skill to `.agents`
(Codex) and `.claude`, and supplies `bin/ua-pull` and `bin/ua-dashboard`. Put that `bin` on
PATH. Existing non-symlink skill/launcher files are refused rather than overwritten.
Older personal plugin caches can remain installed as historical tools; the ORISO entrypoints
must use this release. Hosted deployment must omit `--profile`; it installs runtime tooling only.
Do not point ORISO workflows at a generic unpatched prebuilt viewer.

## Release publication

ORISO-Helm dispatches `platform-release-published` after publishing a stable platform
release and its exact source manifest. Docs builds and verifies the graph generation
from those tags and full SHAs. The graph refresh workflow publishes attested archives.
The public-site workflow activates the hub and viewer and reads the new generation back
from `understand.oriso.org`. Manual publication uses the same published release contract.
The scheduled release alarm checks publication freshness. See [release inputs](bundle/RELEASE-INPUTS.md)
and [hosted production](hosted-viewer/PRODUCTION.md).

`ua-node` runs the locked image. `UA_NATIVE_NODE=1` selects native Node for local development.
`UA_CORE` can select a test core. Installed releases derive the pinned core path.
`UA_MOUNT_ROOT` controls the Docker filesystem mount. `UA_BASE` is the graph input root.
Aggregate tools write to explicit staging outputs. The producer's
`--max-old-space-size=2048` sets the Node heap limit during aggregate generation.
The former PreDev cron is historical.

## Nightly development graphs

[Understand development graphs](../../.github/workflows/ua-development-graphs.yml)
builds the repo graphs, Platform graph, and Supergraph daily at 02:00 UTC. It pins the
current Docs `dev` commit and each public repository's development source commit.
The GitHub Actions run stores the validated generation as `oriso-development-graphs`
for 14 days. The production viewer and released archives use the stable platform
release workflow above.

Download a successful run's artifact into a directory and query it from an ORISO checkout:

```bash
gh run download RUN_ID --repo OpenResilienceInitiative/ORISO-Docs \
  --name oriso-development-graphs --dir ./oriso-development-graphs
ua-pull --generation ./oriso-development-graphs --query "Fallübergabe"
```

## Pull and use the graph

For development, query the last successfully published nightly snapshot:

```bash
ua-pull --dev --overview
ua-pull --dev --query "case handover" --limit 5
```

In the Docs checkout, run `bash tools/understand-anything/ua-pull.sh` with
the same arguments if the profile command is unavailable. The nightly workflow
publishes one compressed Platform Graph to the `ua-dev-context` Git ref. The CLI
checks the ref and fetches the snapshot on the first query or when it changes.
`--overview` lists capability IDs and services. `--query` returns relevant
paths, relationships and source revisions within 12 KiB. Read the indicated
code and tests for claims about the current checkout.

The full workflow artifact is available for repo-level graphs and the Supergraph
viewer. The Dev snapshot works with ordinary HTTPS Git access and requires no
viewer session. A published platform release uses its own exact source manifest.

For local or release queries, run inside the relevant Git checkout:

```bash
ua-pull --query "case handover"
ua-pull --query "case handover" --platform-only --limit 5
ua-pull --generation /path/to/installed/release-generation --query "case handover"
ua-pull --path
ua-pull --platform-only --path
ua-dashboard --platform-only
```

The legacy default SSH channel is `predev:/opt/oriso-understand/published`; override it with
`ORISO_UA_SSH_ALIAS` and `ORISO_UA_REMOTE_ROOT`. HTTPS uses `--via-https <base>` and optional
`ORISO_UA_AUTH` from the environment; credentials are never written to manifests or logs.
`--from <store>` is the offline transport used by integration tests.

The cache is outside the checkout under the platform cache directory. The client does not
overwrite tracked graphs or introduce skip-worktree flags. `--migrate-legacy` (also `--unlock`)
backs up existing graph files, clears old hiding flags, and records a cache pointer using
Git's resolved `info/exclude` path, so linked worktrees work too. Historical graph files are
kept intact. A different checkout must be accepted deliberately with
`--allow-different-checkout`; its status is `VALID-DIFFERENT-CHECKOUT`, never “fresh Dev”.

The query checks the selected repo and Platform graph checksums and returns up to eight
matches by default. Direct relationships, claim status, release and source revisions fit
within 12 KiB of JSON. Add `--verify` to fetch the source ref and compare it with the
current checkout. For feature work, start with the capability and reviewed flow, follow
its implementation and test references, and verify the acceptance criteria, ADRs and
changed code.

`--verify` fetches the expected source ref and checks the full SHA; an unavailable origin is
a failed verification. `--path` resolves an already validated cached generation for consumers;
it is not proof of a newly fetched source ref. Validate freshness before making a current-code
claim. Structural age, semantic review state and delivery time are different facts.

## What relationships mean

- Java overloads use declaring types and signatures; ambiguous legacy identities are retained
  in the migration map rather than collapsed into one method.
- TypeScript dependencies use project resolution and symbol binding. Unresolved, external or
  unsupported imports/calls remain visible in coverage, not fabricated as confirmed calls.
- Java calls are `calls` only when no other member could be applicable: the owner is a plain
  class or interface without `extends`/`implements` (no inherited overloads), the name is not an
  `Object` member, the receiver is a field, parameter, typed local or type name that no for-each,
  catch, lambda, resource or pattern variable shadows, and exactly one method matches the argument
  count. `this.x` binds fields only. Everything else that still has a unique match stays
  `calls_unconfirmed`. Constructors are not resolved this way.
- `calls_unconfirmed` is a hint. `mentions` and `proposes_for` convey discovery/proposal.
  These relationships stay separately typed; individual detailed edges are dashed.
  Overview connections summarize multiple relations and must be expanded before interpreting them.
- `governs` requires accepted status, explicit scope, accountable owner and a checked
  supersession state. A textual repository mention does not create authority.
- Semantic claims carry source revisions, ranges/fingerprints, dates and evidence. Changed
  source invalidates claims. Legacy prose remains explicitly dated orientation. The initial
  four ordered walkthroughs cover asker deletion, anonymous enquiry creation, account
  invitations and request.new timeline notifications; they do not certify whole journeys.

## Validation and rollback

```bash
# Set UA_CORE to the installed core's absolute dist/index.js path.
npm test
python3 -m unittest discover -s test -p '*_test.py'
```

Regression tests exercise malformed/old/future content, source mismatch, duplicate identities,
partial transfers, process interruption/concurrency, linked worktrees, semantic invalidation,
ADR authority, actual Java grammar and TypeScript resolution. The consumer patch rejects
invalid ORISO graphs instead of silently dropping relationships. Both the producer and the
consumer enforce the same generation contract before moving their pointers.

Use `ua-pull --rollback` for the local cache, then reverify the older source explicitly.
For a producer rollback, use the bundle storage rollback function under its publication
lock; never copy individual files from an earlier run. Toolchain rollback is a separate
atomic pointer change to the previous content-addressed release. Keep graph generations and
compatible toolchain releases together for diagnosis. Do not delete the previous generation
while a reader may still be using it.

See `provenance/imported-sources.json` for the preserved PreDev input hashes, and
`provenance/remediation-matrix.md` for the acceptance and verification record.

## Bilingual summaries ("Was ist das?")

`summaries-i18n-<key>.json` (next to `enrich-<key>.json`) holds `{schemaVersion, meta.generatedBy, summaries: {"folder:<dir>"|"<fileNodeId>": {de, en, commit, generatedAt}}}`.
`ua-enrich-merge.mjs` validates it, stores it in `graph.metadata.summariesI18n` and logs coverage plus every missing folder/top file.
Produce missing entries: `ua-summary-coverage.mjs report --graph G --requests req.json`, answer the list with the production model, then
`UA_SUMMARY_MODEL=<model> ua-summary-coverage.mjs ingest --responses ans.json --commit <sha> --out enrichments/summaries-i18n-<key>.json`.
The tooling never calls a model itself.
