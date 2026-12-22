# ADR-043: Live-chat queue presence, a held place, and one running chat per counsellor

- **Status:** Accepted by Frank (product owner) — 2026-12-22. Proposed 2026-12-04; the decisions are delivered on `dev`.
- **Date:** 2026-12-04 (product decisions taken at and after the Staging demo of 3 December 2026)
- **Decision owner:** Frank Gerhardt (product owner)
- **Amends:** [ADR-007](ADR-007-live-chat-availability-and-liveness.md) decision 4 (strict FIFO)
- **Related:** [ADR-038](ADR-038-one-user-id-rule-for-all-advice-seekers.md) (how a guest is created), [ADR-044](ADR-044-finished-live-chats-read-only-archive-deleted-after-48-hours.md) (what happens after the end)
- **Issues and PRs:** [ORISO-Frontend#2788](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2788), [ORISO-Frontend#2807](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2807); [ORISO-UserService#1862](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/1862), [ORISO-Frontend#2789](https://github.com/OpenResilienceInitiative/ORISO-Frontend/pull/2789), [ORISO-Frontend#2808](https://github.com/OpenResilienceInitiative/ORISO-Frontend/pull/2808)

## In plain words

A guest who is waiting for a live chat and walks away no longer blocks everyone behind them. The guest counts as **asleep**: they keep their place for 15 minutes, but the counsellor serves the next **awake** person first. A guest who is gone for 15 minutes loses the place, and their temporary account is deleted. A counsellor runs **one** live chat at a time; accepting the next person, after a confirmation, ends the current chat.

## Context

ADR-007 made the queue strict FIFO: the first person in line must be served first. At the Staging demo on 3 December 2026 this failed in practice. A guest who closed the tab still blocked the queue for five minutes and then vanished without a word. A guest who left a visible page untouched counted as present forever. Counsellors could start a second live chat while one was running, and "end chat" did not always end anything. The guest only learnt what happened by chance.

Presence has to be decided somewhere. The browser knows whether the page is visible and touched; only the server can order the queue for everybody.

## Decision

1. **The guest's poll is the sign of life.** The waiting page polls every 4 seconds while it is visible and pauses while it is hidden. The server records the last poll. When the visible page has not been touched for 3 minutes, the page reports its idle time and the server backdates the last sign of life by that amount (never further back than the hold window).
2. **Awake or asleep.** A guest whose last sign of life is older than 15 seconds is **asleep**. "People ahead of you" counts awake guests only. The counsellor's queue card shows a sleeping guest with a moon and the minutes until the place is lost.
3. **FIFO among the awake.** Accepting stays first-in-first-out, but only awake earlier guests block a later one. A sleeping guest cannot be accepted while anyone awake waits in the same queue; when nobody is awake, they can (product owner, 2026-12-09). This replaces "strict FIFO" in ADR-007 decision 4.
4. **The place is held for 15 minutes.** A guest who comes back within 15 minutes of the last activity, also after closing the browser, gets their place back. After 15 minutes the place is gone and is not revived by a late poll.
5. **Expired guests are deleted.** Every minute one replica deletes guests who are anonymous, have only NEW and unassigned sessions, and have been silent for more than 15 minutes. The check is repeated under the row lock, so a guest who was accepted or came back in the meantime stays.
6. **The guest is told.** The page warns before the guest becomes inactive (30 seconds before, with sound and speech in the app language where the browser has a voice), tells them how long the place is held, warns one minute before the end, and sends them back to the first screen of the invite link when the place is gone.
7. **One running live chat per counsellor.** Accepting a new guest while a chat runs asks first, then accepts the new guest and ends the old chat. Leaving a running chat offers: end and accept the next awake person, end, or keep it running.
8. **One way to end.** The counsellor's menu says "Chat beenden"; the guest's menu says "Konto löschen" for the same step. Both run the same finish path. A finish that the server answers with 409 (already ended) counts as ended. A 404 does not: the error stays visible, because it does not prove that the chat ended. It means that the chat does not exist or that this counsellor is not assigned to it (ADR-045 decision 4).

The numbers are configuration (`live.chat.queue.activePeriodMinutes=15`, `asleepAfterSeconds=15`, `idleAfterSeconds=180`, `heartbeatThrottleSeconds=3`, `expiredGuestCleanup.cron`), not constants.

## Considered options

- **Strict FIFO as in ADR-007.** Fair on paper, but one absent guest stops the whole queue. Dropped.
- **Remove a guest as soon as the tab is hidden.** Simple, but a guest who switches to another app on the phone for a moment loses the place. Rejected in favour of the 15-minute hold.
- **Matrix or browser presence as the signal.** Unreliable for guests, the same reason ADR-007 rejected it for counsellors. Rejected.
- **Several live chats per counsellor.** Allowed before, but it led to forgotten chats and guests who were never answered. Rejected.

## Consequences

- Deleting an expired guest is a one-way door: Keycloak, Matrix and database records go. The guard in decision 5 limits it to guests with nothing else in ORISO.
- An old Frontend without the idle report keeps a guest in a background tab polling and present; a guest who closed the browser is still deleted after 15 minutes, without the notice on return. Deploy Frontend and UserService together.
- This record does not touch ADR-007's 10-minute time-to-DONE for abandoned running chats. That rule is not built yet (ADR-007 lists it as held); `dev` only has the 360-minute anonymous deactivation (`user.anonymous.deactivateworkflow.periodMinutes`).

## How we check it

- UserService: `LiveChatQueuePresenceIT`, `SessionRepositoryQueueHeartbeatIT`, `ExpiredLiveChatQueueCleanupTest` (awake and asleep, people ahead, FIFO among the awake, no revival after expiry, deletion guard).
- Frontend: unit and Storybook tests for the idle warning, the sleeping badge, the accept-while-running dialog and the shared finish path.
- On Dev: a guest hides the tab; the counsellor sees the moon and accepts the next guest; the first guest returns within 15 minutes and is still in line.
