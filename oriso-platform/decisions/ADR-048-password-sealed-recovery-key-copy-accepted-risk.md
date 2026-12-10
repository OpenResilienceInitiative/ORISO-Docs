# ADR-048: Password-sealed copy of the recovery key on the server (accepted risk)

- **Status:** Accepted by the product owner — 2026-12-10 (Frank, options A and D in [ORISO-Frontend#2926](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2926#issuecomment-7580388570))
- **Date:** 2026-12-10
- **Decision owner:** Frank Gerhardt (product owner)
- **Related:** Frontend ADR-019 "silent key-backup setup", section "Password recovery extension (2026-09-10)" (`ORISO-Frontend/docs/architecture/adr-019-silent-key-backup-setup.md`). That ADR is in the Frontend repository; this series' ADR-019 is media scanning, a different decision. ADR-004 (Matrix SDK and Megolm).
- **Issue:** [ORISO-Docs#322](https://github.com/OpenResilienceInitiative/ORISO-Docs/issues/322) (security finding 5)

## In plain words

Encrypted conversations can only be read again on a new device with the recovery key. Each Träger decides, separately for advice seekers and for counsellors, how new accounts unlock their history. With **login password**, ORISO keeps a copy of the recovery key on the server, locked with the person's password, so nobody has to keep anything extra. With **recovery key**, the person keeps a separate key; the password alone opens nothing.

The password copy is safe against a stolen database. It is not safe against someone who controls the ORISO server software and captures passwords at login. We accept that, because otherwise advice seekers who come only a few times would lose their history whenever they change device. Träger with high protection needs choose "recovery key"; that is a setting and needs no development.

## Context

- The policy is set per Träger and role (`tenantAdminControls.chatRecoverySettings`, resolved in `ORISO-UserService/.../ChatRecoveryEnrollmentPolicyService.java`) and frozen on each account at creation (`chat_recovery_mode`). Anonymous accounts always use the recovery key.
- In LOGIN_PASSWORD mode the browser derives a key from the password with PBKDF2-SHA512, 500,000 iterations and a random salt (matrix-js-sdk `createRecoveryKeyFromPassphrase`). It uses that key to encrypt the recovery key in Matrix Secret Storage and stores the result as the user's Matrix account data on Synapse (`ORISO-Frontend/src/services/matrixPasswordRecoveryService.ts`). The password-derived key is never the default Secret Storage root.
- Login is a Keycloak direct grant (ROPC; `getKeycloakAccessToken.ts`). The browser and Keycloak therefore see the plaintext password.
- Frontend ADR-019 already accepts the risk of offline guessing after a data leak. It does not cover a server that captures the password. It also lives outside this series.

## Decision

1. **Keep the password-sealed copy** for every Träger and role that chooses LOGIN_PASSWORD.
2. **Accept the residual risk below** and record it in the DSFA.
3. **Träger with high protection needs switch to RECOVERY_KEY** for the affected roles, at least for counsellors. This is the existing setting `chatRecoverySettings`; it applies to accounts created after the change.
4. No change to the key derivation now: no Argon2id and no OPAQUE/SRP.

## Accepted risk

An attacker who controls the frontend that ORISO serves, or Keycloak, can capture passwords at login. With a captured password and read access to Synapse account data, they can open the sealed copy and decrypt the **past** history of every LOGIN_PASSWORD account whose password they captured.

- *The risk materialises:* an attacker with server access deploys a modified frontend bundle or Keycloak that logs passwords for a week, then reads the account data from the Synapse database and decrypts those people's histories.
- *The risk does not materialise:* a Synapse backup or database dump is stolen on its own. With a minimum password length of 16 and 500,000 PBKDF2 iterations, offline guessing is impractical. Accounts in RECOVERY_KEY mode are not affected at all.

Whoever controls the served frontend can already read new messages as they are typed and decrypted. The copy adds the **past** history to what such an attacker gets.

## Considered options

| Option | Cost | Why not (now) |
|---|---|---|
| **A. Keep, record as accepted risk** | ½ day | **Chosen** |
| B. Argon2id instead of PBKDF2 | ~1 week (WASM library, migration of existing copies) | Helps only against offline guessing, which the 16-character minimum already covers |
| C. OPAQUE/SRP, server never sees the password | several weeks, Keycloak login rework | A modified frontend could still capture the password before it is protected |
| **D. RECOVERY_KEY for Träger with high protection needs** | none (existing setting) | **Chosen, per Träger** |
| E. Remove LOGIN_PASSWORD for everyone | none in code; cost falls on users | Advice seekers who lose the key lose their history |

## Consequences

- The DSFA must state that the application sees plaintext passwords at login (ROPC). Chapter 6 currently says it does not, and that must be corrected.
- Onboarding of a Träger with high protection needs includes the question of which recovery mode to use, per role.
- Review this decision if the password policy is relaxed, or if login moves away from the direct grant.

## Follow-up

- [ ] Move or mirror Frontend ADR-019 into this series, so that both decisions on recovery keys live together and the number clash with ADR-019 (media scanning) is resolved.
