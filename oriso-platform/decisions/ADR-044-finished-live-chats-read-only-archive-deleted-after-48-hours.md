# ADR-044: Finished live chats sit in a read-only archive and are deleted 48 hours after the end

- **Status:** Proposed — 2026-12-04. Decisions 1–3 are on `dev`; decisions 4–6 are built locally and not yet in a pull request. Awaiting the product owner's acceptance of this text.
- **Date:** 2026-12-04
- **Decision owner:** Frank Gerhardt (product owner)
- **Related:** [ADR-043](ADR-043-live-chat-queue-presence-and-one-running-chat-per-counsellor.md) (how a live chat ends), [ADR-045](ADR-045-cross-tenant-access-only-for-the-directly-assigned-counsellor.md) (archive across tenants), [ADR-029 §4](ADR-029-direct-links-knock-first-admission-and-temporary-accounts.md#4-lifetimes-are-platform-settings) (lifetimes of temporary accounts from links), [ADR-007](ADR-007-live-chat-availability-and-liveness.md)
- **Issues and PRs:** [ORISO-Frontend#2788](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2788); [ORISO-UserService#1862](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/1862), [ORISO-Frontend#2789](https://github.com/OpenResilienceInitiative/ORISO-Frontend/pull/2789); follow-up [ORISO-Frontend#2798](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2798)

## In plain words

When a live chat ends, it leaves the counsellor's running conversations and moves into the **Archiv** tab. There the counsellor can still read it, but nobody can write. The chat and the guest's account are deleted at the latest **48 hours** after the end. The card says when ("Wird spätestens am … gelöscht"). The same rule holds when the counsellor archives the chat by hand.

## Context

A live chat is anonymous and short. The guest has a temporary account (ADR-038) and usually no way back. Before this record, finished live chats piled up on page one of the counsellor's list, and archived live chats were never deleted: the anonymous clean-up only took sessions in status DONE. The deletion note read a date the server sent as 0, so it rarely showed.

Counsellors still need a short look back after a chat, for example to write a note or to hand on a case. Keeping everything forever is not acceptable for anonymous guests.

## Decision

1. **The end moves the chat to the archive.** A finished (DONE) live chat leaves "Meine Gespräche" and is listed in the "Archiv" tab, newest change first. It is read-only for everyone.
2. **48 hours, then gone.** The anonymous clean-up deletes the guest account and its sessions 2,820 minutes (47 hours) after each session's last update (`updateDate`, set when the status changes); all of the guest's sessions must have reached the end state. The job runs every hour, so the chat is gone at the latest 48 hours after the end. The window is the existing setting `user.anonymous.deleteworkflow.periodMinutes`.
3. **The guest is told once, clearly.** When the chat ends, the guest's composer locks and a dialog says that the account is deleted, removed for good after 48 hours, and archived with the counsellor. The only action is "Abmelden". Turning a finished guest chat into a permanent account is not offered (product owner, 3 December 2026); making that switchable is [ORISO-Frontend#2798](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2798).
4. **Archiving by hand follows the same clock.** A live chat in status IN_ARCHIVE is deleted by the same clean-up and the same window as a DONE one. (Built locally, not yet in a pull request.)
5. **The server states the deletion date.** The session list carries `liveChatDeletionDate`; the Frontend shows it for finished and archived live chats instead of computing it from the last message. (Built locally.)
6. **Archiving a finished live chat is harmless.** Archiving a live chat that is already DONE answers success and changes nothing, so a stale counsellor page does not show an error. (Built locally.)

## Considered options

- **Keep finished live chats in the running list until the counsellor archives them.** That was the old behaviour; the list filled up and running chats slid onto page two. Dropped.
- **Delete at once when the chat ends.** Most private, but the counsellor loses the short look back. Rejected.
- **A platform setting per conversation type, as for link guests in ADR-029 §4.** Possible later; for now one existing setting governs all anonymous guests. Not chosen yet.

## Consequences

- Archiving a live chat does not keep it. Counsellors who want to keep something must write it down elsewhere within 48 hours.
- Open product questions: may a counsellor take a live chat back out of the archive (dearchive), and may they archive a chat that is still running? This record does not decide them; until it is amended, the code keeps its current behaviour.

## How we check it

- UserService: tests that DONE and IN_ARCHIVE anonymous sessions are deletion candidates after the window, and that a registered session is not.
- Frontend: `LiveChatDeletionNote` stories on `dev`; the stories `LiveChatInTheArchive` (desktop and phone) come with decisions 4–6 (built locally).
- On Dev: end a live chat, find it under "Archiv" with a date at most 48 hours ahead, and check that it is gone after that date.
