# How the knowledge graph reaches the people and jobs that read it

This describes the *delivery* of the Understand Anything graph, not how it is
built. For the producer's internals, the graph contract and the relationship
semantics, read `tools/understand-anything/README.md`.

## The problem this replaced

The producer ran as a root cron on the PreDev host:

```
17 */2 * * * /opt/oriso-understand/_rebuild/ua-refresh.sh >> /var/log/ua-refresh.log 2>&1
```

It published into `/opt/oriso-understand/published`. Consumers fetched from
there with `ua-pull`, over SSH, into a cache **outside** the Git checkout — the
tooling README is explicit that the client "does not overwrite tracked graphs".

The AI PR reviewer (`ai-pr-review.yml` in ORISO-Frontend and ORISO-Admin) runs
on a GitHub-hosted runner. It has no SSH access to PreDev, never called
`ua-pull`, and read `.understand-anything/` straight from the checkout. So it
could only ever see the copy a person had last committed by hand.

That left two different artefacts under one name:

| | Fresh generation | Committed copy |
| --- | --- | --- |
| Built by | the PreDev cron, every two hours | a person, occasionally |
| Lives in | a cache outside the checkout | the repository |
| Read by the reviewer | never | always |

On 2026-09-19 the committed Frontend graph was built from a commit **764
commits** behind `dev`, and nothing anywhere said so. The reviewer was told to
treat it as mandatory context.

Two further facts made this urgent rather than merely untidy. PreDev is being
decommissioned, so the only producer was on a machine that is going away. And
`tools/understand-anything/provenance/activation.md` states plainly that it "is
an activation plan, not evidence that activation has happened" — nobody had
established that the scheduled run still produced anything.

## What runs now

ORISO-Helm dispatches `platform-release-published` after publishing a stable
platform release and its source manifest.

1. `.github/workflows/ua-graph-refresh.yml` installs the pinned toolchain and
   builds from the release manifest's exact repository tags and full SHAs.
2. `bundle refresh verify` re-fetches those refs and verifies the full source vector.
3. The workflow publishes attested public graph archives on the rolling
   `ua-graph-latest` tag of this repository.
4. `.github/workflows/ua-public-site.yml` installs the release-bound hub and
   viewer separately and verifies the public routes. The scheduled alarm checks
   whether the latest platform release went live.

Consumers fetch over plain HTTPS, no credential:

```
https://github.com/OpenResilienceInitiative/ORISO-Docs/releases/download/ua-graph-latest/<repository>.tar.gz
```

## Why the archive is attested

The consumer is an AI reviewer holding a write-capable token. HTTPS proves who
served the bytes, not that they are a graph this organisation built, and the tag
is rolling — so a compromised publisher or release could feed attacker-chosen
content into a session that can push.

The workflow therefore packs, attests and uploads as three separate steps:
`actions/attest-build-provenance` runs between packing and uploading, so the
attested bytes and the published bytes are the same bytes. Consumers verify
before unpacking:

```bash
gh attestation verify graph.tar.gz \
  --repo OpenResilienceInitiative/ORISO-Docs \
  --signer-workflow OpenResilienceInitiative/ORISO-Docs/.github/workflows/ua-graph-refresh.yml
```

A failed verification is not fatal: the consumer falls back to the committed
copy and says so. Refusing to review because a download could not be verified
would be worse than reviewing against a graph whose age is stated.

## Why the committed copy is replaced only after validation

The consumer stages the archive, checks that all three generated files are
present and non-empty and that `meta.json` carries a 40-character commit hash,
and only then moves them into place one by one. A truncated archive must leave
the committed graph untouched rather than mix two generations — which reads as
a successful refresh and is much harder to notice than a missing one.

## Why release assets rather than commits

The producer emits about 50 MB of JSON for UserService alone, roughly 250 MB
raw across the platform. Committing that per run would add hundreds of megabytes
of history per month to repositories developers clone daily. The same generation
compresses to about 12 MB, and the largest single asset is 3.4 MB.

The committed `.understand-anything/` directories stay as a fallback. The
consumer step overwrites only the generated files
(`knowledge-graph.json`, `fingerprints.json`, `meta.json`, `config.json`,
`depth.json`) and leaves the hand-written prose — `ARCHITECTURE.md`,
`ONBOARDING.md`, `FINDINGS.md`, `ORISO-ECOSYSTEM.md` — alone.

## Why not simply give CI an SSH key to PreDev

That was the obvious shortcut and it is the wrong one. The reviewer job installs
a third-party CLI and runs it with a write-capable token; the workflow's own
comments call that "a prompt-injection / supply-chain surface" and pin the CLI
version because of it. Adding a production SSH key to that job contradicts a
judgement the team had already made. The release channel needs no secret at all.

## The privacy boundary

This repository is public, so every asset is world readable. A graph describes a
repository's structure — paths, symbols, call relationships — so publishing the
graph of a private repository would publish that structure. The supergraph and
the platform graph merge every input and therefore inherit the most restrictive
input's visibility.

`.github/scripts/ua_publish_graphs.py` re-derives this from the generation's own
manifest rather than trusting its caller, and treats an unproven visibility as
private so that a transient API error cannot become a disclosure. The decision
is covered by `.github/scripts/test_ua_publish_graphs.py`.

In practice `ORISO-E2E` and `ORISO-Infra` are private. Without a token they are
skipped; with one they are analysed but their graphs — and the aggregates built
from them — are withheld from the public channel.

## What a refresh does **not** fix

A graph carries two kinds of knowledge, and only one of them is regenerated.

**Structural** — files, symbols, call relationships — is re-derived from source
every run and is bound to the exact source vector of the release.

**Semantic** — the summaries in `tools/understand-anything/enrichments/*.json` —
is not. `lib/semantic-claims.mjs` promotes a claim to `source-current` only when
it carries a reviewed source binding: a `sourceCommit`, a `reviewedAt`, a
confidence level, and evidence whose line ranges and fingerprints still match the
node. A changed source makes it `stale`. A missing binding makes it `unbound`.
Either way the summary still appears, prefixed:

```
[Dated orientation; unbound — verify current source] A Vite-built React single-page application that ...
```

As of the first CI generation, the platform had **205 semantic claims and none
of them was source-bound** — 0 `source-current`, 0 `stale`, 205 `unbound`. No
schedule can change that number. Binding a claim means a person re-reads the
source and records the evidence. The workflow prints the split on every run so
the gap stays visible instead of being implied away by a green tick.

## Operating it

- **Re-run a release:** use the manual workflow input with the exact published
  release manifest. The same source and publication checks apply.
- **Check what consumers are getting:** the job summary lists every repository
  with its node and edge counts and its semantic split. The manifest is attached
  as an artifact for 30 days.
- **Private inputs:** set the `UA_GRAPH_TOKEN` secret to a token with read
  access to `ORISO-E2E` and `ORISO-Infra`. Without it the run covers the public
  inputs, which is all the public channel may carry anyway.
- **A consumer could not fetch:** the step is fail-soft and falls back to the
  committed copy, saying so in the job summary and as a warning annotation. The
  review still runs.
