# V21 regression map

A Statistics Reader could be created but could not finish first sign-in. A green component test could only show that the form rendered. For [the quality epic](https://github.com/OpenResilienceInitiative/ORISO-Docs/issues/331), record the last step a real user can complete and the first step that fails.

[Acceptance paths](journeys.md) · [CI timings](timings.md) · [API review queue](api.md) · [Cleanup and module boundaries](maintenance.md)

## What to check first

```mermaid
flowchart LR
  A[PR] --> B[Unit and component tests]
  A --> C[Database and policy contracts]
  A --> D[Targeted browser checks]
  B --> E[Reviewed deployment]
  C --> E
  D --> E
  E --> F[Public smoke]
  E --> G[Isolated account lifecycle]
  G --> H[Second user and denied role]
  F --> I[Inspect evidence and skips]
  H --> I
```

- [ ] Before merging, cover the changed business rule, its failure path and the boundary that persists or enforces it.
- [ ] After deployment, pin the tested revision and run the matching [journey](journeys.md) with isolated data. Check both the expected effect and the forbidden effect.
- [ ] Before moving a check out of a PR, show that the nightly job ran with the expected number of cases. A skipped job is missing evidence.
- [ ] Link the run and its redacted evidence in the owning issue. Keep customer data, setup links, codes and session recordings out of public issues.

## Test distribution

Snapshot taken 17 December 2026. These are source declarations. A parameterized test can run many times and a skipped test may never run. Use the runner reports to count actual cases per commit, project and browser, excluding retries. No aggregate line-coverage percentage or verified total of 24,000 isolated unit tests is available.

| Repo and revision | Static count | What to investigate |
|---|---:|---|
| Frontend 4013b0cbb | 14,059 calls in 1,611 unit-project files | 809 files mention jsdom or React Testing Library. Check whether complex render setup belongs in every variant. |
| Admin 0efcf353 | 6,673 calls in 797 test files | The form can render while first sign-in fails. Require a second session. |
| ElementCall 9998abcb | 1,778 calls in 191 test files | Keep real two-party media checks alongside component tests. |
| UserService 19e896692 | 10,494 Test, 3,109 IT, 30 other | Check real tenant filtering, concurrent writes and the recipient's view. |
| TenantService 94d67fa | 1,034 Test, 480 IT | Check settings inheritance and cross-tenant access. |
| AgencyService 1f7c122 | 1,016 Test, 406 IT | Check incomplete policy responses and empty search results. |
| ConsultingTypeService 255878e | 276 Test, 290 IT | Check discovery through the deployed gateway. |

The TypeScript scan counts direct it/test syntax and common variants in src test files with the TypeScript parser. The Java count groups JUnit annotations in src/test/java by filename. Nine Test files directly use SpringBootTest. AddonService illustrates the naming problem too. At 9c01bdeed3 it has nine direct SpringBootTest files and GatewayIntegrationTest uses a fake add-on. Verify UI visibility after grant and revocation with a second tenant.

### How to resume

Check the revision first. Compare the current implementation and existing PRs before opening work. Update the checkboxes on the linked issues. Keep this snapshot immutable and attach new measurements separately. The review queue contains static leads and can include false positives. A link to a passing run only closes the role, configuration and behavior it actually exercised.

[Daytime verification and major-change checklist](verification.md)
