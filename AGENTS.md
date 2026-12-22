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
