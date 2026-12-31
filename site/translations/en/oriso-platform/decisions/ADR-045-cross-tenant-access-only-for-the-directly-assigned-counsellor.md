# ADR-045: Across tenants, only the directly assigned counsellor reaches an anonymous live chat

- **Status:** Proposed — 2026-12-04. Records decisions delivered on `dev` (finish, list); archive across tenants is in the open PR [ORISO-UserService#1879](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/1879). Awaiting the product owner's acceptance of this text.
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
2. **One narrow exception.** When the tenant-scoped load finds nothing and the caller is a counsellor, UserService looks the session up across tenants and accepts it only if the caller is its **directly assigned** counsellor. The list and archive take only **anonymous** sessions (`RegistrationType.ANONYMOUS`). Finish checks the registration in its permission check instead, which also admits the older anonymous-style registrations with postcode `00000`; such a session can be ended across tenants but is never listed.
3. **It applies to list, finish and archive.** The counsellor's session list adds such chats; finish and archive run the whole operation in the technical tenant, as accept does, and restore the caller's tenant afterwards. Archive across tenants is in ORISO-UserService#1879 (open).
4. **Everything else is refused, without revealing existence.** Another counsellor and a missing session get 404, not 403, so the answer does not reveal that a session of another tenant exists. A registered (non-anonymous) session of another tenant stays running and is refused per operation: finish answers 403 (only its assigned counsellor reaches that check), archive answers 404 (ORISO-UserService#1879). An advice seeker never triggers a lookup across tenants.

## Considered options

- **Move the session to the counsellor's tenant on accept.** Clean for the counsellor, but cuts the guest off from their own chat. Rejected.
- **Lift the tenant filter for live chats in general.** Would make every live chat of every provider visible to every counsellor. Rejected; it contradicts the line ADR-008 draws for supervision.
- **Run topic live chats in the technical tenant.** A larger change to guest creation (ADR-038) and topic routing. Not chosen now.

## Consequences

- Each further operation on such a chat needs the same check, one by one. Narrowing the open-by-id path to anonymous sessions is a separate decision. Known gaps on 4 December 2026: `fetchSessionForConsultant` (404 seen on Dev for such a chat), sync register (no message notifications are registered), supervisors, case handover, appointments and `getTeamSessionsForConsultant` still answer 404 or were not checked.
- Every new endpoint that loads a session by id must decide whether it joins this exception. The default is no.

## How we check it

- UserService: `AcceptedLiveChatOfAnotherTenantListIT`, `FinishAcceptedLiveChatOfAnotherTenantIT` (assigned counsellor ends it; another counsellor 404; registered session 403; missing 404) and `ArchiveAcceptedLiveChatOfAnotherTenantIT` (ORISO-UserService#1879).
- On Dev: a guest enters through tenant A, a counsellor of tenant B accepts, sees the chat under "Live-Chat", ends it; a second counsellor of tenant B gets 404 for the same id.

## Amendment 2026-12-24 — an advice seeker sees their own conversations of every tenant

- **Status:** Accepted product decision — Frank, 2026-12-24 ([ORISO-Frontend#3066](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/3066)). Technical review is pending; this describes the change proposed for UserService and AgencyService, not yet the behaviour of `dev`. Implementation status on 24 December 2026: points 1 to 5 are proposed in [ORISO-UserService#2031](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/2031) and [ORISO-AgencyService#427](https://github.com/OpenResilienceInitiative/ORISO-AgencyService/pull/427), point 6 in the follow-up [ORISO-UserService#2046](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/2046). None is merged. Until #2046 is merged, deleting tenant A still deletes the whole account.
- **Changes:** the last sentence of decision 4, "An advice seeker never triggers a lookup across tenants". Everything else in this record stays as it is.

An advice seeker who already counsels with tenant A may send a further request to a centre of tenant B.

1. **The new conversation belongs to tenant B**, the tenant of the chosen centre. The account stays registered with tenant A.
2. **The advice seeker sees their own conversations of every tenant**, and only their own. The tenant filter admits a row whose owner is the caller, and only while the caller holds no platform role other than `user`. An account that is also a counsellor or an admin gets no wider view. This also applies to an advice seeker who gains such a role later: while they hold it, they can no longer see their existing conversations at other tenants or write in them. The conversations are not deleted. A further request from such an account to a centre of another tenant is refused with 403 before anything is stored, because the account could neither find that conversation nor write in it (product decision — Frank, 2026-12-31). Requests to centres of its own tenant stay possible. No flow in UserService gives an advice seeker's account a second role; it would have to be assigned directly in the identity provider.
3. **Counsellors and admins gain nothing.** Tenant A does not see the conversation at tenant B, and tenant B does not see the one at tenant A. A counsellor of tenant B reaches the advice seeker only through the conversation at tenant B.
4. **The conversation follows the rules of its own tenant**: data-processing agreement, paused tenant, branding and sender of its mails.
5. **Deleting a centre of tenant B does not delete an account registered with tenant A.** Only the conversations at that centre are removed. An account registered with the same tenant also stays when it takes part in a group chat at another centre, whichever tenant that centre belongs to (product decision — Frank, 2026-12-31).
6. **Deleting tenant A deletes only the conversations at tenant A.** While another tenant still counsels the advice seeker, their account and everything at that tenant stay, and the account is registered there from then on: with the tenant of their newest remaining conversation. Someone who has no conversation elsewhere but belongs to a centre of another tenant, or takes part in a group chat of another tenant such as a self-help group, keeps the account too, registered with that tenant (the group chat counts by product decision — Frank, 2026-12-31). A group chat belongs to the tenant of its centre, not to the tenant of its owner. Only an advice seeker with none of these goes with tenant A.

**Rollout order.** There is no setting that switches cross-tenant requests on: UserService accepts them as soon as ORISO-UserService#2031 is deployed, and the search offers centres of other tenants as soon as ORISO-AgencyService#427 is deployed. Without ORISO-UserService#2046, deleting tenant A would still delete the whole account, including the conversations, group chats and centre memberships at tenant B. Therefore, in every environment:

1. ORISO-UserService#2031 and #2046 are deployed together. #2046 is merged directly after #2031, and no UserService version with #2031 but without #2046 is deployed.
2. ORISO-AgencyService#427 is merged and deployed only after that.
3. A rollback goes the other way round: ORISO-AgencyService#427 first. While UserService runs without #2046, a tenant is not deleted as long as any advice seeker registered with it has something that point 6 protects: a conversation, a group chat or a centre membership at another tenant.
