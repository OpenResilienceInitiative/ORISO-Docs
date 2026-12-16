# ADR-047: Two-factor authentication stays optional for advice seekers (accepted risk)

- **Status:** Accepted by the product owner — 2026-12-10 (Frank, option B in [ORISO-Frontend#2926](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2926#issuecomment-7580388570); timing option C the same day, [comment](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2926#issuecomment-7583230249))
- **Date:** 2026-12-10
- **Decision owner:** Frank Gerhardt (product owner)
- **Related:** ADR-013 (2FA via the vendored OTP config SPI), ADR-018 (Erstantwort; its decision 9 keeps e-mail, 2FA and credential saving voluntary), ADR-035 (mandatory 2FA for the statistics reader)
- **Issue:** [ORISO-Docs#322](https://github.com/OpenResilienceInitiative/ORISO-Docs/issues/322) (security finding 3)

## In plain words

Advice seekers may set up a second factor at sign-in, but they do not have to, and we keep it that way on purpose. Many advice seekers come only a few times, often anonymously and without an e-mail address. A mandatory second step at the door would turn some of them away. The price is that anyone who knows an advice seeker's password can read that person's conversation. To lower that risk without adding a barrier, ORISO will recommend 2FA in the app, starting with the visit after the person's first enquiry.

## Context

- Keycloak's direct-grant flow `direct-grant-2fa` asks for a second factor only when the account has one configured. Its TOTP and e-mail subflows are conditional on `conditional-user-configured` (`ORISO-Keycloak/realm.json`, flow `direct-grant-2fa`).
- Who is required to have 2FA today (UserService on `dev`):
  - Counsellors created through an invitation or import since 2026-09-19 must set up a second factor before they can use the account. An admin can waive this, and must record a reason.
  - Counsellors created before that date have `two_factor_required = 0` (migration `20260919_consultant_two_factor_required`). They are not forced.
  - Tenant, agency and statistics admins are reported as "required" (`ManagedAccountStatusService`). The statistics reader is enforced on the server (ADR-035).
  - Platform admins only get a prompt they can postpone (DSFA chapter 6.5).
  - Advice seekers have no such flag at all.
- Helm allows advice seekers to set up 2FA on Dev and Prod (`otpAllowedForUsers: "true"`). Without Helm, the UserService default is `false`.
- Methods: a TOTP app (6 digits, 30 s) and an e-mail code (6 digits, 15 minutes, at most three failed attempts).
- The DSFA states the rule ("Für Ratsuchende ist die Einrichtung optional", chapter 6.5) but gives no reason. ADR-018 decision 9 already keeps 2FA voluntary for advice seekers, but records no risk analysis; this record adds it.
- There is no per-provider or per-topic switch to require 2FA.
- The versioned realm sets `passwordPolicy: length(16)`. The DSFA notes that the realm file is imported only on first start, so this policy is not proven on the live systems. A policy also does not apply to passwords set before it existed.

## Decision

1. **2FA stays optional for advice seekers.** This decision does not change the rules for staff accounts listed above.
2. **ORISO recommends it, from the next visit on.** An advice seeker who has at least one enquiry (as the server's session list shows) and no second factor sees a dismissible recommendation, built on the existing `TwoFactorNag`:
   - once per browser session, starting with the next sign-in;
   - never in the session in which the enquiry was sent, which stays free of the 2FA invitation (product owner, 14 Oct 2026);
   - "Später" applies per account for the rest of the browser session;
   - "Jetzt schützen" leads to 2FA setup and then the recovery-key step.

   It never blocks the person. It does not appear for anonymous or temporary accounts, or where 2FA setup is not allowed for advice seekers.
3. **This is an accepted risk**, recorded here and to be cited in the DSFA.

## Accepted risk

Anyone who knows an advice seeker's password can sign in as that person and read the conversation.

- *Example where the risk materialises:* someone in the same household, for example a violent partner, knows the password or finds it saved in the browser, signs in and reads the counselling. With 2FA they would also need the person's phone or mailbox.
- *Example where it does not:* a password from another service's data leak is tried against ORISO. Where the 16-character minimum is in force, most reused passwords do not meet it, and guessing online is slow.

Also accepted: until the live password policy is verified, older or shorter passwords may exist, and they make both examples above more likely.

## Considered options

| Option | Cost | Why not (now) |
|---|---|---|
| A. Keep optional, document only | ½ day | People would not learn that the option exists |
| **B. A plus an in-app recommendation** | 1–2 days | **Chosen**. Timing: on a later visit (option C of the timing question), not right after the enquiry and not as an inline block in the first answer |
| C. Required per provider or topic | 1–2 weeks (tenant setting, Admin, UserService, Frontend) | Can deter exactly the people the service is for. Revisit if a provider asks, for example in violence protection |
| D. Required for everyone | — | Every advice seeker, anonymous ones included, would need an authenticator app or a mailbox before the first conversation. That ends low-threshold access |

## Consequences

- DSFA chapter 6.5 should cite this ADR for the sentence on optional 2FA.
- If a provider with high protection needs asks for mandatory 2FA, option C becomes a new decision that amends this ADR.
- Review this decision when the password policy changes.

## Follow-up

- [ ] Recommendation from the next visit (decision 2): [ORISO-Frontend#2942](https://github.com/OpenResilienceInitiative/ORISO-Frontend/pull/2942).
- [ ] Verify the live realm's password policy on Dev, Pre-Dev and Prod (ops).
- [ ] Not part of this decision, but found while writing it: counsellors created before 2026-09-19 and platform admins can still sign in without a second factor. This needs its own decision.
