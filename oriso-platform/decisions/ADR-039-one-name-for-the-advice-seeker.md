# ADR-039: One name for the advice seeker

- **Status:** Accepted by the product owner, 1 December 2026. Decision 1, where it says there is no separate name next to the User-ID, is superseded by [ADR-041](ADR-041-generated-display-name-and-user-id-for-every-advice-seeker.md) (accepted 2 December 2026), which keeps decisions 3–6.
- **Decision owner:** Frank Gerhardt (product owner). His words, 1 December 2026: the username and the animal name are to be merged into one and the same; the generator creates usernames, not animal names.
- **Extends:** [ADR-038](ADR-038-one-user-id-rule-for-all-advice-seekers.md) (one User-ID rule; this ADR adds that the User-ID is also the only name and carries the animal).
- **Supersedes:** the "call design S1" rule in Frontend code (`callIdentity.ts`) that called an advice seeker in a call by their animal; [ORISO-Frontend#1025](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/1025) as far as it asks that rolling the picture never touches the animal of the username.
- **Related:** [ORISO-Frontend#1126](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/1126) (registration avatar never stored), [ORISO-Frontend#1216](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/1216), [ORISO-Frontend#2346](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2346), ADR-002 §2, ADR-037.

## Context

An advice seeker registers with a generated User-ID such as `wolf_sandy_6095`. The generator builds it from an animal and a given name, and shows that animal as the avatar on the registration screen. After that, the two drifted apart:

- The registration screen had a separate "Avatar" button that rolled a **different** animal while keeping the User-ID.
- The animal from registration was never stored. Every later surface (chat, session list, profile, asker info, search, call) drew an animal derived from a **hash of the user id**, unrelated to the User-ID.
- The call named an advice seeker after that hashed animal (for example "Yak"), while the chat named the same person `wolf_sandy_6095`. A counsellor could not tell they were the same person (final acceptance on Dev, 1 December 2026, finding V-W1).

This decision had been taken several times before (Frontend#261, PR #553, #1216, #1311, #2346). Each attempt fixed one surface, or code that is no longer mounted, and none wrote the rule down, so the next change (the call's "role or animal name") undid it.

## Decision

1. **One name.** An advice seeker has exactly one name: the User-ID (username). It is shown as written, digits included, on every surface. There is no separate "animal name", nickname or pseudonym label.
2. **The generator generates usernames.** The suggestion is `animal_name_1234`. It produces nothing else that could be shown as a name.
3. **The animal is read from the name.** The avatar animal is the animal the username starts with (`wolf_…` → wolf). One function in the Frontend (`src/utils/askerName.ts`) reads it, and every advice-seeker surface asks it. The id-derived animal remains only for legacy names that name no animal.
4. **Suggest buttons keep the pair together.** "User-ID" rolls a new name together with the animal it names. "Avatar" changes only the colours. A typed User-ID that names an animal shows that animal.
5. **Anonymity is unchanged.** The username is already a pseudonym. No real name, e-mail or Matrix id is ever shown in its place; those values are filtered as before.
6. **A profile pick is a picture, not a name.** An advice seeker who picks another animal in the profile (#1240) keeps that picture. The name stays the username.

## Surfaces this binds

| Surface | Name | Animal |
| --- | --- | --- |
| Registration "Anmeldedaten erfassen" and call entry (User-ID / Avatar / all three) | the suggested User-ID | the animal of that User-ID |
| Session list, chat header, message bubbles, search panel, asker info | username (or the public display name where the chat already prefers it) | profile pick, else the animal of the username |
| Video call tiles and the Element Call name (`org.oriso.call.identity`) | the same username | the same animal |
| Profile avatar picker default | — | the animal of the username |
| Admin, e-mails, statistics | the username, never a separate animal label | — |

## Consequences

- A counsellor sees the same name and the same animal for a person in the chat and in the call.
- Legacy accounts whose username names no animal keep their id-derived animal; nothing is migrated.
- Open follow-up: the circle colours are still derived from the user id after registration, so the colours rolled on the registration screen are not the ones others see later (Frontend#1126 covers storing the choice).

## How we check it

- Unit tests in the Frontend pin: every suggested username yields its own animal; the call identity of `wolf_sandy_6095` is named `wolf_sandy_6095` with the wolf; "Avatar" never changes the animal; a typed User-ID draws its animal.
- On Dev: registration suggestion, chat header and a call tile show the same name and animal.
