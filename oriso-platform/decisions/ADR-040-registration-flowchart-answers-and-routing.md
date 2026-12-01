# ADR-040: The registration as one flowchart, answers on the profile, routing by answers

- **Status:** Proposed for product and engineering review, 30 November 2026.
- **Date:** 2026-11-30
- **Decision owners:** Björn Ludwig and Christine Bussian (technical product owners).
- **Amends:** [ADR-036](ADR-036-configurable-conversation-modules-and-one-question-model.md) for the check-in of Mailberatung (`AGENCY_COUNSELLING`):
    - decisions 15, 16 and 17 (one questionnaire per topic, link questionnaires with three visibilities): replaced by one registration with branches (decisions 1, 10);
    - decision 18 (follow-up enquiries): see decision 14;
    - decisions 9, 11 and 22 (answers held until registration, stored per question in the answers table): the registration keeps a frozen record per session that still carries question id and version (decision 13);
    - decision 23 (travel wording): plain words (decision 1);
    - decisions 24, 30 and 36 (the postcode and centre pair, the order rule): three blocks (decision 16), with the centre still fixed before consent (decision 15);
    - decisions 25, 26 and 27 (exactly one journey per topic, many journeys, the Journeys tiles): one registration in its own tab (decisions 1 to 3);
    - decisions 29 and 37 (layers): not used for the check-in (decision 9);
    - decision 41 (one question per screen): pages with several blocks (decision 4).
    - It also answers ADR-036 open question 3 (decision 13) and drops the "link only" topic switch (decision 7). Everything else in ADR-036 stays, including the on-board and arrival phases and decisions 38 to 40.
