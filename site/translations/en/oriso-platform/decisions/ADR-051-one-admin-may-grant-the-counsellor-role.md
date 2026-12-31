# ADR-051: One admin may grant or remove the counsellor role

- **Status:** Accepted by the product owner — 2026-12-24 (Frank)
- **Date:** 2026-12-24
- **Decision owner:** Frank Gerhardt (product owner)
- **Supersedes:** the two-person rule in §5 of the internal architecture paper ADR-018 (temporary support access and live handshake). That paper is not the ADR-018 of this series, which is about the first response (Erstantwort). The rest of the internal paper stays in force.
- **Related:** ADR-045 (what a counsellor of another tenant can reach)
- **Issue:** [ORISO-UserService#499](https://github.com/OpenResilienceInitiative/ORISO-UserService/issues/499), closed as not planned

## In plain words

An admin who may manage counsellors can make someone a counsellor on their own, with one click, and can take the role away again on their own. That holds for a colleague and for the admin's own account. An earlier paper asked for two people: platform support starts, an admin of the counselling centre confirms. That step was never finished, and it is dropped.

Example: Carla is an admin at tenant 1. Carla makes Dirk a counsellor, or takes the role too. Nobody has to confirm. If Dirk leaves the centre on a Friday evening, Carla removes the role at once.

## Context

- The internal ADR-018 §5 wanted every grant or removal of the counsellor identity to be started by a Global Support Admin and confirmed by a centre admin in a live handshake.
- Only the handshake itself was built. The purpose `IDENTITY_GRANT` exists in UserService, but nothing runs when such a handshake is confirmed. Every grant so far was made by one admin.
- Support admins belong to the technical tenant 0. A centre admin of any other tenant was refused as the second person, so the two-person path could not have worked as built.

## Decision

1. **One admin is enough.** An admin with the right to manage the counsellors of a centre may grant the counsellor role there without a second person, and may remove it again without one (added 2026-12-30, Frank).
2. **The same goes for their own account.**
3. **Reach does not change.** A tenant or centre admin still grants the role only inside their own tenant and centres; a platform admin keeps their platform-wide reach and may grant it in any tenant. This record gives no admin a wider view or a longer reach than before.
4. **Nothing is built on `IDENTITY_GRANT`.** The purpose stays in the code without an action behind it. ORISO-UserService#2032, which would have let a centre admin of another tenant confirm, is not to be merged.
5. **The other handshakes stay.** Support access still needs the counsellor's confirmation. The two-person rule for resetting the credentials of a support admin or a counsellor is not touched.

## Consequences

- Less work for small centres, where a second admin often does not exist.
- One admin account is enough to create access to counselling cases. Whoever takes over such an account can use it that way. This risk is accepted; protecting admin accounts, with a second factor above all, matters more because of it.
- A later wish for a second person needs a new record.
