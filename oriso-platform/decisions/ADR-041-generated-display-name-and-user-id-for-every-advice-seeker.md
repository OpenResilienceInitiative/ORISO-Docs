# ADR-041: A generated display name and a unique User-ID for every advice seeker

- **Status:** Accepted by the product owner, 2 December 2026.
- **Decision owner:** Frank Gerhardt (product owner). Decisions taken 2 December 2026 in four explicit choices, recorded below.
- **Extends:** [ADR-038](ADR-038-one-user-id-rule-for-all-advice-seekers.md) (one User-ID rule, guests recognised by registration type) and [ADR-029 §3](ADR-029-direct-links-knock-first-admission-and-temporary-accounts.md#3-temporary-accounts-always-have-a-username-and-a-password).
- **Supersedes:** ADR-039 "One name for the advice seeker" (ORISO-Docs PR #296, not merged) decision 1, where it says there is no separate name next to the User-ID. ADR-039 decisions 3–6 (the picture follows the roll, anonymity unchanged) stay valid.
- **Issues:** epic [ORISO-Frontend#2346](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2346), checkpoints 5 and 8 of [ORISO-Admin#1527](https://github.com/OpenResilienceInitiative/ORISO-Admin/issues/1527), [ORISO-UserService#1183](https://github.com/OpenResilienceInitiative/ORISO-UserService/issues/1183), [ORISO-Frontend#1025](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/1025), [ORISO-E2E#166](https://github.com/OpenResilienceInitiative/ORISO-E2E/issues/166).

## Context

The product owner's model was never written down in one place. ADR-038 settled *who* is a guest (a stored registration type, not a name prefix) and that guests and registered advice seekers draw from one catalog. ADR-039 then tried to make the User-ID the only name. In the product, two spellings of the same roll already exist and both are shown:

- the **display name**, a readable phrase with spaces: "Freundliche Katze Mika", and with the avatar sets of ORISO-Admin#1527 "Blaue Raute 271" or "Grüne Mia 38";
- the **User-ID**, the login built from the same roll: `katze_mika_1234` (`toRegistrationUsername`, Frontend).

Each attempt to collapse them broke a surface, and each attempt to give live-chat guests a name left a fallback behind: a server-rolled name in a fixed German locale, or historically `anon_N` and `Anonymous-…`.

## Decision

1. **One roll, two spellings.** A single roll of the shared name generator produces both the display name and the User-ID. The display name may contain spaces and capital letters. The User-ID is its login form, lower case with underscores and a number.
2. **The User-ID is unique; the display name does not have to be.** UserService guarantees User-ID uniqueness when the account is created (the registry rejects a taken ID with 409; the client rolls again). Two people may share a display name; the User-ID shown underneath tells them apart.
3. **Shown together, read-only.** Wherever an advice seeker's name is shown as an identity (profile, asker info, session list header, registration summary, live-chat entry), the display name is shown with the User-ID in smaller text underneath. Neither is an editable field.
4. **Re-roll until the account exists, then fixed.** Before the account is created (registration submit, live-chat join), the person may roll again as often as they like. Afterwards the name never changes. Because nobody chooses a name, the name is anonymous by construction.
5. **Free typing is a Träger option, off by default.** The existing tenant settings `featureDisplayNameEditable…` stay. When a Träger switches them on, that Träger accepts that typed names are not anonymous by construction. The platform default remains read-only.
6. **One generator, in the client.** The Frontend generator (`src/utils/anonName`) is the only place that rolls. UserService validates a rolled name against the synced vocabulary and checks uniqueness, but never rolls a name itself. A request that should create an advice seeker account without a chosen name is rejected with 400. This includes the live-chat invite redeem (`POST /users/invitelinks/{token}/redeem`) and the anonymous enquiry facade.
7. **No `anon_` and no "Anonymous", anywhere.** No new account, display name, call identity or label is ever `anon_N`, `Anonymous-…`, "Anonymous" or "Anonym". When the Frontend cannot load an invitation's context, it still rolls a name locally and sends it.
8. **Same rule for every advice seeker.** Registered askers (e-mail counselling), invitation-link guests and live-chat guests use the same generator, the same two spellings and the same read-only display. The only difference between them is the stored registration type (ADR-038 §2).

## How users and roles get simpler

- There is one kind of advice seeker identity. "Guest" is no longer a separate naming world; it is a registration type and an account lifetime (ADR-029 amendments), nothing more.
- Counsellors and staff are not affected: they keep the names and pictures their Träger sets up (ADR-002 §2 still forbids showing an advice seeker's legal name).
- Existing accounts are not renamed. Legacy `anon_N`, `Anonymous-…` and typed names keep working and are shown as they are; there is no data migration (ADR-038 §4). A legacy account without a separate display name shows its User-ID in both places.

## Consequences

- The live-chat redeem endpoint no longer accepts an empty body for a live-chat link. A browser tab from an older Frontend build gets a 400 and has to reload.
- Checkpoint 5 of ORISO-Admin#1527 (geometry and persons name schemes) plugs into decision 1: each scheme defines its display phrase and its User-ID form.
- The registration field "Anzeigename (optional)" remains only where a Träger allows free typing.

## How we check it

- UserService tests: redeeming a live-chat link without a username returns 400 and creates no account; the anonymous enquiry facade rejects a missing username; a taken username returns 409.
- Frontend tests: when the invitation context cannot be read, the redeem request still carries a rolled username; no rendered guest name is `anon_…` or "Anonymous".
- The real-browser guard from ORISO-E2E#166 (live-chat login equals the chosen User-ID, never `anon_`) runs in the nightly Dev E2E workflow.
