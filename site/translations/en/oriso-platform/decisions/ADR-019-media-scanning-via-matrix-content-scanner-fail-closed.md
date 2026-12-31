# ADR-019 — Media scanning via matrix-content-scanner, fail-closed, pluggable AI check

**Status:** Accepted · **Date:** 2026-07-18 · **Amended:** 2026-12-01 (E2EE addendum), 2026-12-22 (AI check per room, see the end), 2026-12-31 (AI check only with the sender's consent, same section)

> **Renumbered 2026-08-08 from ADR-014 (ORISO-Docs#73).** Two accepted ADRs both carried
> the number 014, so every cross-reference to "ADR-014" was ambiguous. The later of the two —
> this one, accepted 2026-07-18 — took the new number; `ADR-014-shared-legal-text-objects-…`
> (accepted 2026-07-16) keeps 014. Inbound references in `0 - Docs` were updated with it.

**Context docs:** `PLAN-media-upload-security-2026-07-18.md`

## Context

ORISO adds image upload to both TipTap editors and already allows attachments in
chats — including **registration-less live chats** where anonymous guests (U25
context, minors) can send files to counsellors. Files must not be openable until
checked for viruses and harmful content (nudity, abuse imagery). Requirements
from the planning session:

- A file that has not passed checks must "just sit there" — not openable, and
  enforcement must not rely on client goodwill.
- Blur-until-checked thumbnails in the UI, driven by a queryable status
  (*unchecked / safe / blocked*).
- Short-term a PoC using an AI API; long-term the option to swap in a
  self-hosted vision model must stay open.
- The whole capability must be toggleable through the ORISO settings cascade.

Matrix crypto is currently off (facade always-on), so the server side can see
media content — server-side scanning is feasible today.

## Options

**A — matrix-content-scanner (chosen).** The official Element project that
proxies media downloads: a client receives a file only after the scanner has
cleared it. The actual check is an exchangeable script — ours chains ClamAV
(virus) and a Mistral vision check (nudity/harmful). Denial is enforced at the
download path, so an unchecked or failed file is server-side inaccessible
regardless of client behaviour. Supports encrypted media via key-forwarding if
crypto is enabled later (chat rebuild epic).

**B — custom scan service.** Own microservice notified on upload, status table,
own status endpoint; every client must honour the status itself. More code, and
enforcement is weaker: anyone with the mxc URL bypasses it.

## Decision

Deploy **matrix-content-scanner** as its own service in ORISO-Helm with a custom
scan script: ClamAV first, then the AI check (Mistral API for the PoC — EU
provider, zero-retention, recorded as sub-processor in the KDG/AVV
documentation).

Two hard properties:

1. **Fail-closed.** If any check is unreachable, errors, or is unsure, the file
   stays quarantined. Nothing is ever released "in doubt".
2. **The scan script is the exchange point.** Swapping Mistral for a self-hosted
   vision model later changes only the script, nothing else in the pipeline.

Client blur state feeds from scanner verdicts: *not yet scanned* → blurred,
*clean* → clear, *failed* → blocked tile. Before the pipeline exists, guest
images are blurred with counsellor click-to-reveal — the same state model with a
human verdict.

## Consequences

- Server-enforced quarantine for free; no per-client enforcement drift.
- Scan-on-download adds latency on first open of a file; mitigated by scanning
  eagerly and caching verdicts (scanner behaviour).
- Mistral becomes a KDG/AVV-documented sub-processor until self-hosting lands.
- ~~If Matrix E2E encryption is enabled later, the scanner's encrypted-media
  support must be wired into the clients (key forwarding) — tracked in the chat
  rebuild epic, not here.~~ Superseded: E2EE is permanently on and the key
  forwarding is built. See the addendum below.

## Addendum 2026-12-01 — E2EE is permanently on: encrypted media via key forwarding

**Tracking:** ORISO-Frontend#1072 (epic ORISO-Admin#366, phase 2) · **Code:** ORISO-Frontend
`src/services/mediaContentScanner.ts` (merged via ORISO-Frontend#1075 and follow-ups, on `dev`).

### Changed context

The decision above was written while Matrix crypto was off. Matrix E2EE is now permanently on.
A plain proxy-GET scanner sees only ciphertext: it cannot scan it, and in a fail-open setup it
would clear everything while the platform reported itself protected. The download-path
enforcement chosen above therefore needs the scanner's encrypted-media protocol.

### Mechanism

1. The client fetches the scanner's public key (`GET {scanner}/public_key`, no redirects).
2. It seals the attachment's `EncryptedFile` metadata (the file's decryption keys) to that key
   with Olm public-key encryption (`PkEncryption`, Curve25519).
3. It POSTs `{"encrypted_body": …}` to `{scanner}/download_encrypted` with the user's Matrix
   access token. The scanner fetches the ciphertext, decrypts, runs the scan script (ClamAV, then
   the optional image check) and returns the file only if it is clean.
4. The client decrypts the returned bytes locally with the same keys and renders them.
5. Unencrypted legacy media takes the same scanner through `{scanner}/download/{server}/{mediaId}`,
   so no class of media keeps a route nothing inspects.

### Hard properties (pinned by unit tests in the Frontend)

- **Keys never travel unsealed.** The protocol also accepts a plain `file` body; ORISO never uses
  it. If the public key cannot be fetched, the attachment stays withheld.
- **Same origin only.** The client forwards keys and the access token only to a scanner on the
  homeserver's origin.
- **No verdict means withheld (fail-closed).** Unreachable scanner, timeout, unreadable answer,
  media repository down, or a response that does not decrypt: no image is rendered and no file
  is linked. The UI distinguishes *rejected* (`MCS_MEDIA_NOT_CLEAN`, `MCS_MIME_TYPE_FORBIDDEN`)
  from *not judged* (error); both withhold the file.
- **A scanner verdict outranks event metadata.** It is the only judgement made on the actual
  bytes, so a sender cannot annotate their own file into visibility.
- **`download_encrypted`, not `scan_encrypted`.** The delivered bytes are the ones that were
  scanned; a verdict-only call would let the client fetch different bytes afterwards.

### Trade-off accepted

The scanner briefly holds the plaintext of each attachment it scans. That is inherent to
server-side scanning of end-to-end encrypted content and is the reason the scanner runs inside
the cluster, on the homeserver's origin, with the AI check replaceable by a self-hosted model
(see Decision, property 2). The KDG/AVV documentation must describe the scanner as a component
that processes attachment plaintext.

### Still open (not covered by this addendum)

- **Runtime activation.** The client code is inert until an environment sets the scanner URL in
  the Frontend runtime configuration. As of 2026-12-01 no environment deploys the scanner; the
  Dev overlay leaves it absent. Activation needs a decision on the environment and operator
  approval (ORISO-Helm#305 for Pre-Dev).
- **Runtime acceptance** from ORISO-Frontend#1072: an encrypted clean image receives a real ClamAV
  verdict, and EICAR inside an encrypted room is blocked server-side. This can only be shown once
  a scanner runs.

## Amendment 2026-12-22 — the AI check applies per room, and people may open an unjudged picture at their own risk

**Tracking:** ORISO-Frontend#2976 · **Decided by:** the product owner, 9–10 December 2026; consent
rule (Decision 5): 30 December 2026; forwarded pictures: 31 December 2026.

### Why

People in anonymous live chats (often minors) and in self-help groups can send a nude or violent
picture, and everybody in the room sees it at once. The AI check of this ADR exists for exactly that
case, but in its original form it was all or nothing: the scanner did not know the room, so the
per-Träger, per-chat-type switches in the Admin (`featureMediaAiScan*`) had no effect. Switched on,
every picture, supervision included, would go to Mistral; switched off, no group was protected.

Two further gaps: a check that could not run (provider down, or the model unsure) blocked the
picture with no way out, even when the person needed to see it, and the client could not tell
"rejected" from "not judged", because matrix-content-scanner answers `403 MCS_MEDIA_NOT_CLEAN` for
every non-zero exit of the scan script.

### Decision

1. **Two check paths.** The existing scanner stays and runs ClamAV only. A second instance
   (`media-scanner-ai`, served under `/_media_ai/…`) runs ClamAV and then the AI check. Both are
   fail-closed in the sense of this ADR: neither releases a file it has not cleared.
2. **The recipient's client picks the path from the room's setting.** The Frontend resolves
   `featureMediaAiScan<ChatType>Enabled` through the conversation feature cascade. If the switch is
   on but no AI path is configured, a picture whose sender consented is withheld (not shown through
   the virus-only path). A picture without consent never needs the AI path and follows Decision 5.
3. **A verdict endpoint names the reason.** The AI instance's scan script records one word per
   media id (`clean`, `virus`, `unsafe`, `uncertain`, `unavailable`), and a read-only sidecar serves
   it at `/_media_ai/verdict/<server>/<mediaId>`. The model now answers `SAFE`, `UNSAFE` or `UNSURE`;
   `UNSURE` is exit code 3 (cached, blocks).
4. **Own-risk download — the deliberate exception to property 1.** When the verdict is `uncertain`
   or `unavailable`, or the AI path does not answer, anyone in the room may, after an explicit
   confirmation, download the picture through the virus-only path. The picture is never shown
   inline. `unsafe` and `virus` never offer this: nobody, counsellors included, can open them.
5. **Only with the sender's consent.** A picture goes to the AI provider only if its sender had
   consented when sending it and has not revoked since.
   - **Asking.** Before the first picture in a room with the check on, the sender confirms a notice.
     Without that, the app sends no picture. The UserService stores the consent per person and room;
     it can be revoked in the session's "Einwilligungen" menu item. With the switch off there is no
     notice and nothing goes to Mistral.
   - **Applying.** Before it fetches a picture, the recipient's client asks the UserService whether
     this picture is covered. The service reads the sender and time of the message from the homeserver.
     The sender needs an active consent for the room that is no later than the message. Pictures sent
     before the consent, for example while the switch was off, are not covered. Consenting again starts
     a new time, so pictures from before a revocation stay uncovered.
   - **Forwarded pictures.** The person who forwards must be covered, and so must the person who first
     sent the picture: for the room and time of the original message, and not revoked since. A copy
     names its original message, and forwarding a copy keeps that name. The UserService also compares
     the sender with the person who uploaded the file. A copy that hides its origin is therefore
     noticed. If the origin cannot be established, the picture is not covered. This includes copies
     made before this rule and originals the homeserver no longer has.
   - **Without consent.** The picture takes the virus-only path. If that clears it, it is shown and
     marked "Nicht KI-geprüft" ("Not AI-checked"). The manual reveal in live chats stays.
   - **Fail closed towards the provider.** While the answer is pending, nothing is fetched. A missing,
     late or unreadable answer counts as "no consent". If the room's switch cannot be read, the
     picture is withheld.
6. **Off by default.** The chart deploys no AI path unless an operator enables it, confirms the signed
   sub-processor agreement and supplies the API key. The Admin switches, one per
   chat type, default to off on every level: platform, Träger and Beratungsstelle. TenantService
   delivers them as off until an admin turns one on. An "on" that was only stored because the former
   default was on does not count as a decision. If an admin turns the check on and no AI path is
   configured, pictures that need the check are withheld. One exception is accepted (product decision,
   31 Dec 2026): if only the Beratungsstelle turned the check on, no AI path is configured, and its
   settings are still loading or could not be loaded, the picture is shown after the virus check.
   Nothing goes to the AI provider. Withholding there would also hold back pictures on installations
   without the AI check whenever that request is slow or fails.

### Example

The self-help group "Trauer" has the switch on; supervision has it off. A member posts a nude
picture and had consented: the other members' clients fetch it through the AI path, the model
answers `UNSAFE`, and everyone sees a grey tile that cannot be opened. The group still sees that something was sent,
which often signals a crisis. A blurry photo of a letter gets `UNSURE`: the tile says the check
was unsure and offers "Auf eigenes Risiko herunterladen". In supervision the same pictures only
pass the virus scan, with no delay and no data going to Mistral.

A member consents on Monday, sends a picture, and revokes on Tuesday. Whoever opens the group on
Wednesday gets that picture through the virus-only path, marked "Nicht KI-geprüft". If somebody's
client already had it checked on Monday, Mistral has received it; revoking does not call it back.

Anna consents in the group "Trauer" and sends a picture. Ben, who consented in the team group, forwards
it there: both are covered, so it goes to the AI check. If Anna had not consented, or revokes later, the
copy in the team group takes the virus-only path and is marked "Nicht KI-geprüft", whatever Ben chose.

Without this amendment, the only options were the AI check for every room (supervision pictures to
Mistral, Admin switches without effect) or for none (no protection for the groups that need it).

### Consequences

- Enforcement of *which* path is used moves to the recipient's client. A modified client could
  request the virus-only path in a room with the switch on. This is accepted: the AI check protects
  people from seeing harmful pictures by accident; it is not an access control. Virus scanning and
  the blocked direct media route stay server-enforced for every client.
- The verdict endpoint reveals the verdict for a media id to anyone who knows the id. Media ids are
  random and already grant the file itself to members; the verdict is less than that.
- With unmodified clients, Mistral sees only pictures from rooms whose switch is on and that are covered
  by the consent of their sender and, if forwarded, of their first sender. It gets the pixels only, without EXIF data such as the GPS position.
- **A picture without consent is not covered by the protection.** A nude picture from a sender who
  revoked is shown after the virus scan alone. This is the second deliberate exception to property 1:
  the sender's consent outranks the AI check.
- Code: ORISO-Helm (second scanner instance, verdict sidecar), ORISO-UserService (consent API),
  ORISO-Frontend (path choice, states, consent dialog). Activation on any environment still needs
  the signed sub-processor agreement (ORISO-Admin#734) and an explicit operator decision.

### Known limits of the consent rule

- **The recipient's client applies the rule, not the server.** The AI scanner does not check consent.
  A modified client in the room could send a picture to the AI path although its sender did not agree.
- **What a modified client can do when forwarding.** Leaving out the origin, or naming another
  person's message, does not work: sender, uploader and origin no longer match. Two ways remain. It can
  name a different message of the same first sender from a room where that person consented, because the
  homeserver cannot see which file an encrypted message carries. And it can upload the opened picture
  again, which makes it a new picture of the person who forwards it.
- **Every picture is asked about anew.** A "no" for the room may be shared for up to 5 seconds, a
  "yes" is never reused for a fetch. A revocation therefore counts for every check that starts after it.
  A check that is already running is not stopped.
- **Room members can see who has consented.** The UserService gives current members the Matrix id and
  consent time of everyone with an active consent in that room. Non-members get nothing.
- **Provider retention is 30 days unless zero retention is approved.** Mistral keeps inputs and outputs
  for 30 rolling days to monitor abuse. Zero data retention must be requested and approved for the
  account. The "zero-retention" in the original Decision is therefore a condition to fulfil, not a
  given; the chart can neither switch it on nor prove it.
- **Model.** The default is `ministral-14b-2512`. Mistral retired its predecessor `pixtral-12b-2409`.
  If a model is retired, every check that needs it answers `unavailable`.

