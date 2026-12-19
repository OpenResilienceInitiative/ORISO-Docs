# ADR-030: Activity Timeline — bulk read state, data-driven family filters, working detail preview

- **Status:** Accepted by Frank (product): addendum decisions D1–D7 on 2026-12-04, decisions 1–3 confirmed on 2026-12-19. History: draft from ORISO-Frontend #1200 (analysis job), 2026-09-05; numbered ADR-030 and decision 2 updated to the product decision of 2026-10-21 (ORISO-Frontend #1824) on 2026-10-28; the call-joining sentence of decision 2 superseded by D4 on 2026-12-04.
- **Numbering:** first drafted as "ADR-019" (ORISO-Docs PR #108); ADR-019 is the media-scanning decision, so this record is ADR-030.
- **Date:** 2026-09-05 (updated 2026-10-28; D1–D7 accepted 2026-12-04; decisions 1–3 confirmed 2026-12-19)
- **Deciders:** Frank (product) + AI (engineering)
- **Related:** `ORISO-Frontend/CONTEXT.md` (Activity Timeline glossary), `oriso-platform/dsfa-analysis/dsfa-deepdive-notification-center.md` (DSFA deep-dive 3, 2026-08-14: `event_notification` schema, `PATCH read-all`, preview mode fixed to NONE, `read_date` as activity profile), ADR-012 (Future Timeline / Activity Timeline sequencing), ADR-018 (one Activity Timeline entry per Erstantwort; exception to the system-notification filter), ADR-004/ADR-005 (Matrix + Megolm), the referenced-but-unpublished ADR-AT-01 "Storage & E2EE Boundary" (OrisoPlan WP-06), ORISO-Frontend issues #1200, #847, #845, #929, #1824 (implementation PR ORISO-Frontend#1851)
- **Trigger:** The MVP showstopper report (2026-08, "Timeline view") asked three functionality questions — what the double-check button does, what status the chat embedded in the detail pane represents, and where the extended filter-button bar is — and required answers "according to the ADRs". No ADR covered them: ADR-AT-01/02/03 are cited by `CONTEXT.md` and ADR-012 but exist only in OrisoPlan, not in this repository. This ADR records the decisions the code already embodies so the questions have a citable home.

---

## Context

The Activity Timeline (aliases: Zeitstrahl, Aktivität, Notifications Center, Activity Feed) is the one central surface listing every **activity event** of the signed-in user, with a detail pane (`ORISO-Frontend/CONTEXT.md`). Events are rows in UserService `event_notification`, which is **append-only** with a single mutation, `markAsRead`; the server stores no display text and never the plaintext of a chat message (ADR-AT-01 boundary, restated in `CONTEXT.md` "Source of truth for previews"). Chat content lives in Matrix and is E2EE (ADR-004).

Verified on `OpenResilienceInitiative/ORISO-Frontend@dev` (2026-09-05):

1. The double-check button in the filter row (`notifications.center.markAllRead`, "Mark all as read") calls `PATCH /service/users/event-notifications/read-all` and then sets `readAt` on every loaded item and the unread counter to zero (`NotificationsProvider.markAllNotificationsAsRead`). It never sends Matrix read receipts.
2. The detail pane has two modes. **Details** shows the selected event's icon, client-rendered title/text, its timestamp (waiting-room events phrase it as "waiting since", #845) and, for handover consent requests, the approve/deny actions. **Conversation preview** (`ConversationPreview`, #847) renders the last 50 messages of the linked Matrix room from the app's own, already-decrypting Matrix client. It registers no active view and sends no read receipts, so viewing it changes no state anywhere. It replaced an iframe that booted a second SPA and suppressed the very `message.new` events the timeline exists to show.
3. The filter row renders one chip per **event family present in the loaded feed** (`getFamiliesInFeed`, canonical order requests → messages → drafts → handover → calls → system → appointments), an **Unread** toggle that composes with chip and search, and the bulk-read button. A dedicated "Alle" chip was removed on design feedback 2026-07-12: no selection means everything. With a sparse feed only "Requests" appears — which is exactly what the report shows and misread as a missing "extended" bar.

## Decision

1. **Bulk read is an activity-event operation only.** "Mark all as read" sets `read_date` on all of the user's `event_notification` rows via UserService `PATCH /users/event-notifications/read-all` (self-scoped; DSFA deep-dive §1.4). It MUST NOT touch Matrix read receipts, chat unread badges or session state; those belong to the Matrix room timeline, which is a different thing (`CONTEXT.md` "Timeline collision"). The affordance stays visible and is enabled only while the **server-side unread total** (`unreadCount` returned with the feed, mirrored live by the client) is greater than zero; otherwise it is disabled rather than a silent no-op. It MUST NOT be derived from the loaded page alone, because the feed is paginated and older pages may still hold unread events (#1200, review finding). Label stays "Mark all as read"; if the overload of "notification" causes confusion, the fix is copy ("Mark all activity as read"), decided by product, not a behaviour change.
2. **The detail pane's embedded chat is a working preview that never claims the room.** *(Updated 2026-10-28 to the product decision of 2026-10-21, ORISO-Frontend #1824. The 2026-09-05 draft made the preview read-only; that part is superseded.)* The preview is hydrated client-side from the user's own Matrix sync (ADR-AT-01) and can load older messages on demand (#929, ORISO-Frontend PR #1819). From it a person may reply, react, edit and delete their own messages and answer in threads, limited per room type to what the conversation itself allows (per-room table in #1824; enquiries not yet accepted and case-handover co-access stay read-only). The invariant that makes this safe is unchanged: **the preview never registers an active view and never changes the global active item**, so the server keeps creating Timeline entries for that room while it is previewed (rooms that produce no Timeline entries at all, such as the supervision side room until #1824 slice S6 proves otherwise, are unaffected). Reading is explicit: opening the preview marks nothing; the conversation counts as read on the first write, reaction or edit from the preview, or via "Mark conversation as read" (#1824 D2). New Timeline cards for a room whose preview is visible are marked as seen as activity only, without a Matrix read receipt (#1824 D1). Anything that would leave the Timeline — re-opening an archived conversation, consent and notification setup — stays in the conversation and is reached through the event's **action target**. *(Joining a call: superseded on 2026-12-04 by addendum D4 — the person joins from the chat's own call message in the preview, which opens the global call popup.)*

3. **Family chips are data-driven and there is no "Alle" chip.** The complete filter set is the seven event families of the descriptor registry plus the orthogonal Unread toggle and the client-side search. Chips render only for families present in the loaded feed; the empty selection is "everything". Adding a family means adding event types to the descriptor registry, not editing the toolbar. ADR-018's requirement — an exception for the Erstantwort in the filter that drops system notifications from the feed — is unaffected by this ADR.

## Consequences

- The three report questions have a citable answer; `ORISO-Frontend/CONTEXT.md` (Event family paragraph) is aligned with this ADR.
- Reviewers can test: press the button with unread activity → all cards lose their unread state, chat badges do not change; open a notification and toggle the preview without writing → no read receipt appears in the room and the conversation stays unread; reply from the preview → the reply appears in the chat and the conversation counts as read; load a feed with only request events → a single "Requests" chip plus Unread.
- The DSFA deep-dive recommends reducing `read_date` to a read flag plus a retention job (§3c); this ADR does not depend on either — bulk read stays a single self-scoped write whatever the column shape.
- Open (deliberately not decided here): whether ADR-AT-01/02/03 are published into this repository; whether the timeline's Drafts family replaces `DraftsCenter` (`CONTEXT.md`); a server-side cross-device read-state sync beyond `read-all`.

## Alternatives considered

- **Always render all seven chips.** Rejected: five permanently inert chips on a typical feed, and "appointments" has no event types yet.
- **Keep the preview read-only.** Chosen in the 2026-09-05 draft, reversed by product on 2026-10-21 (#1824): counsellors and advice seekers should be able to work from the Timeline. What the draft wanted to protect — no active view, no suppression of the Timeline's own events (#847), the active-item invariant — is kept as the rule in decision 2.
- **Let "Mark all as read" also clear chat unread badges.** Rejected: crosses the Matrix boundary; read receipts are per-room facts owned by the room timeline.

---

## Addendum 2026-12-09 — event inventory, one card per call, detail pane, new events, render stability

- **Status:** Accepted by Frank (product) on 2026-12-04 (decisions D1–D7, grilling session); recorded 2026-12-09. Decisions 1–3 above stay in force (confirmed by Frank on 2026-12-19); only the call-joining sentence of decision 2 is replaced by D4.
- **Evidence:** audit on `ORISO-Frontend@dev` 075cfbb94 and `ORISO-UserService@dev` d4bb35fdc, measured on the shared Dev environment as a counsellor (desktop 1440 and phone 390). Inventory: 49 event types in the descriptor registry (`src/components/notificationsCenter/eventDescriptors/registry.ts`), produced by UserService `EventNotificationService` and the call services (`MatrixCallLifecycleService`, `MatrixCallObservationService`).

### Findings that triggered this addendum

1. **Stale live cards.** A call writes separate rows (`call.invited`, `call.started`, then `call.ended` for attendees or `call.missed` for invitees). The client never folds them, so `call.started` keeps showing "Call ongoing · Join" after the call ended. On Dev all four `call.started` cards belonged to calls that already had an ended or missed row.
2. **Flicker.** With nothing clicked, the 15 s poll re-renders the detail pane (6 commits and 6 node removals in 40 s). One click on a card swaps the detail pane 3–5 times between conversation preview and text detail within 450–1216 ms (82 React commits for one "Call ended" click). Causes in code:
   - `mergeNotificationFeed` replaces every row object on each poll, with no equality check;
   - the provider context value is a new object on every render, so every consumer re-renders;
   - there is no memoisation of rows or descriptors;
   - the preview gate shows the pane before its lookups settle, then swaps;
   - the session lookup resets to null on a room change and remounts timeline and composer;
   - marking read triggers an extra page-0 refetch;
   - a session-key change resets the feed to empty.
3. **Gaps.**
   - 1:1 appointment descriptors exist with no writer.
   - Five legacy `handover.*` descriptors have no writer; they were superseded by `case.handover.*`.
   - Four operational e-mails have no feed event: enquiry assigned, direct enquiry, feedback, team change.
   - Nine event types borrow a generic or another type's glyph.

### Decisions

- **D1 — One card per call.** The Timeline folds `call.invited`, `call.started`, `call.ended` and `call.missed` that share a `callId` into one card showing the latest state. "Beitreten" (join) appears only while the call is live. Afterwards the card shows "Verpasst · Zurückrufen" (missed · call back) or "Beendet · Dauer" (ended · duration). The rows in `event_notification` stay append-only; folding is a read-side projection.
- **D2 — Scope of the live rule.** D1 applies to audio and video calls only for now. Group appointments (`group_chat.*`), knocking and the waiting room keep their current cards.
- **D3 — 1:1 appointments enter the Timeline.** Six events get a UserService writer:
  - "starts now", with "Beitreten";
  - booked;
  - moved;
  - cancelled;
  - a reminder ahead of time;
  - the daily overview (`appointment.briefing`).
  Payloads stay text-free (ADR-AT-01); data protection follows ADR-042.
- **D4 — The detail pane always shows the chat.** For call events the conversation preview is shown as for any other conversation event. Joining happens through the chat's own call message, which carries "Beitreten" and opens the global call popup (`GroupCallWidget`). Only when there is no visible chat room does the pane show a dedicated full-pane "Beitreten" card. The Timeline never embeds a call iframe.
- **D5 — Four new operational events for counsellors:** enquiry assigned, direct enquiry, feedback, team change. Each needs a UserService writer and a Frontend descriptor (family, icon, i18n, action target).
- **D6 — Remove the legacy handover types.** The descriptors `handover.requested`, `handover.partial`, `handover.all_confirmed`, `handover.auto_confirmed` and `handover.denied` and their i18n are deleted. Old rows, if any, render through the generic fallback card.
- **D7 — Own icons.** Every event that borrows a glyph or uses the generic one gets its own icon from the icon catalogue, with a Storybook story. That covers the nine event types found in the audit:
  - knocking (`call.knock.requested`);
  - group chat reminder / opened / cancelled (`group_chat.reminder`, `group_chat.opened`, `group_chat.cancelled`);
  - first response (`first_response.received`, ADR-018);
  - chat ended (`conversation.finished`);
  - topic duplicate (`topic_duplicate.started`);
  - maintenance (`service.notice.planned`);
  - deleted chat (`session.asker_deleted`).

  It also covers every D3 appointment event that has no glyph of its own (at audit time: booked, moved, starts now).
- **R — Render stability (engineering rule).** A poll that returns unchanged data MUST NOT change object identity or re-render rows or the detail pane. The provider value is memoised. Rows are memoised by id and update time. The detail pane decides between preview and text detail once its inputs have settled, and never flips back and forth for the same selection.

### Consequences

- Reviewers can test:
  - after a call ends, its card shows ended or missed and no "Beitreten";
  - clicking any card shows one stable pane;
  - leaving the Timeline idle for a minute changes nothing on screen.
- Backend work is needed for D3 and D5, and for an end-of-call signal if `callId` folding alone is not enough. Frontend work covers D1, D2, D4, D6, D7 and R.
- Tracking: one ORISO-Frontend issue with a checkpoint per work package.
