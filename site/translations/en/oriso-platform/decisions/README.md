# Platform ADRs

This directory holds the platform-level architecture decision records (ADRs) imported from a
previously-untracked local folder (`/Users/frankgerhardt/ORISO/0 - Docs/`, `ADR-*.md` files only,
not its `_artifacts/` subfolder). The series was re-synchronised on 2026-08-17 from the same local folder (23 files, ADR-001 to ADR-023, one per number) so that the published documentation site renders the current text.

## Writing an ADR

One file in this folder is the only source: GitHub, Obsidian and the documentation site all read it.

- Name it `ADR-NNN-slug.md`, start with `# ADR-NNN: title` and give it a `**Status:**` line.
- Use plain Markdown only. No `[[wikilinks]]` and no `> [!note]` callouts: they work in Obsidian only.
  Link to another ADR by its file name, for example `[ADR-005](ADR-005-matrix-federation-off-dns-server-name.md)`.
- To use Obsidian, open the repository folder as a vault and switch off "Use `[[Wikilinks]]`" under
  Files and links. The vault settings in `.obsidian/` stay local.

CI checks the first two rules (`tools/docs-publication/test/adr-dialect.test.mjs`).

## Decisions authored after the import

- `ADR-020-scheduled-calls-secure-invitations-and-unified-contact-calendar.md` — accepted
  2026-08-12; governs secure call invitations, planned audio/video contacts, availability,
  the unified Contact Calendar, and the Future Timeline.
- `ADR-021`, `ADR-022`, `ADR-023` — accepted 2026-08-16 (legal-text hierarchy and versioning,
  consent gates and re-consent, Platform Services Agreement and Träger governance).
- `ADR-024`, `ADR-025`, `ADR-026` — accepted 2026-09-15, added to this series 2026-09-22; the
  transactional e-mail set of EPIC `ORISO-Frontend#828` (notification matrix as two lists,
  UserService rendering notification mails instead of the upstream MailService, tenant branding
  contract for e-mail). Each carries an implementation-status table measured on `dev` 2026-09-22;
  ADR-025 is not implemented on `dev`, ADR-024 and ADR-026 are in part.

  Note for readers of the delivered code: it cites these three decisions as `ADR-019`, `ADR-020`
  and `ADR-021`. In this series those numbers are media scanning, scheduled calls and the
  legal-text hierarchy. The e-mail decisions are 024–026; the code references still have to be
  corrected (listed in each ADR).

