# ADR-026: One tenant branding contract for e-mail, and a colour that cannot carry white text is rejected

- **Status:** Accepted — Frank, 2026-09-15
- **Implementation:** partly on `dev` — decision 4 yes, decision 3 on one path, decisions 1, 2 and 5 not (see Implementation status)
- **Date:** 2026-09-15 (implementation status re-measured on `dev` 2026-09-22)
- **Amendment:** 2026-09-30 — Frank chose a separately required legal organisation name
  for installation; this supersedes the organisation-name fallback in decision 4.
- **Amendment:** 2026-10-02 — Frank chose that mail colours follow the same design-token
  logic as the web frontend; this supersedes decision 3 (see the amendment below).
- **Amendment:** 2026-12-11 — Frank chose that notification mails carry the Träger's name and
  logo too, accepting that a lock-screen subject names the Träger (see the amendment below).
- **Deciders:** Frank (product) + AI (engineering)
- **Related:** `ADR-010` (platform-controlled per-tenant appearance allowlist); `ADR-024`
  (notification matrix); `ADR-025` (replacing the upstream mail path); EPIC `ORISO-Frontend#828`;
  `ORISO-Frontend#862` (this decision); `ORISO-TenantService#154` (the accent field);
  `ORISO-TenantService#269` and `ORISO-UserService#1229` (tenant-pinned logo route, merged
  2026-09-22); `ORISO-Frontend#2926` (decision B, 2026-12-11) and `ORISO-UserService#1934`
  (Träger name in notification mails)
- **Scope:** which brand values an outgoing mail uses, where they come from, and what happens when
  they are absent or unusable; the dated addendum below also fixes sender transport ownership.

---

## Context

Three mechanisms decided what a mail looked like, and they disagreed.

1. **`email.brand.*` Spring properties** — per environment, not per Träger. Every Träger on a
   multi-tenant environment sent mail with the same organisation name and logo.
2. **`EmailBrandingResolver`** — real TenantService theming, but used only by the invite and DPA
   path.
3. **The SMTP settings' `emailThemeColor`** — a transport setting used as a design token by the
   catalogue renderer, while the invite path deliberately ignored it as "a transport setting is not
   a design token". Two senders, two opposite rules, same platform.

Underneath sits a harder problem: a mail is not a web page. It is fetched by a client the platform
does not control, often with images blocked, frequently on a device that is not the recipient's own.
Two consequences follow that a web-side branding contract does not have to think about.

## Decision

1. **One resolver for every mail.** `EmailBrandingResolver` is the only source of brand values;
   `OrisoEmailBrand.valuesForTenant(appUrl, tenantId)` is the only way a sender obtains them. The
   `email.brand.platform-name`, `email.brand.org-name` and `email.brand.logo-url` properties are
   removed. The SMTP `emailThemeColor` stops being a design token.

2. **A logo is loaded only from the platform's own origin.** A logo URL is used only when its
   scheme, host and port match `app.base.url`; a stored (non-URL) image resolves to
   `<appBase>/service/tenant/public/branding/{tenantId}/logo`. Anything else is dropped and the
   mail falls back to the text wordmark.

   The reason is not tidiness. An image in an e-mail is fetched by the recipient's client at the
   moment of reading, from wherever the URL points — which tells a third party that this person
   opened this mail, at this time, from this address. A Träger logo on a foreign CDN turns every
   counselling mail into a tracking pixel. The Keycloak theme generator carries the same guard, so
   an absent logo leaves no gap in the layout rather than a broken image.

3. **A brand colour that cannot carry white text is rejected.** The button label is white. Contrast
   is measured against white; below 4.5:1 the ORISO primary is used instead and a warning is logged.
   This will reject colours that some Träger use in print — that is the intended outcome, and it is
   a conversation to have with them rather than a rule to soften. Text and border colours are
   derived from the accepted colour, never stored separately.

   **Superseded 2026-10-02:** see "Amendment — mail colours follow the design tokens" below.
   A light colour is no longer rejected.

4. **No mail renders with an empty organisation line.** A fresh installation must explicitly
   configure both its product name and its separate legal organisation name. The legal name is not
   inferred from the product name or from `ORISO`. Missing values stop installation or mail-theme
   startup with a named configuration error. Tenant-specific values are resolved through the
   approved branding contract; a logo may be absent. Public imprint and privacy links still use
   the validated installation origin. Neither a name nor a public link silently falls back to a
   different installation's identity.

