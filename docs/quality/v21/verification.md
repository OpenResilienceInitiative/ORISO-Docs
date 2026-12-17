# V21 verification record

## Daytime checks on 17 December 2026

A newly created reader received no invitation in the first local setup. The API had returned 201. Configuring the local mail branding name and using a fresh account allowed two separate browser runs to finish in 1.4 and 1.3 minutes. Check delivery before treating a successful creation response as registration.

| Check | Observed outcome | Still to prove |
| --- | --- | --- |
| [Reader registration](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/3015) | Chromium with [Admin #1779](https://github.com/OpenResilienceInitiative/ORISO-Admin/pull/1779) and [UserService #1956](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/1956) on an isolated local stack. One setup email, successful password creation and profile access, statistics refused until app enrollment, fresh app challenge, visible platform dashboard, reader management forbidden. | Deployed Dev. Explicit wrong code, revocation, cleanup and report contents. |
| [Public Dev](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/3016) | Three independent runs each passed 7/7 service checks and 9/14 Chromium checks. The two focus paths failed at 390px and 1440px. Password reset failed at 390px. | Repeat against the deployed changes. Public checks do not submit credentials or send mail. |
| [Login regression](https://github.com/OpenResilienceInitiative/ORISO-Frontend/actions/runs/50056215871/job/154315409667) | The phone login step passed with fixture data after changes in [Frontend #3040](https://github.com/OpenResilienceInitiative/ORISO-Frontend/pull/3040). | Confirm keyboard and pointer behavior after deployment. Repeat mobile reset by typing and pasting. |
| [Protected journeys](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/3016) | Manual dispatch ran the contract check and skipped the live job. | Require all live results and review seven nights before moving any PR check. |

## Count cases once per suite

The four unit shards of [Frontend run 50052096801](https://github.com/OpenResilienceInitiative/ORISO-Frontend/actions/runs/50052096801) passed 25,010 cases. The project includes DOM rendering. Its Storybook project passed 2,079 cases. The separate browser job failed in that run. [Admin run 50053415004](https://github.com/OpenResilienceInitiative/ORISO-Admin/actions/runs/50053415004) passed 9,102 unit cases. See [the shard breakdown](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/3014).

Eight appointment cases skipped by the standard Frontend environment passed in two local processes. Berlin exercises six local time and daylight saving cases. UTC exercises two offset cases. Count each case only in its matching process.

## Copy into the major-change review

- [ ] Record the deployed revision, time, target, tested roles and owner. Confirm the test data is disposable. Stop if the target or account is uncertain.
- [ ] Run the service checks and browser entry paths. Record counts for passed, failed, skipped and missing cases.
- [ ] For account, mail, tenant, permission or identity changes, create a Statistics Reader. Verify the setup email, password, pre-enrollment restrictions, fresh login and dashboard. Confirm a bad code fails and management remains forbidden.
- [ ] Select the affected [acceptance paths](journeys.md). For combined releases run all rows. Verify writes by reloading and checking a second role.
- [ ] Revoke the test account and verify the previous session loses access. Check fixture cleanup even after failures.
- [ ] Link the protected, redacted step report. Confirm the first failing step, owner and deployment revision. Keep setup links, codes, QR images and personal information out of screenshots.
- [ ] Check the actual expiration policy in each store. Record a missed execution separately from an application failure.
