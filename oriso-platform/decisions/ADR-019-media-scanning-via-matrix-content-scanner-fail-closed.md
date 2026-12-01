# ADR-019 — Media scanning via matrix-content-scanner, fail-closed, pluggable AI check

**Status:** Accepted · **Date:** 2026-07-18 · **Amended:** 2026-12-01 (E2EE addendum, see the end)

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

