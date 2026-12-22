# Agent policy check

Keeps the agent instructions in line with the branch and Pre-Dev rules in
[`oriso-platform/coding-standards.mdx`](../../oriso-platform/coding-standards.mdx).

```bash
node --test tools/agent-policy/check.test.mjs   # regression tests
node tools/agent-policy/check.mjs               # tracked ORISO-Docs sources, as CI runs it
node tools/agent-policy/check.mjs --repo ORISO-Admin=../ORISO-Admin --repo ORISO-Frontend=../ORISO-Frontend
```

CI only sees this repository. Other checkouts are covered only when you name them with `--repo`.
The check matches wording, so it catches dropped or contradicting rules, not every paraphrase.
