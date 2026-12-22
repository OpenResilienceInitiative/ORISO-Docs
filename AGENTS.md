# Repository agent router

For ORISO feature, architecture and code-navigation questions, start with the
shared `oriso-graph` skill. In this checkout, run
`bash tools/understand-anything/ua-pull.sh --dev --query "<feature, symbol, or endpoint>" --limit 5`
and open the relevant source files and tests it identifies. Use `--dev --overview`
for a platform overview. The nightly snapshot describes recorded source revisions.
If the snapshot is unavailable or the task concerns newer changes, use the relevant
checkout as source evidence.

## Agent skills

For Matt Pocock engineering workflows, resolve `~/.config/agent-routing/paths.env` and follow `${PROJECT_ORISO_ROOT}/AGENTS.md`. Reuse shared installed skills; load these adapters on demand.

### Issue tracker

GitHub Issues in `OpenResilienceInitiative/ORISO-Docs`. See `docs/agents/issue-tracker.md`.

### Triage labels

Reuse existing labels; leave unmapped roles unchanged. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context; shared knowledge stays in the project Core. See `docs/agents/domain.md`.

## Delivery rules

The shared policy is `oriso-platform/coding-standards.mdx` ("Git" and "AI agent delivery rules").
The essentials:

- Branch from `dev`; pull requests target `dev`. `main` is the release branch.
- An agent never merges a pull request, and requests reviewers when it opens one.
- Pre-Dev is changed only on an explicit, per-task instruction from Frank naming Pre-Dev.
  Before swapping anything there, record the previous image reference and its
  `imagePullPolicy`, put both back before reporting done, and say so in the report.
- State where a change was verified.

`node tools/agent-policy/check.mjs` checks that these instructions still agree.
