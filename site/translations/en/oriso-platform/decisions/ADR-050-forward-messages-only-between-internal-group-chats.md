# ADR-050: Messages are forwarded only between internal group chats

- **Status:** Accepted by the product owner — 2026-12-11, supervision rule added 2026-12-12 (Frank, answers on [ORISO-Frontend#2926](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2926)). Recorded here 2026-12-22.
- **Date:** 2026-12-11
- **Decision owner:** Frank Gerhardt (product owner)
- **Related:** [ADR-002](ADR-002-silent-room-membership-and-access-control-curtain.md) (who reads a conversation), [ADR-006](ADR-006-conversation-type-as-persisted-modality.md) (conversation type), [ADR-008](ADR-008-supervision-role-and-side-channel-confidentiality.md) (supervision rooms), [ADR-019](ADR-019-media-scanning-via-matrix-content-scanner-fail-closed.md) (encrypted media)
- **Issues:** [ORISO-Frontend#3001](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/3001) (feature), [ORISO-Frontend#3071](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/3071) (forwarding missing in real internal chats)

## In plain words

Counsellors can pass a message from one internal chat to another, for example from the team chat to a colleague chat. The copy says "Weitergeleitet" with the original sender and time.

A message from a conversation with an advice seeker never leaves its case. Those chats offer no forwarding at all.

- *With forwarding:* a counsellor reads a scheduling note in the team chat, chooses "Nachricht weiterleiten", picks the colleague chat, and the note arrives there with name and time.
- *Without it:* the counsellor types the note again. The author and time are lost, and mistakes creep in.

## Context

The message menu had offered "Nachricht weiterleiten" for a long time, but nothing was behind it. Counsellors expect it to work as in WhatsApp. In counselling, however, a forward is not neutral: what an advice seeker wrote belongs to their case. A copy in another conversation shows it to people outside the case and cannot be taken back.

## Decision

1. **A message from a conversation with an advice seeker never leaves its case.** 1:1 counselling, live chat, self-help and event groups, and the team and supervision side rooms of a case offer no forwarding: no menu entry and no selection.
2. **Forwarding exists only from one internal group chat to another** (conversation type `INTERNAL_GROUP`, ADR-006: colleague chats and team rooms), and only for counsellors. A target must be active and already joined by the counsellor.
3. **A supervision room is never a target.** It always belongs to exactly one case.
4. **When in doubt, it is a case.** A conversation that is not positively an internal group chat offers no forwarding. This covers an unknown or missing type, a legacy team session, and an entry that names an advice seeker.
5. **The technical session of an internal chat is not a case.** See "How an internal chat is recognised".
6. **Several messages at once.** Up to 30 messages can be ticked and sent to one or more internal chats. The copy shows "Weitergeleitet" with the original sender and time. Forwarding a forward keeps the first origin.
7. **Encryption stays.** The copy is a new message, end-to-end encrypted for the target room. An attachment is not uploaded again; its key travels, encrypted, with the copy.
8. **A forward never widens who sees something.** Messages with a moderator blur, messages visible only to some people, supervisor feedback, platform notices, calls, and deleted or unreadable messages are not forwarded.
9. **No consent step and no server-side log in this version.** Rule 1 keeps advice-seeker messages out of forwarding, and internal messages are the counsellors' own working material.

## How an internal chat is recognised

UserService creates a technical session behind every group chat (`CreateChatFacade`). Its owner is the account `group-chat-system-<tenant>`, and the counsellor's list may return the chat together with that session, that account as `user`, and an empty supervision marker. None of this points to an advice seeker.

The first version of the rule treated any session and any user name as a sign of a case. Forwarding was therefore missing in every internal chat returned in this form (ORISO-Frontend#3071). The rule is now:

| What the entry carries | Treated as |
|---|---|
| Chat type `INTERNAL_GROUP`, no session, no user | Internal chat |
| Chat type `INTERNAL_GROUP`, plus a session that is also `INTERNAL_GROUP`, has the same room, belongs to `group-chat-system…` and has no active supervision | Internal chat |
| The same, but the session has another type, another room, another owner or an active supervision | Case, never a target |
| Any other or missing chat type | Case |

Self-help groups have the same technical owner. The owner alone is therefore never enough; the stamped conversation type decides.

## Consequences

- The Frontend enforces the rule in the menu, the selection and the target list. The send path checks blur, visibility and notices again.
- There is no server path for forwarding. A forward is an ordinary encrypted Matrix message, so the server cannot tell it from a typed one. A server-side guard would need its own decision.
- A change to how UserService lists internal chats, or to the name of the technical account, must be checked against this rule. If they drift apart, forwarding disappears; it does not open up.

## How we check it

- `forwardRules.test.ts`: every conversation with an advice seeker refuses, and internal chats in the form UserService returns them qualify as source and target.
- `internalChatForwarding.integration.test.tsx`: the message menu gets forwarding in such a chat and does not get it in a conversation with an advice seeker.
- `forwardMessages.test.ts`: blurred, restricted and unreadable messages are never sent.
- On Dev: "Nachricht weiterleiten" appears in an internal chat, and the copy arrives in the other internal chat with "Weitergeleitet", name and time. In a 1:1 chat with an advice seeker the entry is missing.
