# ADR-048: Password-sealed copy of the recovery key on the server (accepted risk)

- **Status:** Accepted by the product owner — 2026-12-10 (Frank, options A and D in [ORISO-Frontend#2926](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2926#issuecomment-7580388570))
- **Date:** 2026-12-10
- **Decision owner:** Frank Gerhardt (product owner)
- **Related:** Frontend ADR-019 "silent key-backup setup", section "Password recovery extension (2026-09-10)", status *Proposed* (`ORISO-Frontend/docs/architecture/adr-019-silent-key-backup-setup.md`). That record lives in the Frontend repository. ADR-019 in this series is media scanning, a different decision. Also related: ADR-004 (Matrix SDK and Megolm).
- **Issue:** [ORISO-Docs#322](https://github.com/OpenResilienceInitiative/ORISO-Docs/issues/322) (security finding 5)

## In plain words

To read encrypted conversations again on a new device, a person needs their recovery key. Each Träger decides, separately for advice seekers and for counsellors, how new accounts unlock their history:

- **Login password:** ORISO keeps a copy of the recovery key on the server, locked with the person's password, so they don't have to keep anything extra.
- **Recovery key:** the person keeps a separate key, and the password alone opens nothing.

The password copy is safe against a stolen database as long as the password is strong; short, old or weak passwords can be guessed offline (accepted risk 2). It is not safe against someone who controls the ORISO server software and captures passwords at login. We accept that risk. Without the copy, advice seekers who come only a few times would lose their history whenever they changed device. Träger with high protection needs choose "recovery key" for new accounts. This is an existing setting and needs no development, but it does not change accounts that already exist.

## Context

- The policy is set per Träger and role (`tenantAdminControls.chatRecoverySettings`, resolved in `ORISO-UserService/.../ChatRecoveryEnrollmentPolicyService.java`) and frozen on each account when it is created (`chat_recovery_mode`, not updatable). Anonymous accounts always use the recovery key.
- In LOGIN_PASSWORD mode the browser derives a key from the password: PBKDF2-SHA512 with 500,000 iterations and a random salt (matrix-js-sdk `createRecoveryKeyFromPassphrase`). With it the browser encrypts the recovery key in Matrix Secret Storage and stores the result as the user's Matrix account data on Synapse (`ORISO-Frontend/src/services/matrixPasswordRecoveryService.ts`). The password-derived key is never the default Secret Storage root.
- Login uses Keycloak's direct grant (ROPC; `getKeycloakAccessToken.ts`), so the browser and Keycloak see the plaintext password.
- Frontend ADR-019 notes that offline guessing after a data leak remains possible, but it is still *Proposed*. It does not cover a server that captures passwords. This record accepts both risks.
- The versioned realm sets `passwordPolicy: length(16)`. This policy is not proven on the live systems, and it does not apply to passwords set before it existed (see ADR-047).

## Decision

1. **Keep the password-sealed copy** for every Träger and role that chooses LOGIN_PASSWORD.
2. **Accept the residual risks below** and cite them in the DSFA.
3. **Träger with high protection needs switch to RECOVERY_KEY** for the affected roles, at least for counsellors. This uses the existing setting `chatRecoverySettings` and applies to accounts created after the change. Existing accounts keep their mode and their sealed copy. That is also accepted for now (see the follow-up).
4. **No change to the key derivation now:** no Argon2id, no OPAQUE/SRP.

## Accepted risks

**1. A server that captures passwords.** An attacker controls the frontend that ORISO serves, or Keycloak, and records passwords at login. With a captured password and read access to the Synapse account data, they can open the sealed copy and decrypt that account's history from any device.

- *Example where the risk materialises:* an attacker with server access deploys a modified frontend bundle or Keycloak that logs passwords for a week. They then read the account data from the Synapse database and decrypt the histories of every LOGIN_PASSWORD account that signed in that week. This includes people who never sign in again: the attacker uses their own device and does not need the victim's.
- *Example where it does not:* a Synapse backup or database dump is stolen on its own. Offline guessing would need to break PBKDF2 with 500,000 iterations per password guess. For a strong password of 16 or more characters that is impractical; for a password that is shorter, older than the policy or weak, it is not (accepted risk 2).

How the two modes differ, stated precisely: a modified frontend running on a person's own device can read that device's stored keys in **either** mode, and with them the history held on that device. What LOGIN_PASSWORD adds is access from anywhere. The password alone opens the full key backup, so the attacker does not need the person's device, and the person does not have to sign in again after the attack. RECOVERY_KEY removes that addition. It does not protect against a modified frontend in general.

**2. Offline guessing of weak passwords.** For accounts whose password is shorter than the live policy requires, or predates it, a stolen Synapse dump can be attacked by guessing offline.

**3. Existing accounts after a Träger switches.** A Träger that switches to RECOVERY_KEY protects only accounts created afterwards. Its existing LOGIN_PASSWORD accounts stay exposed to risk 1 until a migration exists.

## Considered options

| Option | Cost | Why not (now) |
|---|---|---|
| **A. Keep, record as accepted risk** | ½ day | **Chosen** |
| B. Argon2id instead of PBKDF2 | about 1 week (WASM library, migration of existing copies) | Only helps against offline guessing (risk 2) |
| C. OPAQUE/SRP, so the server never sees the password | several weeks, Keycloak login rework | A modified frontend could still capture the password before it is protected |
| **D. RECOVERY_KEY for Träger with high protection needs** | none for new accounts (existing setting) | **Chosen, per Träger** |
| E. Remove LOGIN_PASSWORD for everyone | none in code; the cost falls on users | Advice seekers who lose the key lose their history |

## Consequences

- The DSFA must state that the application sees the plaintext password at login (ROPC). Chapter 6.5 currently says it never does, and must be corrected.
- Onboarding a Träger with high protection needs includes the question of which recovery mode each role uses, before accounts are created.
- Review this decision if the password policy is relaxed or login moves away from the direct grant.

## Follow-up

- [ ] Move Frontend ADR-019 into this series under the next free number, or mirror it there, so that both recovery-key decisions live together.
- [ ] Decide whether a Träger that switches to RECOVERY_KEY needs a migration that removes the sealed copies of its existing accounts. Until then, risk 3 applies.
- [ ] Verify the live realm's password policy (ops; see ADR-047).
