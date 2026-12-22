# ADR-044: Finished live chats sit in a read-only archive and are deleted 48 hours after the end

- **Status:** Accepted by Frank (product owner) — 2026-12-22. Proposed 2026-12-04; the decisions are on `dev` (decisions 4–8 with [ORISO-UserService#1879](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/1879) and [ORISO-Frontend#2857](https://github.com/OpenResilienceInitiative/ORISO-Frontend/pull/2857)). The product owner decided the two former open questions on 2026-12-09 (decisions 7 and 8). Two gaps are open: other changes still move the deletion date (decisions 2 and 8, [ORISO-UserService#2011](https://github.com/OpenResilienceInitiative/ORISO-UserService/issues/2011)), and archiving a running chat does not ask first (decision 7, [ORISO-Frontend#3099](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/3099)).
- **Date:** 2026-12-04
- **Amended by:** [ADR-049](ADR-049-one-archive-pipeline-configurable-deletion-and-one-log-pattern.md) (2026-12-11): the 48 hours of decisions 2 and 3 become the configurable Live Chat value, preset 48 h; decision 8 stands.
- **Decision owner:** Frank Gerhardt (product owner)
- **Related:** [ADR-043](ADR-043-live-chat-queue-presence-and-one-running-chat-per-counsellor.md) (how a live chat ends), [ADR-045](ADR-045-cross-tenant-access-only-for-the-directly-assigned-counsellor.md) (archive across tenants), [ADR-029 §4](ADR-029-direct-links-knock-first-admission-and-temporary-accounts.md#4-lifetimes-are-platform-settings) (lifetimes of temporary accounts from links), [ADR-007](ADR-007-live-chat-availability-and-liveness.md)
- **Issues and PRs:** [ORISO-Frontend#2856](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2856), [ORISO-UserService#1879](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/1879), [ORISO-Frontend#2857](https://github.com/OpenResilienceInitiative/ORISO-Frontend/pull/2857); [ORISO-Frontend#2788](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2788); [ORISO-UserService#1862](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/1862), [ORISO-Frontend#2789](https://github.com/OpenResilienceInitiative/ORISO-Frontend/pull/2789); follow-up [ORISO-Frontend#2798](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2798)

## In plain words

When a live chat ends, it leaves the counsellor's running conversations and moves into the **Archiv** tab. There the counsellor can still read it, but nobody can write. The chat and the guest's account are deleted at the latest **48 hours** after the end. The card says when ("Wird spätestens am … gelöscht"). The same rule holds when the counsellor archives the chat by hand. Archiving a chat that is still running ends it for the guest first. Taking a chat back out of the archive never reopens it: it stays ended and read-only, and the deletion date does not move.

## Context

A live chat is anonymous and short. The guest has a temporary account (ADR-038) and usually no way back. Before this record, finished live chats piled up on page one of the counsellor's list, and archived live chats were never deleted: the anonymous clean-up only took sessions in status DONE. The deletion note read a date the server sent as 0, so it rarely showed.

Counsellors still need a short look back after a chat, for example to write a note or to hand on a case. Keeping everything forever is not acceptable for anonymous guests.

## Decision

1. **The end moves the chat to the archive.** A finished (DONE) live chat leaves "Meine Gespräche" and is listed in the "Archiv" tab, newest change first. It is read-only for everyone.
2. **48 hours, then gone.** With the 48-hour preset, the anonymous clean-up deletes the guest account and its sessions 2,820 minutes (47 hours) after each session's last update (`updateDate`, set when the status changes); all of the guest's sessions must have reached the end state. The job runs every hour, so the chat is gone at the latest 48 hours after the end. 48 hours is the preset and the upper limit. Since 22 December 2026 UserService stores a shorter period of 2 to 48 whole hours, which a platform admin can set through the API; the clean-up then starts one hour before that period ends. The field in the admin pages is still in review ([ORISO-Admin#1790](https://github.com/OpenResilienceInitiative/ORISO-Admin/pull/1790)) (`liveChatRetentionHours`, [ORISO-UserService#1997](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/1997), [ADR-049](ADR-049-one-archive-pipeline-configurable-deletion-and-one-log-pattern.md) D7). `user.anonymous.deleteworkflow.periodMinutes` applies until a value is chosen. If the guest kept the account, only the ended live chat is deleted and the account stays. The 48 hours are a promise to the guest and always count from the end of the chat. Gap on 23 December 2026: `updateDate` moves with every change to the session row, for example a case handover, so the clean-up needs a fixed end time ([ORISO-UserService#2011](https://github.com/OpenResilienceInitiative/ORISO-UserService/issues/2011)). Not settled there yet: chats without a recorded end, that is chats archived before decision 4 was deployed and chats that ended before this fix. They can stay longer than 48 hours after their real end.
3. **The guest is told once, clearly.** When the chat ends, the guest's composer locks and a dialog says that the account is deleted, removed for good after 48 hours, and archived with the counsellor. The only action is "Abmelden". Turning a finished guest chat into a permanent account is not offered (product owner, 3 December 2026); making that switchable is [ORISO-Frontend#2798](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2798).
4. **Archiving by hand follows the same clock.** A live chat in status IN_ARCHIVE is deleted by the same clean-up and the same window as a DONE one. Exception: live chats that were already archived when this clean-up was deployed are kept and show no deletion date (product owner, 2026-12-09); see Consequences. (ORISO-UserService#1879.)
5. **The server states the deletion date.** The session list carries `liveChatDeletionDate`; the Frontend shows it for finished and archived live chats instead of computing it from the last message. (ORISO-UserService#1879 and ORISO-Frontend#2857.)
6. **Archiving a finished live chat is harmless.** Archiving a live chat that is already DONE answers success and changes nothing, so a stale counsellor page does not show an error. (ORISO-UserService#1879.)
7. **A running live chat may be archived; that ends it for the guest.** A counsellor may archive a live chat that is still running. Archiving first ends the chat for the guest, with the same rules as "Chat beenden" ([ADR-043](ADR-043-live-chat-queue-presence-and-one-running-chat-per-counsellor.md) decision 8: a 409 counts as ended, a 404 stays visible), and then archives it. This is the counsellor's second way to end a running chat. The Frontend warns before the counsellor confirms ("Der Live-Chat wird auch für den Gast beendet"). Gap on 23 December 2026: the menus archive on the first click, and a 409 shows an error (ORISO-Frontend#3099). Afterwards the chat sits in the Archiv tab like every ended live chat (decision 1), the guest sees the end dialog (decision 3), and the 48-hour deletion applies (decisions 2 and 4). Decision 6 covers only a chat that had already ended. (Product owner, 2026-12-09; ORISO-UserService#1879 and ORISO-Frontend#2857.)
8. **Dearchiving never reopens a live chat.** A counsellor may take a live chat back out of the archive. It becomes ended (DONE), stays read-only and, as every ended live chat, stays listed in the Archiv tab (decision 1). Dearchiving must not push the deletion back: the chat is still deleted at the latest 48 hours after its end. Gap on 23 December 2026: on `dev` the status change moves `updateDate`, so the 48 hours start again. The product owner confirmed on 2026-12-23 that the promise to the guest holds and the code must change (ORISO-UserService#2011). (Product owner, 2026-12-09; ORISO-UserService#1879.)

## Considered options

- **Keep finished live chats in the running list until the counsellor archives them.** That was the old behaviour; the list filled up and running chats slid onto page two. Dropped.
- **Delete at once when the chat ends.** Most private, but the counsellor loses the short look back. Rejected.
- **A platform setting per conversation type, as for link guests in ADR-029 §4.** Not chosen at first. ADR-049 D7 (2026-12-11) introduced it; the live-chat value is adjustable since 22 December 2026 (decision 2).

## Consequences

- Archiving a live chat does not keep it. Counsellors who want to keep something must write it down elsewhere within 48 hours.
- Live chats that were archived before decision 4 was deployed are kept, because archiving meant keeping at that time (product owner, 2026-12-09). While at least one such chat is still archived, the clean-up keeps the guest account and all of that guest's chats. A dearchived chat becomes DONE and loses the exception. Its true end was not recorded; from when its period counts is an open point in [ORISO-UserService#2011](https://github.com/OpenResilienceInitiative/ORISO-UserService/issues/2011).
- A counsellor whose guest has gone silent can free the one running-chat place (ADR-043) at once by archiving, without waiting for the guest.
- Dearchiving a live chat changes no visible list and cannot restart the conversation or delay the deletion. A guest who wants to talk again starts a new live chat.
- Archiving is a second way for the counsellor to end a running chat besides "Chat beenden" (ADR-043 decision 8); both follow the same 409 and 404 rules.

## Former open questions

The product owner decided both on 2026-12-09, after the first draft of this record:

1. **Archiving a running live chat** — allowed; it ends the chat for the guest (decision 7).
2. **Dearchive** — allowed; the chat returns as DONE and read-only, and the deletion date does not move (decision 8).

## How we check it

- UserService: tests that DONE and IN_ARCHIVE anonymous sessions are deletion candidates after the window, and that a registered session is not; that archiving a running live chat ends it first; that dearchiving a live chat sets DONE; and that live chats archived before the deploy are kept. With ORISO-UserService#2011: that dearchiving and a case handover do not move `liveChatDeletionDate` or the clean-up time of a chat whose end is recorded. Chats without a recorded end (archived before the deploy, or ended before that fix) are decided and tested there.
- Frontend: `LiveChatDeletionNote` stories on `dev`; the stories `LiveChatInTheArchive` and `LiveChatInTheArchiveOnThePhone` came with ORISO-Frontend#2857.
- On Dev: end a live chat, find it under "Archiv" with a date at most 48 hours ahead, and check that it is gone after that date.
- On Dev: archive a running live chat and check that the guest sees the end dialog; dearchive an archived live chat and check that it stays read-only in "Archiv" with the same deletion date.