- **Related:** [ADR-014](ADR-014-shared-legal-text-objects-multi-topic-agencies-topic-before-consent.md) decision 5 (topic and centre before consent), [ADR-029](ADR-029-direct-links-knock-first-admission-and-temporary-accounts.md) (direct links, temporary accounts), [ADR-035](ADR-035-read-only-statistics-reader-role.md) (statistics reader).
- **Issues:** [ORISO-Admin#1702](https://github.com/OpenResilienceInitiative/ORISO-Admin/issues/1702), epic [ORISO-Admin#1565](https://github.com/OpenResilienceInitiative/ORISO-Admin/issues/1565), [ORISO-Frontend#2333](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2333), [ORISO-UserService#1789](https://github.com/OpenResilienceInitiative/ORISO-UserService/issues/1789), [ORISO-Frontend#2526](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2526), [ORISO-Frontend#2527](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2527).
- **Pull requests:** [ORISO-Admin#1705](https://github.com/OpenResilienceInitiative/ORISO-Admin/pull/1705), [ORISO-Frontend#2655](https://github.com/OpenResilienceInitiative/ORISO-Frontend/pull/2655), [ORISO-UserService#1821](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/1821) (drafts until this ADR is accepted).

## Context

ADR-036 part E describes journeys with three phases (check-in, on board, arrival), routes, destinations, layers for Träger and Beratungsstelle, triggers, ratings, translation states and keywords. The storage in UserService and the Admin editor exist. Nothing of it runs for advice seekers yet:

- The registration in the Frontend does not follow the check-in (ORISO-Frontend#2333).
- Answers are not stored and never reach a counsellor (ORISO-UserService#1789).
- Answers cannot influence which Beratungsstelle is matched (ADR-036 decision 30).

So the editor configures questions whose answers are thrown away. Walking through the editor with a platform admin (ORISO 2.0.18) showed more problems:

- The travel metaphor (Reisen, Check-in, An Bord, Ankunft, Ziele) has to be translated back into plain words on every screen; admins think in "registration", "during" and "after the counselling".
- The editor sits inside a tile of Funktionszugriff, which is about permissions, not content.
- Most topics share one registration, but the editor shows them one by one, and "one question per screen" (ADR-036 decision 41) makes even a short registration a long wizard.
- An addiction counselling registration typically asks age, gender, the reason for the enquiry and every problem that applies before it asks for the main problem. A check-in that always starts with the topic cannot express that, and there is no way to ask relatives something else than people affected themselves.

## Decision

### Naming, place and switching it on

1. **Plain words, one registration.** The Admin shows **the registration**: one flowchart of pages and the conditions between them, for every topic. What used to need a journey of its own per topic is a branch on the topic. Links are entry points into the same flowchart with a preselected topic or Beratungsstelle. On board and arrival are "during" and "after the counselling" and stay hidden until something consumes them. The storage model (journeys) and its API are unchanged: the registration is the first Mailberatung journey.
2. **Own place.** The registration gets its own settings tab **Registrierung**, next to Themen and Begrüßung. The journeys block leaves the Funktionszugriff tiles.
3. **A switch turns it on, and the move is explicit.** The Frontend runs a stored registration only when the installation turns it on with a Helm value, as the Admin's `JOURNEYS_ENABLED` already does for the editor. With the switch off, advice seekers register exactly as today, whatever is stored. The first save in the Registrierung tab moves every topic and link to the registration. Other Mailberatung journeys keep their stored steps but no longer route anything; the Admin names them before that save, so an admin rebuilds what is still needed as branches.

### Pages

4. **The registration is a list of pages; a page holds blocks.** Blocks are platform steps and own questions. The admin decides how many pages there are, their headings, and which blocks sit on which page. This **replaces ADR-036 decision 41** for the check-in: a page shows all its blocks at once and fits a phone 390 px wide without horizontal scrolling. Username, password, consent and e-mail always form the last page.
5. **Pages are stored beside the steps.** A journey gets an optional `pages` list: `[{ id, title, stepIds, when? }]`. The order of `phases.departure` follows the pages. A journey without `pages` shows every check-in step as a page of its own, so stored journeys stay valid.
6. **Platform blocks fill the session's own fields.** Besides topic choice, the Beratungsstelle blocks (decision 16) and the account, the registration can hold:
    - **Sprache**: the language of the counselling, see decision 18.
    - **Alter in Jahren**: a number, stored as the session's age.
    - **Geschlecht**: female, male, diverse or not stated, worded in every platform language and stored as the session's gender.
    - **Weitere Themen**: the person ticks every topic that fits; they are stored as the session's topics.

    The federal state (ADR-036 decision 15) is not a block in this cut; consulting types that require it keep their own step.
7. **Every offered topic runs the registration.** Switched-off topics are not offered. A link names its topics and, optionally, its Beratungsstelle; the pages they answer are skipped. A topic is "link only" when the registration does not offer it, so the separate switch goes.
8. **The topic may come later.** The topic choice can sit on any page; before it, the registration can ask age, gender, the reason and the problems. When Weitere Themen comes before the topic choice, the topic choice offers only the ticked topics. The server refuses a journey that asks the topic later while another journey still routes topics, so stored data cannot split the registration again.
9. **Platform level first, nothing layered.** Only the platform admin edits the registration and its links in this cut; Träger and Beratungsstelle admins (ADR-036 decision 14) create links once the registration has a tenant scope. Layers of Träger and Beratungsstelle (ADR-036 decisions 29 and 37) are not used for the check-in. The registration is per installation: two Träger on one installation share it. A later tenant scope uses the scope column journeys already have (ADR-036 decision 22), so it needs no migration.

### Branches

10. **A page can be conditional.** `when` holds rules and whether **all** or **any** of them must hold. A rule reads something asked on an **earlier page**: the main topic, the ticked topics, or the chosen options of a single or multiple choice question. Pages with topic choice, a Beratungsstelle block or the account are always shown, so a registration can never end without them.
11. **The registration follows the answers live.** A page whose condition fails is skipped; the stepper, "Weiter" and "Zurück" only know the shown pages, and what the current page holds already counts. Answers of hidden pages are dropped by the Frontend and ignored again by the server.
12. **Edited on a canvas.** Each page is a box showing what it asks; arrows show the way through. A conditional page sits to the side with its condition, branching off and rejoining the main line after it. The layout follows the page order, so the registration stays a wizard the person can walk back through; boxes are not placed freely. A preview runs the real registration and follows the branches. The canvas can show the registration as one link sees it.

### Answers

13. **One frozen record per session** (answers ADR-036 open question 3). When the registration creates a session, UserService stores one record for it (`registration_answers`): the registration's name and, per answer, the question id and version, the question as it was in all languages, and the chosen answer in all languages. Own questions, age, gender and the ticked topics are kept; hidden pages are not. Later edits to a question never change a stored record. This is the one answer store for moment 1; it keeps the ids so answers can be counted later. Today's `session_data` (age, state) and the session's postcode stay where they are.
14. **Who reads it, and how long it lives.** Answers are special-category data (ADR-036 decision 11).
    - Only the counsellor of the session reads them, a counsellor with co-access to the case, or, while the session is unassigned, the counsellors of its Beratungsstelle. Supervisors, the statistics and the statistics reader (ADR-035) do not. No new role, no new permission.
    - The record belongs to the session: it moves with the session to another Beratungsstelle and is deleted with the session, so also with the account and with a temporary account (ADR-029).
    - A follow-up enquiry does not walk the registration, so it has no record of its own; ADR-036 decision 18 applies once a follow-up enquiry asks questions.
    - Operators cover the record in their DSFA; the platform's transparency text names it.

### Finding the Beratungsstelle and the postcode

15. **Topic and centre before consent** (keeps ADR-014 decision 5). A registration that anyone can reach without a preselected Beratungsstelle holds a block that finds one; the Admin cannot save it otherwise, and the server refuses it. A centre's own link fixes the centre itself.
16. **Three blocks instead of the postcode and centre pair** (ORISO-Frontend#2526):
    - **Beratungsstelle finden**: the person enters the postcode and chooses one of the matching centres, in one block. A stored registration with the old pair turns into this block.
    - **Postleitzahl (Statistik)**: asks only the person's postcode; it finds and filters nothing. Where "Beratungsstelle finden" asks the postcode already, it is left out.
    - **Beratungsstellen-Liste**: the topic's centres, either all of them or only those without a postcode (nationwide, online); with exactly one centre it can choose it at once. UserService needs a postcode with every registration, so without a postcode block the chosen centre's postcode is sent and marked as the centre's (`postcodeFromCentre`), and statistics leave it out; when the centre has none, the person is asked.

    Saving says when both centre blocks are present, since the person would choose twice.
17. **A centre's own link asks the person's postcode.** On a link with a preselected centre, including old `?aid=` links, the centre blocks are left out and "Postleitzahl (Statistik)" is asked. If the registration has no such block, a standard page asks "Wo wohnen Sie?". The enquiry always stays with the link's centre. The postcode stays required, because UserService requires one and statistics count by it. It is stored with the session as today and shown in the case info for every consulting type; `00000` stays reserved for the anonymous Live Chat guest.

### Routing

18. **Language narrows by data that exists.** The centre search always matches the topic, near the postcode, as today. Language comes on top only when the registration holds the Sprache block and the person picks a language rather than "no preference".
    - The languages of a Beratungsstelle are the languages of its counsellors (`consultant_language`). Nobody maintains a second list.
    - Of the centres the topic search returns, only those with a counsellor speaking the chosen language are offered. If none does, all of them are offered with a note, so the person is never left without a centre.
    - Like routing rules (decision 19), the Frontend applies it; the server does not check the language of the chosen centre.
19. **Routing rules by answers.** The registration can hold `agencyRules: [{ id, when, agencyIds }]`: while a rule's condition holds, only its Beratungsstellen are offered. The condition uses the same rules as branches and may only read what is asked before the Beratungsstelle is chosen.
    - Order: a link's preselected centre wins, then the routing rules narrow, then the language. Several holding rules narrow together. If they leave no Beratungsstelle near the postcode, all nearby ones are offered.
    - A rule naming a Beratungsstelle that no longer exists or is offline offers nothing for it; the Admin shows such names as missing.
    - The Frontend applies the rules. The server does not refuse a Beratungsstelle outside them, because the fallback depends on what is nearby; a person who bypasses the Frontend reaches a real Beratungsstelle of the topic, which is accepted.
    - The rule names Beratungsstellen directly; **Merkmale** on Beratungsstellen (for example "Angebot: Glücksspiel") remain the better model once lists grow, and are a separate decision.

## Consequences

- The Admin gets the Registrierung tab with the canvas; the journeys editor in Funktionszugriff goes away.
- The Frontend renders the registration page by page (ORISO-Frontend#2333). `JourneyQuestionPager` (ORISO-Frontend#2417) can stay for the in-chat surveys.
- UserService gains the `registration_answers` table, an endpoint for the counsellor view, a public journey endpoint without topic, and checks for pages, branches, routing rules and the centre before consent. The journey storage needs no migration: `pages`, `when` and `agencyRules` are extra fields of the stored JSON.
- The ADR-036 parts that nothing consumes (layers for the check-in, triggers, ratings, translation states, keywords, block profiles) stay in the code but are not shown in the registration editor.
- Installations that replaced the registration in their own frontend for questions like these can configure it instead.
- The DSFA transparency text gains the registration answers.

## Rejected

- **A journey per topic, as today.** Most topics share one registration; the admin edited the same pages many times, and nothing showed how topics differ. Branches on the topic say the same with one flowchart.
- **A free canvas with boxes placed anywhere.** It invites loops and jumps a person cannot walk back through. The layout follows the page order instead.
- **Routing enforced by the server.** The fallback to all nearby centres depends on the postcode search, which runs in the Frontend; the server would have to repeat it. Deferred until rules matter for more than steering.
- **Merkmale on Beratungsstellen now.** The better model for long lists, but it needs its own data and editor; naming centres covers the cases known today.
- **Answers keyed only by question id and version, without text.** A counsellor must read what was asked even after the question changed or was deleted; the frozen text does that and the ids stay for counting.

## Open questions

1. **How a routing rule picks its Beratungsstellen.** Decision 19 lets the admin name them one by one. Once many centres offer the same thing, tags on Beratungsstellen for what they offer ("Merkmale", for example "Angebot: Glücksspiel") would let a rule say "only centres with this tag" instead. Is naming centres enough for this cut, and are tags wanted later?
2. **No counsellor nearby speaks the chosen language.** Decision 18 then offers all nearby centres with a note. Should the registration instead offer a centre elsewhere, or nationwide, that does speak it?
3. **One registration per installation or per Träger.** Decision 9 gives every Träger on a shared installation the same registration, edited by the platform admin. Is that acceptable until a tenant scope exists, or must each Träger get its own before this goes live?

## How we check it

- Unit tests in Admin, Frontend and UserService cover the page model, the order rules, topic later, conditions (all and any, earlier pages only, pages that must show), routing rules, hidden answers, the frozen record and the refusal of a registration that finds no centre.
- With the switch off, an installation registers exactly as today, also with a registration stored.
- The first save moves topics and links to the registration and names the journeys that stop routing.
- End to end: an addiction counselling registration asks age, gender, reason, problems and the main problem on page 1; the main problem offers only the ticked problems; the counsellor of the matched Beratungsstelle sees all answers in the profile.
- A counsellor of another Beratungsstelle is refused the answers; deleting the account deletes the record.
- In every entry path (registration, link with and without centre, old `?aid=` link) topic and centre are known before the consent page.
- Branch: a page "Für Angehörige" with the condition "reason is Angehörige/r or Elternteil" appears and disappears live with the answer, "Weiter" skips it otherwise, and its answer is not stored when it was hidden.
- Routing: a rule "if Glücksspiele is ticked, only Beratungsstelle X" offers only X near the postcode, and all nearby ones when X is not nearby. Choosing Turkish matches a Beratungsstelle with a Turkish-speaking counsellor; a language nobody covers matches without language and shows the note.