- `ADR-014-amendment-2026-09-25-one-topic-per-agency-policy.md` — accepted 2026-09-26 by the
  product owner (ORISO-UserService#1264): a global, default-off platform switch that limits
  every agency to one topic; the data model stays multi-topic.

- `ADR-028-capability-map-stays-in-hub-health-in-viewer-node-panel.md` — proposed 2026-10-24
  (Docs#224): keep the capability map in the hub, add a health section to the viewer node panel
  through a bounded patch after the run-record schema exists; fork rejected for now.

- `ADR-029-direct-links-knock-first-admission-and-temporary-accounts.md` — accepted by the
  product owner 2026-10-27 (epic ORISO-Frontend#974): persistent direct links under the
  AgencyInviteLink model, knock-first admission for calls, temporary accounts always with
  username and password, platform-set lifetimes and message retention. Amends ADR-020 §2, §3, §7.
  Amended 2026-10-28 (ORISO-Docs#231): the permission "Direkteinladung erlauben" replaces the
  tenant call policy, and an admission holds per conversation. ADR-020 got a matching amendment the
  same day: knock first, and a call guest joins the call room only (the guest join path lives there).

- `ADR-030-activity-timeline-read-state-filters-and-preview.md` — proposed 2026-09-05
  (ORISO-Frontend#1200), numbered and updated 2026-10-28: bulk read touches activity events only,
  data-driven family chips without an "Alle" chip, and a working Timeline preview that never
  registers an active view (product decision 2026-10-21, ORISO-Frontend#1824). Confirmed 2026-12-19;
  addendum of 2026-12-09 accepted 2026-12-04: one card per call, chat in the detail pane, 1:1 appointment and
  operational events, own icons, render stability (D1–D7, R).

- [`ADR-031-production-telemetry-boundary-for-signoz.md`](ADR-031-production-telemetry-boundary-for-signoz.md)
  — proposed 2026-11-07 for E2E #99 F.4. Sets the telemetry, access, retention and recovery gates for production SigNoz.
- [`ADR-032-counsellor-calendar-module-and-external-calendar-sync.md`](ADR-032-counsellor-calendar-module-and-external-calendar-sync.md)
  — accepted 2026-11-13. Counsellor calendar on the FullCalendar MIT core, own team view, neutral ICS feed out, busy-time import in; cal.com removed. Extends ADR-020.
- [`ADR-034-addons-optional-services-with-their-own-ui.md`](ADR-034-addons-optional-services-with-their-own-ui.md)
  — proposed 2026-11-12 (BITS GmbH, DigiSucht). Add-ons: optional services with their own UI, discovered by the platform, enabled per Träger, reached through one gateway in the AddonService.

- [`ADR-033-direkteinladung-direct-invitation-with-optional-appointment.md`](ADR-033-direkteinladung-direct-invitation-with-optional-appointment.md)
  — accepted 2026-11-14 (ORISO-Frontend#2252). A direct link may carry an appointment; amends ADR-029; ADR-002 amended for history on late join. ADR-032 is held by its open PR.

- [`ADR-035-read-only-statistics-reader-role.md`](ADR-035-read-only-statistics-reader-role.md)
  — accepted by the product owner 2026-11-17 (ORISO-UserService#1666). Statistik-Leser: own role, created only by platform admins, reads only the platform statistics panel and CSV; server-side allow-list and mandatory 2FA. ADR-034 is held by its open PR.

- [`ADR-036-configurable-conversation-modules-and-one-question-model.md`](ADR-036-configurable-conversation-modules-and-one-question-model.md)
  — accepted by the product owner 2026-11-17. The Erstantwort becomes one configurable module per conversation type (messages, panels, fixed modules, question blocks), edited in Admin (platform, Träger, centre) and Frontend (one conversation) with one shared configurator; one question model serves registration, the first reply and follow-up surveys. Amends ADR-018 decisions 1, 2, 5 and 6. Renumbered from 035, which ADR-035 read-only statistics reader role took first. Delivery plan: `ADR-036-delivery-plan.md`; the registration part is being redesigned as a user journey (product owner review 2026-11-17).

- [`ADR-038-one-user-id-rule-for-all-advice-seekers.md`](ADR-038-one-user-id-rule-for-all-advice-seekers.md)
  — proposed 2026-11-21 (ORISO-UserService#1697, ORISO-Frontend#2347). One User-ID rule for every advice seeker, guests included: names from the guest identity catalog, guests recognised by registration type instead of the `anon_`/`Anonymous-` prefix, one creation path, legacy names kept, a CI guard against new prefix checks. Extends ADR-029 §3.
- [`ADR-039-one-name-for-the-advice-seeker.md`](ADR-039-one-name-for-the-advice-seeker.md)
  — accepted by the product owner 2026-12-01 (Dev acceptance finding V-W1). An advice seeker has one name, the generated username; the avatar animal is read from it (`wolf_…` → wolf) on every surface including calls; the generator generates only usernames; "Avatar" changes only colours. Extends ADR-038; supersedes the call's "called by their animal" rule. Decision 1 (no separate name next to the User-ID) is superseded by ADR-041.

- [`ADR-041-generated-display-name-and-user-id-for-every-advice-seeker.md`](ADR-041-generated-display-name-and-user-id-for-every-advice-seeker.md)
  — accepted by the product owner 2026-12-02 (ORISO-Frontend#2346, ORISO-Admin#1527 checkpoint 8). One roll gives a readable display name (spaces allowed, no number, not unique — "Blaue Raute") and a unique User-ID shown underneath, both read-only once the account exists; only the Frontend rolls, UserService rejects a missing name; no `anon_`/"Anonymous" anywhere; free typing stays an off-by-default Träger option. Extends ADR-038; supersedes ADR-039 decision 1.

- Records from the live-chat work, proposed 2026-12-04 (ORISO-Frontend#2788, #2807, ORISO-UserService#1870); ADR-046 and the ADR-024 addendum came out of the same work but are not about live chat. ADR-040 is held by an open PR (see ADR-042 below).
  - [`ADR-043-live-chat-queue-presence-and-one-running-chat-per-counsellor.md`](ADR-043-live-chat-queue-presence-and-one-running-chat-per-counsellor.md) — awake and asleep guests, a place held for 15 minutes, FIFO among the awake, expired queue guests deleted, one running live chat per counsellor, one way to end. Amends ADR-007 decision 4.
  - [`ADR-044-finished-live-chats-read-only-archive-deleted-after-48-hours.md`](ADR-044-finished-live-chats-read-only-archive-deleted-after-48-hours.md) — a finished or archived live chat is read-only in the Archiv tab and deleted at the latest 48 hours after the end; the server states the deletion date. Archiving a running chat ends it for the guest; dearchiving returns it as DONE, read-only (product owner, 2026-12-09).
  - [`ADR-045-cross-tenant-access-only-for-the-directly-assigned-counsellor.md`](ADR-045-cross-tenant-access-only-for-the-directly-assigned-counsellor.md) — across tenants, the directly assigned counsellor of an anonymous live chat may list, end and archive it; nobody else of that Träger reaches it.
  - [`ADR-046-practice-area-real-screens-in-memory-backend-default-deny-network.md`](ADR-046-practice-area-real-screens-in-memory-backend-default-deny-network.md) — practice flows run the real screens on an in-memory backend behind a default-deny network guard; the allowlist holds the tour progress, the token refresh and the live-chat heartbeat.
  - Amendments the same day: **ADR-007** — the availability switch may sit in the navigation rail as a stored per-counsellor preference; queue order now in ADR-043. **ADR-024** — feed and notification e-mails carry ids, never appointment times (ORISO-UserService#1874).

- Amendments 2026-11-17 (ORISO-UserService#1662, ORISO-Frontend#2287): **ADR-029** — guest account
  mode per link (delete after session, guests choose, permanent) with platform/Träger caps,
  keep-account by entry mode, no e-mail for temporary accounts, guest links for group calls.
  **ADR-020** — only counsellors start calls (enforced in the call policy, join needs a live
  counsellor), and self-booking in Sprechstunden replaces the Auto-confirmation Lead Time.
  **ADR-032** — Sprechstunden settings and booking requests in the calendar.

New decisions in this section are repository-owned records and are not part of the unchanged
19-file import described above.

- [`ADR-047-two-factor-authentication-optional-for-advice-seekers.md`](ADR-047-two-factor-authentication-optional-for-advice-seekers.md)
  — accepted by the product owner 2026-12-10 (ORISO-Docs#322, finding 3). 2FA stays optional for advice seekers as an accepted risk; the app will recommend it from the next visit after the first enquiry.
- [`ADR-048-password-sealed-recovery-key-copy-accepted-risk.md`](ADR-048-password-sealed-recovery-key-copy-accepted-risk.md)
  — accepted by the product owner 2026-12-10 (ORISO-Docs#322, finding 5). The password-sealed recovery-key copy (LOGIN_PASSWORD mode) stays; a server that captures passwords at login is an accepted risk; Träger with high protection needs choose RECOVERY_KEY for new accounts. Builds on Frontend ADR-019 (silent key backup, proposed), not on this series' ADR-019.
- [`ADR-049-one-archive-pipeline-configurable-deletion-and-one-log-pattern.md`](ADR-049-one-archive-pipeline-configurable-deletion-and-one-log-pattern.md)
  — accepted by the product owner on 2026-12-11 and amended on 2026-12-12 (ORISO-Frontend#2926). Not all of it is built yet; see its implementation status. Every deletion goes through the read-only archive; the read window after an advice seeker deletes is configurable per chat type (default 14 days); one "Löschen" card with DSGVO/KDG presets (values pending legal review); counsellor-side changes apply at once, advice-seeker-side changes only to what starts afterwards; one filter bar and column set for every log tab. Makes the 48 hours of ADR-044 the Live Chat default.

## Known issues

- **ADR-014 numbering collision — resolved 2026-08-08 (ORISO-Docs#73):** the media-scanning
  decision (accepted 2026-07-18) was renumbered to `ADR-019`; `ADR-014` now unambiguously means
  shared legal text objects and topic-before-consent. Both files carry a note about the change.
- **The numbers circulating in conversation are not always these numbers (checked 2026-09-05,
  not corrected — renumbering would break every existing citation):** the assignment
  "ADR-003 = AVV/Legal, ADR-014/015 = virus scanner, ADR-019 = silent key backup" that appears in
  chats and notes does **not** match the files here (014 = legal-text objects, 015 = per-chat-type
  media flags, 019 = media scanning). When in doubt, the filename and the H1 title of the file in
  this directory are authoritative; they agree for all 26 records. See also
  `../dsfa-analysis/dsfa-alt-neu-vergleich.md` §3.
- **The silent key backup / key recovery decision is recorded in the Frontend repository** as
  Frontend ADR-019 (`ORISO-Frontend/docs/architecture/adr-019-silent-key-backup-setup.md`,
  proposed), not in this series. ADR-048 accepts its password-copy risk and lists moving it here
  under the next free number, not 019, as a follow-up.
- **`ADR-SECURITY-02-unified-crypto-boundary.md` lives in `ORISO-UserService/documentation/`** and
  is outside this numbering. It belongs into the canonical series; not moved here yet.

## Other local ADR collections NOT imported here

Two other local ADR collections exist and were deliberately excluded from this import because
they need manual reconciliation first:

- `0 - Docs M4_Frank/ADR-001..004.md` — an older, possibly-superseded duplicate of ADR-001–004.
- `0 - Docs M4_Frank/1 Analysis/ADR/ADR-001..011.md` — a completely different, unrelated ADR
  series that happens to reuse the same numbering.

Both need a human to reconcile against the series imported here before they can be merged in.

- `ADR-027-restricted-task-identities-and-keycloak-commands.md` — proposed 2026-10-07 under ORISO-Helm#367; additional bounded account/SMTP provider and task credential boundaries. Human technical approval remains open. Shared contract: `../contracts/technical-task-identities.md`.

- [`ADR-042-appointment-data-retention-and-field-encryption.md`](ADR-042-appointment-data-retention-and-field-encryption.md)
  — accepted by the product owner 2026-12-04. Appointment data is not end-to-end encrypted; past appointments are deleted (90 days after a held appointment, 30 after cancellation) once statistics run on counters and the retention question is cleared with the data-protection officer and Caritas; start, end and kind are field-encrypted (AES-256-GCM, key outside the database). ADR-040 is held by an open PR.
