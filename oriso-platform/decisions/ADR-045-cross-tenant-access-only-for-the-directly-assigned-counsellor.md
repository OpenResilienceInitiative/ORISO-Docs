# ADR-045: Across tenants, only the directly assigned counsellor reaches an anonymous live chat

- **Status:** Accepted by Frank (product owner) — 2026-12-22. Proposed 2026-12-04; list, finish and archive are on `dev`. One gap is open: finish still admits some registered sessions (decision 2, [ORISO-UserService#1986](https://github.com/OpenResilienceInitiative/ORISO-UserService/issues/1986)).
- **Date:** 2026-12-04
- **Decision owner:** Frank Gerhardt (product owner)
- **Related:** [ADR-008](ADR-008-supervision-role-and-side-channel-confidentiality.md) decision 1 (no cross-provider reach for supervision), [ADR-009](ADR-009-global-topic-category-ownership-and-ai-assisted-translation.md) (platform-level topics, technical tenant 0), [ADR-043](ADR-043-live-chat-queue-presence-and-one-running-chat-per-counsellor.md), [ADR-044](ADR-044-finished-live-chats-read-only-archive-deleted-after-48-hours.md)
- **Issues and PRs:** [ORISO-UserService#1870](https://github.com/OpenResilienceInitiative/ORISO-UserService/issues/1870); [ORISO-UserService#1869](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/1869), [ORISO-UserService#1871](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/1871); accept across tenants since [ORISO-Frontend#774](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/774); archive [ORISO-UserService#1879](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/1879)

## In plain words

Each provider sees only its own conversations. A topic live chat breaks that pattern: the guest starts it in one tenant, and a counsellor of another provider who serves the topic may accept it. This record sets the rule for live chats: **the counsellor who is directly assigned to that anonymous chat** may see it in their list, end it and archive it. Nobody else of that provider reaches it. Members-only conversations have their own, older exception for their participants (see Context).

## Context

Topics are platform-level. A guest who opens a topic live chat gets a session in the guest's tenant. When a counsellor of another provider accepts it, the session's agency becomes theirs, but `tenant_id` stays with the guest. UserService filters every load by id and every list by the caller's tenant (`TenantScopedLoadByIdListener`). So the accepted chat was in no list, and "Chat beenden" answered 404 while the guest's chat kept running (Dev, 4 December 2026). Accepting already worked across tenants. Two cross-tenant paths existed before this record and are wider than it: opening by id (`getDirectlyAssignedSessionsByIdsCrossTenant`) admits any session the counsellor advises or is a members-only participant of, not only anonymous ones; and `participantSessionAcrossTenants` opens members-only chats to participants of another provider.

## Decision

1. **The session stays in the guest's tenant.** It is not moved to the counsellor's tenant on accept, because the guest's account and finish claim live there and the guest would lose access to their own chat.
2. **One narrow exception.** When the tenant-scoped load finds nothing and the caller is a counsellor, UserService looks the session up across tenants and accepts it only if the caller is its **directly assigned** counsellor. List, finish and archive take only **anonymous** sessions (`RegistrationType.ANONYMOUS`). This type marks a live-chat guest's session; it is not a second kind of account (ADR-038). Gap on 22 December 2026: finish on `dev` also admits registered sessions with postcode `00000`, for example guests of an invite link, and ending one disables that account. The product owner decided on 2026-12-22 that across tenants finish must refuse them with 403; ending a chat inside the counsellor's own tenant stays as it is ([ORISO-UserService#1986](https://github.com/OpenResilienceInitiative/ORISO-UserService/issues/1986)).
3. **It applies to list, finish and archive.** The counsellor's session list adds such chats; finish and archive run the whole operation in the technical tenant, as accept does, and restore the caller's tenant afterwards. Archive across tenants came with ORISO-UserService#1879.
4. **Everything else is refused, without revealing existence.** Another counsellor and a missing session get 404, not 403, so the answer does not reveal that a session of another tenant exists. A registered (non-anonymous) session of another tenant stays running and is refused per operation: finish answers 403 (only its assigned counsellor reaches that check), archive answers 404 (ORISO-UserService#1879). An advice seeker never triggers a lookup across tenants.

## Considered options

- **Move the session to the counsellor's tenant on accept.** Clean for the counsellor, but cuts the guest off from their own chat. Rejected.
- **Lift the tenant filter for live chats in general.** Would make every live chat of every provider visible to every counsellor. Rejected; it contradicts the line ADR-008 draws for supervision.
- **Run topic live chats in the technical tenant.** A larger change to guest creation (ADR-038) and topic routing. Not chosen now.

## Consequences

- Each further operation on such a chat needs the same check, one by one. Narrowing the open-by-id path to anonymous sessions is a separate decision. Known gaps on 4 December 2026: `fetchSessionForConsultant` (404 seen on Dev for such a chat), sync register (no message notifications are registered), supervisors, case handover, appointments and `getTeamSessionsForConsultant` still answer 404 or were not checked.
- Every new endpoint that loads a session by id must decide whether it joins this exception. The default is no.

## How we check it

- UserService: `AcceptedLiveChatOfAnotherTenantListIT`, `FinishAcceptedLiveChatOfAnotherTenantIT` (assigned counsellor ends it; another counsellor 404; registered session 403; missing 404; the case of a registered session with postcode `00000` comes with ORISO-UserService#1986) and `ArchiveAcceptedLiveChatOfAnotherTenantIT` (ORISO-UserService#1879).
- On Dev: a guest enters through tenant A, a counsellor of tenant B accepts, sees the chat under "Live-Chat", ends it; a second counsellor of tenant B gets 404 for the same id.
