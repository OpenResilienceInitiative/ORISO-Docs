# ADR-049: One archive pipeline, configurable deletion settings and one log pattern

- **Status:** Accepted by the product owner. Decisions D1–D4 on 2026-12-11 ([round 1](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2926#issuecomment-7620835592)); decisions D5–D8 the same day ([round 2](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2926#issuecomment-7621869972)), relayed by the coordinating session. Decided 2026-12-12 by the product owner: the five [follow-up points](https://github.com/OpenResilienceInitiative/ORISO-Docs/pull/329#issuecomment-7627619019) (inactivity and retention deletions, accounts with several chat types, deletions requested before the rollout, admin access to the settings history, the Live Chat upper limit), now written into D1, D2, D4, D7 and the archive principle. Decided 2026-12-22 by the product owner: every retention period belongs in the global settings, from "immediately" or half a minute upwards ([ORISO-UserService#1115](https://github.com/OpenResilienceInitiative/ORISO-UserService/issues/1115), [ORISO-Frontend#2730](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2730)); written into D1, D7 and D9. Decided 2026-12-23 by the product owner: deleting a counsellor account takes effect at once, with a decision about every Gesprächskreis ([ORISO-Frontend#2974](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2974)); written into D10. The preset values (D7) are proposals awaiting legal review.
- **Date:** 2026-12-11 (decisions D1–D8); amended 2026-12-12 (the five follow-up points) , 2026-12-22 (every period in the settings, D9) and 2026-12-23 (deleting a counsellor account, D10)
- **Decision owner:** Frank Gerhardt (product owner)
- **Amends:** [ADR-044](ADR-044-finished-live-chats-read-only-archive-deleted-after-48-hours.md) decisions 2 and 3 (the fixed 48 hours become the Live Chat value of D7, preset 48 h; the guest dialog shows the configured value). ADR-044 decision 8 stands.
- **Related:** [ADR-044](ADR-044-finished-live-chats-read-only-archive-deleted-after-48-hours.md) (live chat 48 h), [ADR-016](ADR-016-team-besprechung-side-room-hard-close-at-accept.md) (team discussion archive), [ADR-029 §4](ADR-029-direct-links-knock-first-admission-and-temporary-accounts.md) (lifetimes of temporary accounts), [ADR-042](ADR-042-appointment-data-retention-and-field-encryption.md) (appointment retention), DSFA §6.18
- **Issues and PRs:** [ORISO-Frontend#2974](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2974) (safety window, customer requirement of 10 Dec), [ORISO-Admin#1368](https://github.com/OpenResilienceInitiative/ORISO-Admin/issues/1368) (log tabs), [ORISO-Admin#1367](https://github.com/OpenResilienceInitiative/ORISO-Admin/issues/1367) (change history), [ORISO-Frontend#2469](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2469) and [ORISO-Admin#1754](https://github.com/OpenResilienceInitiative/ORISO-Admin/issues/1754) (sign-in), plan in [ORISO-Frontend#2926](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2926#issuecomment-7623290669)

## Implementation status (23 Dec 2026)

This ADR records decisions. Not all of them are built. Items marked **(planned, not built yet)** below describe the target, not today's behaviour.

- In review, not merged: the read window and the undo when an advice seeker deletes a single chat ([ORISO-UserService#1936](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/1936)); the stored deletion settings with their change log ([ORISO-UserService#1941](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/1941)). Of the per-chat-type values, only the Mail Beratung read window is in effect there.
- In review, not merged, on top of it: seconds, "immediately" and "off" for the stored periods, and the case handover retention as a stored setting ([ORISO-UserService#1115](https://github.com/OpenResilienceInitiative/ORISO-UserService/issues/1115)).
- In review, not merged, on top of it: both Live Chat values of D7 take effect ([ORISO-UserService#2012](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/2012)) and sit in the card ([ORISO-Admin#1790](https://github.com/OpenResilienceInitiative/ORISO-Admin/pull/1790)). Until they are merged, the fixed 48 h of ADR-044 and a fixed 6 h for forgotten chats apply.
- In review, not merged: deleting a counsellor account at once, with the takeover of their circles, the setting and the survival of the handover log ([ORISO-UserService#2025](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/2025)); the dialog and the setting's field ([ORISO-Admin#1794](https://github.com/OpenResilienceInitiative/ORISO-Admin/pull/1794)). Until both are installed, the 48 h of the former delete request apply.
- Planned, not built yet:
  - read-only enforced in Matrix (power levels); today the counsellor can still send in the room;
  - the counsellor's notice with the end date;
  - one window for account and single-chat deletion; account deletion still uses the fixed `deletion.readOnlyWindow.hours` (48 h);
  - the guest's screens show the configured Live Chat value; today their texts say 48 hours;
  - the read window for Gesprächskreis and Interne Gruppenchats; no deletion path reaches it yet;
  - the periods that D9 lists as still outside the settings.

## In plain words

Nothing in ORISO is deleted directly any more. Every deletion first puts the conversation into the archive. There it can only be read, and it carries a deletion date. One job deletes it from there and writes the deletion log. When an advice seeker deletes their account or a single chat, the counsellor can still read it for a configurable time (14 days by default), so they can document the case outside ORISO. The advice seeker is told the exact time before confirming. Deletions after inactivity or at the end of a retention period have no read window; they happen on the due date.

When an admin deletes a counsellor, the account is gone at once. If that person leads Gesprächskreise, the admin first decides who takes each one over, or that it is deleted too.

All deletion rules sit in one card "Löschen" in the global settings, grouped into Konten, Chats nach Art, Archiv and Anmeldung. Two presets ("DSGVO-konform", "KDG-konform") set every value at once, and each value can still be changed by hand. Every value says since when it applies and whom a change affects. Every change is logged. All log tabs share one filter bar and the same columns.

## Context

- The customer (Daniel, 10 Dec 2026, Staging) deleted an advice seeker account. The counsellor's chat disappeared at once, and only "Dieser Chat wurde gelöscht" with an "Archivieren" button remained.
- The cause is in the Frontend, not the backend. `DELETE /users/account` already starts a read-only window (`deletion.readOnlyWindow.hours`, default 48, `READ_ONLY_SAFEGUARD`), and the sessions stay until the nightly hard delete. The Frontend hides every session whose `user.deleted` is true. The read-only state is not enforced anywhere: the counsellor stays in the Matrix room and could still send.
- `DELETE /users/sessions/{id}` deletes a single chat at once, with no window and no archive step. No advice-seeker UI calls it today.
- The window is an environment variable. The other deletion values are spread over four cards and two services (UserService, TenantService). Only the session policy and the statistics settings have a change history. "Applies only to newly created persons" is the rule on one card, and a different rule applies on the next.
- The log tabs differ: only Add-ons has date and Träger filters. Fallübergaben ran on the antd table, and it shows logins where a display name is missing.

## Decision

**D1 – Read window after an advice seeker deletes.** The window is configurable from "immediately" to 30 days, in whole seconds (D9). It cannot be switched off, because the advice seeker's deletion would then never be carried out. It applies the same way to deleting the account and to deleting a single chat **(planned, not built yet: account deletion still uses the fixed 48 h)**. During the window the counsellor reads but cannot write, edit or reply **(planned, not built yet: enforcement in Matrix)**. The counsellor gets a notice with the end date **(planned, not built yet)**. The advice seeker sees the effective window in a standard dialog (`M3Dialog`) before and after confirming ("in 1 Minute", "nach 14 Tagen"). When an advice seeker deletes their account, each conversation keeps the read window of its own chat type (D7); the deletion dialog names the longest of these windows.

**D2 – Whom a change affects.** A change to a setting that affects counsellors, admins or other staff applies at once to everyone. A change to a setting that affects advice seekers applies only to what starts after saving (new accounts, new conversations, new deletions). Whatever is already running keeps its value. Each value shows "Gilt seit … · sofort für Beratende" or "Gilt seit … · für neue Ratsuchende". A deletion's due date is fixed when the deletion is requested. Advice seekers who requested deletion before the rollout therefore keep the 48 hours they were told.

**D3 – Restoring from the archive.** The assigned counsellor and the advice seeker may take a conversation back out of the archive while the advice seeker's account exists. A chat the advice seeker deleted can be undone only by the advice seeker, and only during the window; the counsellor can read it but not restore it. If the account is deleted, nobody can restore the conversation; the attempt shows an error dialog. Live chats keep ADR-044 decision 8: the counsellor may still take an ended live chat out of the archive although the guest account is already deleted; it stays ended and read-only, and its deletion date does not move. Every other conversation follows **"restoring resets the clock"** (Frank, 11 Dec 2026: "Beginnt neu", as #1879 already does for the archive): restoring clears the deletion date, and if the conversation is archived or deleted again later, the full window starts again from that new moment, not from the end of the first one.

**D4 – Who sees which log.** The platform admin sees every log. A Träger admin sees Fallübergaben, Fallteilung, Inaktivität and Add-ons for their own Träger. An agency admin sees Fallübergaben and Fallteilung for their own Beratungsstellen. The Löschprotokoll is for platform admins only. Träger admins and agency admins see the global settings and their change history in full, because the global settings belong to no Träger. They can show the rules to their data-protection officer, but they cannot change them: only the platform admin changes values.

**D5 – Admins sign-in row.** The sign-in settings get a third group, "Admins", next to advice seekers and counsellors. It has its own idle time (default 30 minutes). "Angemeldet bleiben" is off by default and, when switched on, allows 1–30 days.

**D6 – Revoking "Angemeldet bleiben".** Switching it off or lowering the maximum ends longer sign-ins at once for counsellors and admins. Advice seekers keep their running sign-in until it ends (D2).

**D7 – Values per chat type, with presets.** Read window and retention are set per chat type: Mail Beratung, Live Chat (preset 48 h), Gesprächskreis and Interne Gruppenchats. Each has its own field with a preselected value. Two presets set all values at once, and every value stays editable afterwards:

| Setting | DSGVO-konform | KDG-konform |
|---|---|---|
| Inactive accounts: advice seekers / counsellors / other staff | 12 / 12 / 12 months | 6 / 6 / 6 months |
| Registered, never wrote | 24 h | 24 h |
| Temporary guest accounts: after the call / at most / chat without activity | 15 min / 24 h / 30 days | 5 min / 12 h / 14 days |
| Mail Beratung: read window after deletion / delete archived conversation after | 14 days / 12 months | 7 days / 6 months |
| Live Chat: end a forgotten chat after its acceptance / delete after the end | 6 h / 48 h | 6 h / 24 h |
| Gesprächskreis: delete after the last date / read window | 30 days / 14 days | 14 days / 7 days |
| Interne Gruppenchats: delete archived meeting after | 90 days | 30 days |
| Notice "Gelöschte:r Ratsuchende:r" | 30 days | 14 days |
| Finished case handover records: delete after their creation | 12 months (365 days) | 12 months (365 days) |
| Sign-out after inactivity: advice seekers / counsellors / admins | 30 / 30 / 30 min | 15 / 15 / 15 min |
| "Angemeldet bleiben": advice seekers / counsellors / admins | on, 30 days / on, 30 days / off | on, 7 days / off / off |

The Live Chat deletion value is the promised upper limit: the chat is gone by then at the latest. It applies to every ended live chat, also when the guest keeps their account ([ORISO-Admin#1366](https://github.com/OpenResilienceInitiative/ORISO-Admin/issues/1366)). It goes from "immediately" to 48 hours and cannot be switched off, because the guest's screens promise 48 hours; a longer value needs those screens to show the configured value first **(planned, not built yet)**.

A live chat that nobody ends would never reach its deletion. It therefore ends by itself after a period of 1 to 24 hours, counted from its acceptance, even while people are still writing. This cannot be switched off either.

These values are proposals. The data-protection officer and Caritas review them before an environment with real people's data uses a preset.

**D8 – Layout.** The global settings get one large card "Löschen" in the pattern of the Funktionszugriff page (`TileSections`): sections Konten, Chats nach Art, Archiv and Anmeldung, each sub-card with a plain description, its value, its D2 label and a link to its details and history. Storybook components only.

**D9 – Every period is a setting (decided 2026-12-22).** No retention or deletion period is fixed in code or in an environment variable. Each one is a value in the "Löschen" card, with its history in the configuration log. The product owner does not decide single periods again; a new feature that deletes something brings its own value, with a default, into this card and into the D7 table.

- **Values.** A period is stored as an ISO-8601 duration in whole seconds, for example `PT30S`, `PT48H` or `P365D`. `PT0S` means "immediately". `OFF` means "never delete automatically"; it is allowed for every retention and for the notice, but not for a read window (D1) or a Live Chat value (D7).
- **How exact.** The jobs that apply these values run every minute. "Immediately" and "30 seconds" therefore mean: with the next run, about a minute later at most.
- **Case handover records.** Finished requests and handovers are deleted 12 months (365 days) after they were created. Records that still drive a workflow stay: a pending decision, a running co-access, a handover that can be taken back, a queued repair. This replaces `CASE_HANDOVER_RETENTION_DAYS`, which was off by default. The data-protection officer's approval of the period is still open. The DSFA (§6.13) names six months as the binding lower limit for this log; the card accepts shorter values, so going below it is the operator's responsibility.
- **Still outside the settings (planned, not built yet).** In-app notifications (90 days after reading, 365 days at most), call observations and call bindings (30 days), message statistics (731 days), the 48 h that an account deletion still waits (advice seekers until D1 is built, and staff in the cases D10 names) and the team discussion archive (90 days), among others, are still environment values. They move into the card with the same three kinds of value.

**D10 – Deleting a counsellor account (decided 2026-12-23).** When an admin deletes a counsellor, the account is locked at once and gone with the next run, about a minute later. If circles are deleted with it, the account first waits for their cancellation mails, which can take up to an hour. If a chat room cannot be removed, the account's data stays until a later run has removed it. There is no window to cancel, also not while an already deleted circle still keeps the account's data: a request to cancel is refused. The messages of the person's ended live chats go with it; the product owner accepts that loss. The chats themselves lose their counsellor and are deleted at their normal date.

- **A decision for every circle.** If the person owns Gesprächskreise, the delete dialog lists them and asks for each: a colleague takes it over, or it is deleted with the account. Deleting at once is a separate request that must send the list of decisions, and that list must name exactly the circles the person owns at that moment. For a person without circles the list is sent empty. The request also names the setting the dialog showed. If the list does not match, or the setting has changed in the meantime while circles are left, nothing happens and the dialog asks again; if it is missing, the request is refused, also for a person without circles. The former delete request has no such list and keeps its 48 hours to cancel. It is refused (409 `CIRCLE_TAKEOVER_REQUIRED`) when the setting is *takeover required* and the person still owns circles. So no mix of old and new versions deletes anything at once without the dialog.
- **The setting** "Kontolöschung · Beratende" sits in the "Löschen" card (`deletion.staffAccount.circles`): *takeover required* (circles cannot be deleted this way), *takeover proposed* (default) or *always delete* (the dialog still names the circles that will go). The server enforces it. It is not part of the presets.
- **Who can take over:** active counsellors of a counselling centre the circle belongs to, in the same Träger. An agency admin can choose only from their own centres. The deleting admin is proposed first if they are such a counsellor; then whoever already moderates the circle.
- **What moves:** the circle, all its dates, the owner role and the owner's rights in the chat room. The takeover counts only once the new owner really holds the owner's rights there. If the chat server refuses, nobody is deleted, and rights already given are taken back. The new owner cannot read older encrypted messages unless they were a member before.
- **What the account leaves behind.** Side rooms of supervisions in cases that are deleted with it are purged once the deletion has committed, and a failed purge is repeated. In other cases a side room goes with the account only if nobody else's supervision uses it and either the deleted person was the supervisor, or they added the supervision and the case has no other owner. If the person only added the supervision and the case belongs to somebody else by now, the supervision and its room stay, and the present owner takes their place as the one who added it. The case handover log keeps its own retention period (D9); the deleted person appears there only as a bare id. A circle that was already deleted and is still in its read window keeps its date; the locked account's data stays with it until then.
- **Nobody else decides.** Counsellors cannot delete their own account; an admin does it with the same dialog and setting. Inactivity only suspends staff, so no circle loses its owner that way. Deleting a whole Träger or counselling centre keeps the 48 hours for now; whether that becomes immediate too is open.

**Archive principle (from the requirement, part of every decision above).** Every deletion passes through the archive, even when the window is "immediately". In the archive the conversation is read-only for everyone. One job deletes from the archive when the date is due and writes the Löschprotokoll. Deletions driven by inactivity or by a retention period skip the read window: they do not pass through the archive window but are carried out on the due date, because no extra window may start after the due date (DSFA §6.18.1). Circles an admin deletes with a counsellor account (D10) do pass through the archive, with a read window of zero: they are closed, the cancellation mails go out, and the next run deletes them. The other exception is the former delete request: circles the person still owns after its 48 hours go with the account, without the archive.

**Log pattern.** Every log tab uses the same filter bar (Von/Bis, Träger, Beratungsstelle, type, reset), the Storybook `DataTable` and the same columns where they make sense: time, Träger, Beratungsstelle, who, affected person, change. People are shown by display name, never by login or e-mail. Every change to a global setting is logged with who, when and old → new. Fallübergaben and Fallteilung stay separate tabs: the first logs handover requests per case, the second logs a Beratungsstelle's change of its case-sharing model.

## Considered options

- **D1:** 48 hours by default (rejected: too short for documentation), or different windows for account and chat deletion (rejected: harder to explain).
- **D2:** "only newly created persons" for everything (rejected: a change takes months to work); everyone at once (rejected: it breaks what was promised to advice seekers).
- **D3:** only the counsellor restores (rejected: it would override the advice seeker's own deletion request); nobody restores (rejected: no undo after a mistake).
- **D6:** at once for every group (rejected for advice seekers under D2); never for running sign-ins (rejected: a security switch must work).
- **D7:** one window for every chat type (rejected: the product owner wants each type configurable).
- **D9:** whole minutes as the smallest step (rejected: the product owner wants half a minute and "immediately"); 0 for "off", as the environment variables do (rejected: 0 would mean both "delete at once" and "never delete").
- **D10:** keep the 48 hours with cancel (rejected: the product owner wants the account gone at once); delete the circles without asking (rejected as the default: participants would lose their group because staff changes); hand circles over automatically (not chosen: the admin confirms who leads the group).

## Consequences

- The advice seeker's data stays longer than today (14 days by default instead of 48 hours). DSFA §6.18 and the delete dialog change with the implementation.
- Read-only during the window is enforced in Matrix (power levels), not only in the UI **(planned, not built yet)**.
- Deleting a single chat becomes reversible for the advice seeker during the window.
- Values move from environment variables into stored settings with history; the services read them at run time.
- Revoking "Angemeldet bleiben" needs Keycloak to end sessions per group, and the realm limits must allow the highest configured value.

## How we check it

- UserService: tests for the window start and end per chat type, an account with chats of several types (each keeps its own window, the dialog value is the longest), no read window for inactivity and retention deletions, read-only enforcement (no send, no edit), purge only from the archive, undo by the advice seeker, the full window again after a restore and a new deletion, `409` on restore after account deletion, a counsellor deletion for each of the three rules, with an empty and with a missing list of decisions, the former request with and without circles, two of them at the same time, a rollback after a refused chat room, the surviving handover log (D10), the D2 snapshot (a deletion requested before the rollout keeps 48 hours), and the change log.
- Frontend: stories for the counsellor's read-only view with its end date, the advice seeker's dialogs with the effective window, and the restore error dialog.
- Admin: stories for the "Löschen" card (presets, D2 labels, read-only for non-platform admins), for the counsellor delete dialog (each rule, nobody eligible, an error) and for each log tab with the shared filter bar.
- On Dev: an advice seeker deletes their account with a 1-minute window. The counsellor reads the chat, cannot write, and sees it gone after the window.
- On Dev: an admin deletes a counsellor who leads a circle and picks a colleague. The first login is off at once, and the colleague opens and moderates the circle.
