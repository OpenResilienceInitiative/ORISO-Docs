# Browser and service acceptance paths

Use [the missing-test issue](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/3015) to track the first uncovered step. Pair UI actions with an independent read or a second actor. Reuse an existing journey before adding a new one.

| Area | Action to exercise | Required proof |
|---|---|---|
| Statistics Reader | Platform admin creates reader, corrects invalid email, follows setup mail, sets password and enrolls app factor | Exactly one account. Before enrollment deny statistics while permitting the profile. In a fresh session require a valid app code, render platform statistics and deny user management. Revoke and clean up. |
| Registration | Select topic, change postcode, go back, select agency, accept terms, submit twice | One enquiry, visible to the assigned team and absent for a different agency. Send a reply and reload both browsers. |
| Assignment | Two staff members claim the same request | One owner. The losing browser restores its selection and can retry without a false success. |
| Booking | Two accounts book the same final slot | One appointment, one conflict, one released slot after cancellation. Check both calendars after reload. |
| Encrypted chat | Send while reconnecting, then reload both sides | One readable message, matching downloaded bytes, no private note in the other user's raw events. |
| Media | Send valid audio, image, attachment and PDF, then a harmless fixture with mismatched type | Valid files survive reload. Verify rejection and no visible event for the invalid file. |
| Handover | Offer, decline, repeat, consent and transfer | Verify the new owner and old session access after each state transition. |
| Group chat | Create a series, use an invitation twice, enter a waiting room | Check admission, membership and message visibility from another account. |
| Calls | Refuse device access, grant it, join, mute, disconnect and rejoin | Verify media from the second context. Confirm tracks stop on leave. |
| Recovery | Request a reset, reuse a consumed link, submit an incorrect second factor | No old-password access. No factor removal on failure. |
| Notifications | Change channel, cancel, save, reopen and trigger a synthetic event | Only the enabled test inbox receives the expected message. No private preview. |
| Tenant admin | Invite, resend, revoke, accept a fresh invite and sign the agreement | Only the right tenant can read the new state. Reusing an old link fails. |
| Agency settings | Override inherited settings, save, reload, revoke permissions | Enforced parent limits survive. Stale sessions cannot write. |
| Admin tools | Import duplicate CSV rows, upload invalid branding, send SMTP test to a mail sink | Check partial writes, persistent branding and tenant isolation. |
| Deletion | Attempt to remove a tenant with dependencies, then remove an empty disposable tenant | Block the first operation and confirm no orphaned data after the second. |
| Health dashboard | Sign out, go back and repeat after expiry | Protected inventory absent from both DOM and network responses. |

## Evidence per run

- [ ] Identify the image digest, environment, role, viewport, start time, run URL and step that first failed.
- [ ] Record before and after each meaningful change with a short action caption. Capture failure states on approved routes. Mask inputs and omit authentication secrets, QR codes, setup links, message contents and real accounts.
- [ ] Retain the screenshot artifact for 14 days. Verify the separate Evidence storage policy before claiming deletion there. Keep only the non-sensitive verdict and run reference in public tickets.
- [ ] Report missing prerequisites, unexpected skips, incomplete evidence and zero executed cases separately from passing cases. Check deployment identity again after the run.
- [ ] Delete disposable fixtures by run ID and verify cleanup, including interrupted runs. Assign the first failing step to the owning team.

Use daytime dispatch for major changes and run the matching subset after deployment. Keep fast security, authorization and data-integrity checks on PRs. Expand the nightly matrix to more browsers, device widths and interruption scenarios after the first stable Chromium run.
