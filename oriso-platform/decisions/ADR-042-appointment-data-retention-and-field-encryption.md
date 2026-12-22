# ADR-042: Appointment data: retention and field-level encryption

- **Status:** Accepted
- **Date:** 2026-12-04
- **Owner:** Frank Gerhardt (product owner)
- **Scope:** ORISO-UserService, ORISO-Frontend
- **Supersedes:** none
- **Superseded-by:** none
- **Amended:** 2026-12-15: free texts and group appointments are encrypted too, see [Amendment 2026-12-15](#amendment-2026-12-15--free-texts-and-group-appointments-are-encrypted-too) at the end (ORISO-UserService#1947).
- **Gate:** no deletion run in any environment with real people's data until the retention question below is answered by the data-protection officer and Caritas (decision 6).
- **Related:** [ADR-020](ADR-020-scheduled-calls-secure-invitations-and-unified-contact-calendar.md) (appointments, contact calendar), [ADR-032](ADR-032-counsellor-calendar-module-and-external-calendar-sync.md) (calendar module, ICS feed, busy import), [ADR-033](ADR-033-direkteinladung-direct-invitation-with-optional-appointment.md) (direct invitation with appointment), DSFA §6.2.6 (`oriso-platform/dsfa-text/kap-06-verfahren-und-technik.md`), analysis `oriso-platform/dsfa-analysis/dsfa-deepdive-termine.md`.

## Context

A data-protection officer asked whether ORISO appointments are end-to-end encrypted. They are not. Counselling messages are end-to-end encrypted in Matrix, but appointments are stored by ORISO-UserService in MariaDB in plaintext:

- `session_appointment`: conversation (`session_id`), start, end, status, kind (onsite, video, phone, chat), auto-decline flags;
- copies of appointment times in `calendar_move_proposal`, `calendar_colleague_appointment`, `calendar_blocker` (with a free-text note), `event_notification` parameters, `group_appointment_mail_outbox` and `group_appointment_occurrence_state`.

Anyone who can read the database or a backup sees, for example, "conversation 4711 has a video appointment on 9 December, 10:00–10:30", and reaches the advice seeker through the conversation. ADR-020 described the appointment as "times and references only". That is true, but times and references of a counselling relationship are personal data in their own right.

The server needs the times itself. Twelve of the fifteen queries in `SessionAppointmentRepository` filter, sort or lock by time:

- the calendar windows (at most 62 days), the colleague view and free-time calculation;
- the race-safe self-booking check, which locks the counsellor's appointments in a time window;
- "one upcoming appointment per conversation";
- the request-expiry job (every minute, one `UPDATE … WHERE start_time <= now`);
- the absence sweep (hourly), move proposals, direct-invitation validity;
- the neutral ICS feed (30 days back, 180 ahead);
- counsellor statistics (realised and cancelled appointments per kind and period, CSV by day, week or month).

Nothing deletes past appointments. A row disappears only when its conversation is deleted (`ON DELETE CASCADE`). The Frontend lets a counsellor page back through the calendar without limit, and the statistics read up to about 24 months.

## Decision

### 1. No end-to-end encryption for appointment data

Appointments stay readable by ORISO-UserService. End-to-end encryption would remove self-booking, double-booking protection, reminders, request expiry, absence cancellation, the ICS feed, the colleague view and the statistics. The DSFA and the answer to the data-protection officer say this plainly. Appointment notice cards inside a conversation remain end-to-end encrypted Matrix messages, as today.

### 2. Retention: past appointment data is deleted

| Data | Deleted after |
| --- | --- |
| 1:1 appointments that took place (`SCHEDULED`) | 90 days after their end |
| Cancelled and declined appointments, declined requests | 30 days after their end |
| Move proposals | with their appointment, or 30 days after the decision |
| Colleague appointments and their attendees | 90 days after their end |
| Blockers and imported busy times, including the note | 30 days after their end |
| Group appointment mail outbox rows | 30 days after sending or final failure |
| Group occurrence state rows | 90 days after the occurrence; the series stays |

- A row whose auto-decline notice is still pending (`notice_pending`) is kept until the notice is claimed, for at most 30 days.
- The periods are platform-wide. A per-provider setting is added only when a provider documents a need for it.
- The deletion is a daily, idempotent, replica-safe job with a dry-run mode that logs counts per table, never content.
- After a database restore, the job runs before the service accepts traffic. MariaDB backups are logical dumps per schema, encrypted with age ([Configure backups](../backup-configuration.mdx), `ORISO-Helm/scripts/backup_mariadb.py`, isolated-restore runbook). Their retention period is not documented yet. Operations sets it, and deleted appointments are gone for good only after it ends.

### 3. Statistics move to counters first

Before the first deletion run, counsellor statistics stop counting `session_appointment` rows. A new table holds one counter per counsellor, day (Europe/Berlin) and kind, split into realised and cancelled. The counter is written when an appointment ends or is cancelled. Existing rows are backfilled once. The statistics API and CSV stay unchanged. Funders and reports need numbers, not individual appointments.

### 4. Field-level encryption of start, end and kind

Start, end and kind are stored encrypted in `session_appointment`, `calendar_move_proposal` (all four times), `calendar_colleague_appointment` and `calendar_blocker` (times and note).

- **Cipher:** AES-256-GCM with a random nonce per value. The row id and column name are bound as associated data, so a value cannot be copied to another row. The stored value is `key version ‖ nonce ‖ ciphertext`.
- **Keys:** one data key per tenant, wrapped by a master key. The master key lives outside the database: a Kubernetes secret, encrypted at rest and never in plaintext in Git, or a key service with a transit engine. Only the UserService pod reads it. Each environment has its own keys. The master key is backed up separately from the database. Losing it loses every appointment.
- **Rotation:** new writes use the newest key version. A background job re-encrypts older rows. An old version is removed only when no row uses it. Rotation is planned yearly and done at once on suspicion.
- **Queries:** the database no longer compares or sorts times.
  - Reads select by non-time columns (counsellor, conversation, asker, status) and filter by time in memory. Retention (decision 2) keeps these sets small.
  - The self-booking check takes a per-counsellor lock (the counsellor's row) instead of a range lock, then loads, decrypts and checks.
  - The request-expiry job loads the open requests, which are few, and declines them one by one.
  - The idempotency check on create ("same conversation, same start and end") uses a keyed HMAC blind index over start and end.
  - No order-preserving encryption and no plaintext day buckets. A keyed day bucket may be added later only if in-memory filtering is measurably too slow.
- **API:** unchanged. The Frontend needs no change for this decision.
- **Operations:** support reads appointment times only through an audited admin tool, not through SQL.

Group series times on `chat` (`start_date`, duration, repetition) are **not** encrypted in this decision. Group deactivation, reminders and the occurrence projection query them, and a series belongs to a group, not to one advice seeker. Their retention follows the group lifecycle. The DSFA lists this as a residual risk.

Times in `event_notification` are removed from the stored parameters by separate work on the notification feed and mails. They are not encrypted here.

### 5. What users see instead of deleted history

- **Conversation:** the 1:1 conversation shows "last appointment on <date>" and "<n> appointments". The value is the date only, with no time and no kind, and it is stored with the same field encryption.
- **Calendar:** for days older than the retention period, the calendar shows a short notice that older appointments are deleted for data protection, instead of an empty week. "Open in calendar" on an old appointment card in a conversation leads to the same notice.
- **Local reminders:** the Frontend removes a local appointment reminder (`oriso.appointmentReminder.*` in `localStorage`) once the appointment has ended.

### 6. Legal check before deleting

Before the first deletion run with real data, the data-protection officer and Caritas confirm that no counselling field or funding condition requires ORISO itself to keep individual appointment records. A documentation duty for the provider's case file does not cover ORISO's appointment rows. If a field needs longer retention, the periods for that field are changed here by amendment before deletion starts. Counters (decision 3) and encryption (decision 4) do not wait for this answer.

## What this protects against, and what not

| Protects against | Does **not** protect against |
| --- | --- |
| A database dump or backup that leaves the platform | An attacker inside the running UserService (the key is in memory) |
| Access to the database alone (SQL account, database UI, replica) | A cluster administrator who can read secrets |
| Old appointment data being exposed at all (retention) | Misuse through the normal API with a valid login |
| Casual exposure during support work | The fact that a conversation has appointments, and how many: row counts and status stay visible |
| | Copies outside ORISO: e-mails already sent, the counsellor's subscribed calendar app, appointment cards in the chat |

## Considered options (rejected)

- **End-to-end encryption of appointments.** It removes the features listed in decision 1.
- **Documentation only, plus disk and backup encryption.** Backups are already age-encrypted. Disk encryption protects only against stolen disks. Whoever holds the backup identity, or has SQL access, still reads every appointment in plaintext. Field encryption keeps its key apart from both. Disk and backup encryption stay as operations measures that complement this decision.
- **Retention without encryption, encryption later.** Product decided 2026-12-04 to deliver both in one package.
- **Coarser API data instead of encryption.** The counsellor's own calendar, moving, confirming requests and the jump into the conversation need exact times, kind and conversation. The colleague view is already coarse ("busy").
- **Order-preserving encryption or plaintext day buckets.** They leak order or the date itself, which defeats the purpose.

## Consequences

**Positive:**
- Old appointment data no longer exists.
- Appointment times that remain are unreadable without the key outside the database.
- Statistics no longer depend on stored individual appointments.
- The DSFA can describe appointments truthfully.

**Cost and risk:**
- About 15 queries and two jobs are rewritten.
- The self-booking lock changes from a range lock to a per-counsellor lock. This must be proven race-safe again with the existing concurrency tests.
- Key loss means data loss.
- Support loses SQL visibility.
- A deletion bug is irreversible. Dry runs on Dev come first, with counts logged.
- Without retention, in-memory filtering would grow slower every year. Decisions 2 and 4 depend on each other.

## Implementation slices

1. **Statistics counters:** table, writer, one-off backfill, statistics read from counters. Same API, same CSV.
2. **Retention job:** periods as in decision 2, dry-run mode, `notice_pending` guard, restore runbook entry. Disabled until decision 6 is answered.
3. **Key management:** secret or key service, per-tenant data keys, key versions, rotation job, separate key backup, per-environment keys.
4. **Encrypted columns and backfill:** new columns, background encryption of existing rows, read path switched, plaintext columns dropped in a later release.
5. **Query rewrite:** in-memory filtering, per-counsellor booking lock, request-expiry and absence jobs, blind index for idempotent create. Concurrency tests for double booking stay green.
6. **Frontend:** calendar notice for deleted history, "last appointment on / n appointments" in the conversation, local reminder clean-up.
7. **DSFA and records:** §6.2.6, the deletion concept (Annex 2) and the record of processing updated once slices 1–5 are live.

## Amendment 2026-12-15 — free texts and group appointments are encrypted too

Decision 4 is extended by ORISO-UserService#1947, released in UserService v2.0.21. People type these free texts themselves, so they can hold names or reasons. They are now stored encrypted with the same cipher, associated data, tenant data key and key version as the times:

- `calendar_move_proposal.reason`;
- `agency_invite_link.name` and `agency_invite_link.notes` (direct links, ADR-033);
- `calendar_group_appointment.title`, and also its start, end and kind. Group appointments in the calendar came after decision 4 and were not covered. Their queries now select by owner and filter the times in memory, like the 1:1 queries.

- **Associated data for direct links.** The database assigns `agency_invite_link.id` on insert, so it does not exist yet when the value is encrypted. Each link gets a random `crypto_row_id` instead, which is bound as associated data.
- **Plaintext columns.** The background job encrypts existing rows and empties their plaintext columns, and reads use the encrypted columns. The plaintext columns themselves are dropped in a later release.
- **Retention.** Move proposals follow decision 2. Direct-link name and notes, and group appointments, have no retention period yet: they stay as long as the link or the group appointment exists. The period is decided separately (ORISO-UserService#1947).

One-to-one appointments have no stored title (the Frontend builds it), so nothing else changes. Group series times on `chat` stay unencrypted, as decided in decision 4.