5. **Branding is resolved fresh per mail, with a short cache.** Tenant data is read through
   `getRestrictedTenantDataFresh` behind a ten-second TTL cache, bounded to 1000 entries, negatives
   cached too. A Träger who changes their logo does not wait for a deployment; a digest batch does
   not hammer TenantService.

## Historical implementation status (measured on `dev`, 2026-09-22)

The following table records that dated measurement. It predates the 2026-09-30 amendment and
does not assert today's source, deployment, or received-mail state.

| Decision | State on `dev` |
|---|---|
| 1. One resolver | **Not implemented.** Two mechanisms remain in ORISO-UserService. `OrisoEmailBrand` (password reset, magic-link sign-in, welcome, supervisor-added) still reads `email.brand.*` properties and takes the SMTP `emailThemeColor` as primary colour; it has no TenantService wiring and no `valuesForTenant`. `EmailBrandingResolver` (TenantService theming, properties `email.branding.name` / `email.branding.logo-url`) is used only by the invite path through `InviteFrameMailRenderer`. |
| 2. First-party origin only | **Not implemented.** What is on `dev` since 2026-09-22: a stored (non-URL) Träger logo resolves to `<app.base.url>/service/tenant/public/branding/{tenantId}/logo` (`ORISO-UserService#1229`), served by the new TenantService route `GET /tenant/public/branding/{tenantId}/{asset}` with `asset` = `logo` or `favicon` (`ORISO-TenantService#269`): no authentication, no cookies, 404 for an unknown tenant, and it never fetches an external image. The tenant id in the path picks the tenant, so the route cannot hand out another Träger's image by host resolution. **But** an absolute tenant logo URL is still used as-is, on any origin, and so is the platform `email.branding.logo-url`. The tracking-pixel risk named above therefore still exists for Träger whose logo is an external URL. `#1229` states explicitly that it does not adopt the origin rule. |
| 3. Contrast against white | **Implemented on the catalogue path only.** `OrisoEmailBrand` rejects a colour below 4.5:1 against white, falls back to the ORISO primary and logs a warning. The invite path (`EmailBrandingResolver` with `EmailColors`) does not reject; it derives readable foreground colours from whatever `primaryColor` the Träger set. |
| 4. No empty organisation line | **Implemented** on both paths: each has a name fallback down to `ORISO`, and imprint and privacy URLs are synthesised. Since `#1229`, a tenant base URL without a host (empty subdomain) is rejected, so the footer falls back to the application base URL instead of `https://.<host>`. |
| 5. Fresh read, ten-second cache | **Not implemented.** `EmailBrandingResolver` on `dev` reads `getRestrictedTenantData`, which sits behind the general Spring tenant cache, not `getRestrictedTenantDataFresh`. The TTL-bounded variant exists only on branch `origin/email-v2.1`. |

## What TenantService does not have yet

This contract wants more than the tenant schema offers. The gap is recorded here rather than hidden
behind the fallbacks:

| Wanted | State |
|---|---|
| `theming.accent` (the light accent) | **In the TenantService API on `dev`** (`ORISO-TenantService#154` closed). UserService does not read it yet — `EmailBrandingResolver` still documents it as missing — so mail still renders light-only. |
| `theming.secondaryColor` | in the schema, but ORISO-Admin writes `null` on every theming save, so effectively absent. (Not re-measured 2026-09-22.) |
| Sender identity per Träger | absent. `smtpFrom` is per environment, so on a multi-Träger environment every Träger sends from the same address. (Not re-measured 2026-09-22.) |
| Organisation address and contact line | absent — currently synthesised or omitted. |
| Imprint and privacy URLs | not fields; hard-coded `/impressum` and `/datenschutz` appended to a base URL (confirmed in `EmailBrandingResolver` on `dev`). |

Until the sender identity exists, a recipient sees the right organisation **inside** the mail and the
wrong one in the `From:` line. That is the single most visible remaining defect of this contract, and
it is a TenantService change, not an e-mail change.

## Addendum — sender transport and configuration (accepted 2026-09-25)

