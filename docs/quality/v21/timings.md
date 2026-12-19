# Where the build spends time

Source snapshot on 17 December 2026. [150 workflow records](ci.tsv) and [411 jobs](jobs.tsv). Times are minutes and seconds. Use the last 20 successful pull_request runs of ci-pull-request.yml per repository, or all ten available for AddonService. Measure from run_started_at to updated_at. P90 uses nearest rank. Failed and cancelled runs are excluded. This sample spans several workflow revisions and cannot measure flakiness.

| Repository | Runs | Median | P90 |
|---|---:|---:|---:|
| Frontend | 20 | 16:14 | 19:43 |
| Admin | 20 | 14:10 | 15:40 |
| UserService | 20 | 25:38 | 73:57 |
| AgencyService | 20 | 5:31 | 8:40 |
| TenantService | 20 | 6:40 | 7:09 |
| ConsultingTypeService | 20 | 3:22 | 5:16 |
| ElementCall | 20 | 2:12 | 2:27 |
| AddonService | 10 | 2:22 | 2:49 |

## What to change first

- [x] [Frontend #3013](https://github.com/OpenResilienceInitiative/ORISO-Frontend/pull/3013) split unit and Storybook checks into four parts each. The four Storybook job medians were 8:49, 9:46, 10:03 and 7:40 across 19 matching runs each. Unit job medians ranged from 5:21 to 7:11.
- [ ] Compare the slowest shard across 20 runs of the same revision of the workflow. Balance by duration before adding workers. Verify the union of story IDs and the accessibility results before and after.
- [ ] Measure installer overlap in [Frontend #3040](https://github.com/OpenResilienceInitiative/ORISO-Frontend/pull/3040). The combined Cypress and login job had a median of 15 min 36.5 s. The separate enquiry job uses a different browser and retry policy. Preserve that distinction.
- [ ] Check runner capacity and dependencies in [UserService run 49286527816](https://github.com/OpenResilienceInitiative/ORISO-UserService/actions/runs/49286527816). Of 75:38 overall, 56:55 elapsed before the integration job started. It ran for 17:50. Use [the new slow-suite report](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/1958) to separate class costs from scheduling.
- [ ] Record time to required checks, time to last job, total runner minutes, retry count and missing or skipped cases. Compare similar PRs. Do not promise faster merges from shortening an optional check.

Run from a checkout with GitHub CLI. Replace RUN_ID with a run from the first command.

```bash
gh api 'repos/{owner}/{repo}/actions/workflows/ci-pull-request.yml/runs?event=pull_request&status=success&per_page=20' --jq '.workflow_runs[]|[.id,.name,.head_sha,.run_started_at,.updated_at]|@tsv'
gh api "repos/{owner}/{repo}/actions/runs/$RUN_ID/jobs?per_page=100"
```
