# ADR-046: The practice area runs the real screens on an in-memory backend behind a default-deny network guard

- **Status:** Proposed — 2026-12-04. Records decisions delivered on `dev` (ORISO-Frontend#2824 merged 7 December 2026); awaiting the product owner's acceptance of this text.
- **Date:** 2026-12-04 (heartbeat exception decided by the product owner on 2026-11-25)
- **Decision owner:** Frank Gerhardt (product owner)
- **Related:** [ADR-007](ADR-007-live-chat-availability-and-liveness.md) (live-chat availability heartbeat), [ADR-043](ADR-043-live-chat-queue-presence-and-one-running-chat-per-counsellor.md)
- **Issues and PRs:** [ORISO-Frontend#1622](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/1622) (practice area), [ORISO-Frontend#2545](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2545) (practice flows end to end); [ORISO-Frontend#2548](https://github.com/OpenResilienceInitiative/ORISO-Frontend/pull/2548), [ORISO-Frontend#2634](https://github.com/OpenResilienceInitiative/ORISO-Frontend/pull/2634), [ORISO-Frontend#2824](https://github.com/OpenResilienceInitiative/ORISO-Frontend/pull/2824)

## In plain words

Counsellors learn ORISO by doing, not by reading arrows. In Help → Rundgänge they start a practice: the **real screens** fill with fictional people, and the counsellor accepts a live chat, writes a reply, books an appointment or hands over a case with the real buttons. Nothing reaches the real system and nothing is stored. When the practice ends, everything is gone.

## Context

A tour that only points at buttons does not teach a workflow: on a normal account no live chat or enquiry arrives on cue, and nobody may click through real cases for training. A separate demo tenant or a copy of the screens would drift from the product and need its own data and accounts.

## Decision

1. **Real screens, fictional world.** A practice runs inside the normal Frontend. A practice world supplies fictional advice seekers, sessions and Matrix events from memory (`src/practice/fakeRest`, `src/practice/fakeMatrix`). Scripted people answer.
2. **Default deny on the network.** While a practice runs, a guard wraps `fetch`, `XMLHttpRequest` and `navigator.sendBeacon`. Only GET, HEAD and OPTIONS pass. Every write is blocked unless it is on a short allowlist; XHR and beacons get no exception. The in-memory backend sits on top of the guard and answers practice endpoints first.
3. **The allowlist has three entries.** The progress write of the running tour (only for that tour's id), the identity provider's token refresh (otherwise the counsellor's sign-in would expire during practice), and the counsellor's live-chat availability heartbeat (product owner, 2026-11-25): a counsellor who is really available must not drop out of the real queue because they are practising. The availability switch inside the practice changes practice state only.
4. **Deliberate start, desktop only.** A practice starts only by a click in Help, for counsellors, on a large enough screen; it never starts at login.
5. **Practice and real reminders are kept apart.** The real live-chat queue reminders are isolated from the practice guest, so a practice never rings like a real enquiry.

## Considered options

- **Explanation tours only.** Cheap, but counsellors never see a live chat arrive. Dropped for the practice flows; still used where practice is not available.
- **A demo tenant with seeded data on the real backend.** Real but shared, needs accounts and clean-up, and mistakes are stored. Rejected.
- **A separate practice app.** Drifts from the product. Rejected.

## Consequences

- Each new practice flow must add its endpoints to the in-memory backend; anything it forgets falls through to the guard and is blocked, not sent.
- Not covered by the guard by design: form-submit and link navigations, GET loads of images and styles, code that kept a reference to `fetch` from before the guard was installed. WebSocket is not wrapped because the app only reads from its sockets.
- The allowlist is a product decision. A new entry needs the same explicit agreement as the heartbeat.

## How we check it

- Frontend unit tests for the guard and the request policy (`networkGuard.test.ts`, which also covers `requestPolicy.ts`), the in-memory backends and the practice world; integration runs that record every request of a flow.
- Storybook `Organisms/PracticeFlow` in Chromium.
- Not yet run: the Playwright check against Dev that asserts no practice writes (`assertNoPracticeWrites`).