Frank chose the explicit server mode proposed in
[ORISO-Frontend#1562](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/1562).
This extends the branding contract to the sender the recipient sees. It supersedes the
conflicting no-platform-fallback assumption in ORISO-TenantService#240 **only when the
Träger explicitly uses platform mode**.

1. **The platform server has one owner: deployment configuration.** Its host, port,
   encryption mode, sender and credentials come from the same deployed configuration for
   all platform mails, including Keycloak account mails and the Admin test. Admin shows
   the effective settings read-only; it cannot store a competing platform configuration.
   Where account access requires mail, installation or startup reports a missing or invalid
   platform SMTP setting rather than leaving those flows silently unable to send.

2. **Every Träger has an explicit mode.** New Träger use `PLATFORM` by default; they may
   choose `OWN` and save a complete server configuration. The Admin form never persists
   displayed platform values as a tenant override. Existing records must be audited before
   assigning a mode: a complete own configuration can be proposed for `OWN`, while a
   partial configuration needs an operator-visible correction and must not be silently
   interpreted as either mode.

3. **Sending obeys the selected mode.** `PLATFORM` dispatches through the platform
   server with a truthful platform sender and the Träger identified in the display name
   and reply address where appropriate. `OWN` dispatches through TenantService, which
   owns and decrypts the tenant credential only at send time. If that configuration is
   incomplete or delivery fails, the caller reports a failure; it never retries through
   the platform server. Do not put a Träger-owned domain in `From` while relaying through
   the platform server.

4. **Public links never acquire a fallback host.** A missing, empty or placeholder
   public origin fails installation or service startup with the setting named. Neither
   production nor localhost may be substituted. The optional `OWN` SMTP configuration
   is validated when selected; its absence does not prevent a `PLATFORM` Träger from
   using the platform server.

5. **The secret boundary is preserved.** UserService does not read the tenant SMTP
   password through an end-user-authenticated tenant DTO or cache it. TenantService's
   internal delivery endpoint remains restricted to the technical identity. The
   endpoint's current lack of a platform fallback is correct inside `OWN` mode; the
   mode decision belongs to the orchestration above it.

The addendum is a policy decision, not a claim of implementation or deployment. The
initial delivery must include two-tenant send tests (platform and own server), sender
headers, failure/no-fallback checks, and real mailbox readback on Dev. Stage needs a
separate operator rollout and test.

## Amendment — platform SMTP source (accepted 2026-09-29)

Frank and Hassan agreed to replace point 1 of the 2026-09-25 addendum. **Admin Settings /
ConsultingTypeService is the only persistent runtime source for platform SMTP.** The explicit
`PLATFORM`/`OWN` tenant modes, own-server secret boundary, and public-URL rule above remain in
force. Every platform sender, including invitation, DPA, password reset, sign-in link, Admin
test mail, and Keycloak one-time code, must follow the same saved settings and credential
rotation. Deployment SMTP values must not override those settings or act as a silent fallback.

A fresh installation is provider-neutral. The chart must not assume ORISO's existing mail
host, sender address, mailbox, or any particular SMTP product. It may accept a one-time
bootstrap input only if the first administrator cannot reach Admin Settings without mail;
that input must initialize the Admin-owned configuration and then cease to be a runtime
source. Otherwise the installation can start without SMTP, explain what needs configuring,
and return a named error from mail-dependent operations until the settings are complete.
The public URL remains a hard installation or startup requirement. Provision the encryption
key for saved SMTP passwords independently of the choice of mail provider.

Keycloak needs reconciliation when Admin Settings change as well as when it starts; an
install-only or Helm-upgrade-only job would miss password rotation. Credentials must not be
written to a chart value, log, process argument, or temporary staging Secret. Reading from
Admin Settings does not itself change how Keycloak persists its realm SMTP configuration;
that storage is a separate security concern. Acceptance requires an actual fresh-install
setup walk-through, all platform mail types and rotation tested against received mail on
Dev, plus the separate Stage operator gate. Open implementation PRs are not acceptance
evidence until reviewed, merged, deployed, and verified.

## Amendment — mail colours follow the design tokens (accepted 2026-10-02)

Frank decided that a mail must show the colours the web frontend shows for the same Träger.
This supersedes decision 3 and the `theming.accent` paragraph in "What TenantService does not have
yet". Tracked in `ORISO-UserService#1252`.

3'. **Mail uses the same token logic as the web frontend.**

- A Träger's `primaryColor` is used as-is for the header stripe and the button fill.
- The label colour on the button is derived like the frontend's `on-primary`: white if the colour
  reaches 4.5:1 against white, otherwise a dark tone of the same hue.
- Text links on the white content area are darkened until they reach 4.5:1. Stripe and button keep
  the Träger's colour.
- A colour the frontend ignores as too pale (near-grey) is ignored in mail too, so both reject the
  same colours.
- `accent` and `signal` are read from the tenant but not used until mail has a dark rendering.
- If the Träger has no usable colour, the platform theming colour is used (TenantService already
  inherits missing values from it). If that is also missing or unusable, mail uses the neutral
  installation default `#000000` (black, white button label). No error is raised, and no brand
  colour is hardcoded in the mail code.
- **The `#000000` default is an explicit mail-only exception to the near-grey rule.** The web
  frontend rejects a near-grey ("too pale", chroma below 12) colour, and black is such a colour. That
  guard applies to a colour a Träger or the platform has *configured*, as a seed. The default is not a
  configured seed but a constant in the mail code, so it bypasses the guard. The web frontend does not
  do this: for the same case (no usable colour anywhere) it keeps its default palette, not black.
  Mail and web therefore differ here on purpose, and this ADR records it rather than hiding it.
- **The installation setting is the platform tenant's `theming.primaryColor`** (platform theming). It
  is the one setting an installation uses to change the mail default. The constant `#000000` applies
  only while that value is unset or unusable (invalid or near-grey). The white label colour follows
  from the normal 4.5:1 rule applied to whichever colour is in effect.
- Frontend and UserService are tested against one shared golden fixture of seed colours and expected
  results, owned by the Frontend. UserService keeps a copy and CI checks that the copy is identical.

Why: replacing a light brand colour with ORISO's red discards the Träger's identity, which is the
opposite of this ADR's goal. Legibility is guaranteed by derivation, not by rejection, exactly as in
the web UI.

Not decided here: serving finished tokens from TenantService to every consumer (one implementation
instead of two). It would remove the parity risk but touches TenantService, Frontend, Admin and
UserService, so it needs its own decision.

Implementation status: not implemented on `dev` at the time of this amendment. UserService's
generated TenantService client does not yet carry `accent` and `signal`.

## Amendment — the Träger's name and logo in notification mails too (accepted 2026-12-11)

Frank decided on 11 Dec (ORISO-Frontend#2926, decision B) that notification mails carry the
Träger's name and logo like every other Träger mail. This covers the advice seeker's "new message"
and "enquiry accepted" mails, the add-on notice, and the counsellors' internal-chat and feedback
notices. Until now these mails replaced the Träger's name with the platform name
(`offeringName`), in the subject (then "Neue Nachricht auf …") and in the header wordmark.

**Subject wording (Frank, 12 Dec, ORISO-Frontend#2926):** the subject reads `Neue Nachricht bei
<Trägername>` — "bei", not "auf" and not "von". The other languages use their equivalent of
"at/with the organisation": en "New message at …", fr "Nouveau message chez …", ru "Новое сообщение
в …", tr "… bünyesinde yeni mesaj"; ti keeps "ሓድሽ መልእኽቲ ኣብ …", which already means "at". This
applies to `neue-nachricht-beratung`, `rueckmeldung` and `mitteilung` in every tone.

**Trade-off, accepted by Frank:** the subject can show on a lock screen or a shared device. It now
tells anyone who sees it which Träger the person is in contact with, and so possibly which kind of
help they seek (see the advice-seeker context in ADR-024). The mail body stays case-neutral: no
topic, counsellor name, case reference or message text, as before.

Implementation: ORISO-UserService `NotificationMailComposer`, `AdviceSeekerReplyEmailService`,
`InternalChatEmailService` and `FeedbackMessageEmailService` no longer overwrite `platformName`.
The offered-by line in the footer names the Träger's own organisation, as in other Träger
mails (`OrisoEmailBrand.valuesForTenantMail`; `TenantEmailBrandValues` in the composer). Stored
Träger names are HTML-decoded and stripped of control characters before they go into a subject.

Implementation status: not on `dev` at the time of this amendment; open as ORISO-UserService#1934.

## Consequences

- Catalogue mails become tenant-branded once decision 1 lands; on `dev` today only invite mails are.
- The per-tenant tone (`de-sie` versus `de-du`) is **not** part of this contract and has no field
  anywhere. Until one exists, German resolves to the formal variant everywhere and `de-du` is
  reachable only in Storybook.
- A Träger colour is no longer rejected for being light (amendment 2026-10-02); only an invalid or
  near-grey value falls back, and the fallback is logged.
- A notification subject names the Träger (amendment 2026-12-11). On a lock screen or a shared
  device this can show which Träger, and so which kind of help, a person is in contact with. Frank
  accepted this; the mail body stays case-neutral.
- `ADR-010` governs what a Träger may change in the app's appearance; this ADR governs what of that
  reaches a mail. Where they disagree, the narrower rule wins — a value that ADR-010 allows in the app
  may still be refused in a mail, for the two reasons above.
- Code that cites this decision cites it as **"ADR-021"** (UserService `OrisoEmailBrand`,
  `InviteFrameMailRenderer`; Frontend `src/emails/scripts/buildKeycloakTheme.mts`). In this series
  ADR-021 is the legal-text hierarchy. The correct reference is ADR-026.
