# ADR-047: Two-factor authentication stays optional for advice seekers (accepted risk)

- **Status:** Accepted by the product owner — 2026-12-10 (Frank, option B in [ORISO-Frontend#2926](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2926#issuecomment-7580388570))
- **Date:** 2026-12-10
- **Decision owner:** Frank Gerhardt (product owner)
- **Related:** ADR-013 (2FA via the vendored OTP config SPI), ADR-018 (anonymous live chat without e-mail), ADR-035 (mandatory 2FA for the statistics reader)
- **Issue:** [ORISO-Docs#322](https://github.com/OpenResilienceInitiative/ORISO-Docs/issues/322) (security finding 3)

## In plain words

Counsellors and admins must set up a second factor before they can use ORISO. Advice seekers may, but do not have to. We keep it that way, on purpose. Many advice seekers come only a few times, often anonymously and without an e-mail address. A mandatory second step at the door would turn some of them away. The price is that anyone who knows an advice seeker's password can read that person's conversation. To lower that risk without a barrier, ORISO now recommends 2FA in the app after the first enquiry.

## Context

- Keycloak's direct-grant flow `direct-grant-2fa` asks for a second factor only when the account has one configured: the TOTP and e-mail subflows are conditional on `conditional-user-configured` (`ORISO-Keycloak/realm.json`, flow `direct-grant-2fa`).
- UserService requires 2FA only where `twoFactorRequired` is set. That column exists on `Consultant` only; tenant, agency and statistics admins are always required (`UserDtoMapper.java`, `ManagedAccountStatusService.java`). Advice seekers have no such flag.
- Helm allows 2FA setup for advice seekers on Dev and Prod (`otpAllowedForUsers: "true"`); the UserService default without Helm is `false`.
- Methods: TOTP app (6 digits, 30 s) and an e-mail code (6 digits, 15 minutes, at most three failed attempts).
- The DSFA states the rule ("Für Ratsuchende ist die Einrichtung optional", chapter 6) but gave no reason. No ADR recorded it until now.
- There is no per-Träger or per-topic switch to require 2FA.

## Decision

1. **2FA stays optional for advice seekers.** It stays mandatory for counsellors and all admin roles, as today.
2. **ORISO recommends it.** After an advice seeker's first enquiry, the app shows a dismissible recommendation to protect the account with a second factor, built on the existing `TwoFactorNag`. It never blocks the person and does not appear for anonymous accounts that cannot use it.
3. **This is an accepted risk**, documented here and in the DSFA.

## Accepted risk

Anyone who knows an advice seeker's password can sign in as that person and read the conversation.

- *The risk materialises:* someone in the same household, for example a violent partner, knows the password or finds it saved in the browser, signs in and reads the counselling. With 2FA they would also need the person's phone or mailbox.
- *The risk does not materialise:* a password from another service's data leak is tried against ORISO. The realm requires at least 16 characters (`passwordPolicy: length(16)`), which most reused passwords do not meet, and guessing online is slow.

## Considered options

| Option | Cost | Why not (now) |
|---|---|---|
| A. Keep optional, document only | ½ day | Leaves people unaware that the option exists |
| **B. A plus an in-app recommendation** | 1–2 days | **Chosen** |
| C. Required per Träger or topic | 1–2 weeks (tenant setting, Admin, UserService, Frontend) | Can deter exactly the people the service is for. Revisit if a Träger asks, for example in violence protection |
| D. Required for everyone | — | Impossible without an e-mail address; would end anonymous access |

## Consequences

- The DSFA chapter 6 sentence on optional 2FA should cite this ADR.
- If a Träger with high protection needs (violence protection, for example) asks for mandatory 2FA, option C becomes a new decision that amends this ADR.
- Review this decision when the password policy changes. A shorter minimum length raises the residual risk.
