# ADR-040: Check-in answers, conditional steps and matching by the Beratungsstelle's criteria

- **Status:** Proposed for product and engineering review, 2 December 2026; updated 3 December 2026 with the matching by postcode and the validation contract (decisions 15 and 16); updated 4 to 9 December 2026: the topic step stays first (decision 1), screens, question conditions and the account page (decisions 17 to 19), the screen after registration with uploaded pictures (decision 20) and several topics before the main one (decision 21).
- **Date:** 2026-12-02
- **Decision owners:** Björn Ludwig and Christine Bussian (technical product owners).
- **Amends:** [ADR-036](ADR-036-configurable-conversation-modules-and-one-question-model.md) part E for the check-in of Mailberatung (`AGENCY_COUNSELLING`):
    - decision 24: check-in steps may carry a condition (decisions 2 and 3);
    - decisions 11 and 22: what happens to an answer is set per question (decisions 5 to 8);
    - decision 30 and the three postcode blocks of ORISO-Frontend#2526: "Beratungsstelle wählen" no longer depends on the postcode, and the centres decide by their own criteria (decisions 9 to 13).
    - It answers ADR-036 open question 3 (decision 6).
    - Everything else in ADR-036 stays: the phases, many journeys per conversation type, the Journeys tiles and dialogs in Funktionszugriff, layers, triggers, one question per screen (decision 41) and the first reply from the on-board phase (decision 42).
- **Related:** [ADR-014](ADR-014-shared-legal-text-objects-multi-topic-agencies-topic-before-consent.md) decision 5 (topic and centre before consent), [ADR-029](ADR-029-direct-links-knock-first-admission-and-temporary-accounts.md) (temporary accounts), [ADR-035](ADR-035-read-only-statistics-reader-role.md) (statistics reader).
- **Issues:** epic [ORISO-Admin#1565](https://github.com/OpenResilienceInitiative/ORISO-Admin/issues/1565), [ORISO-Frontend#2333](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2333), [ORISO-UserService#1789](https://github.com/OpenResilienceInitiative/ORISO-UserService/issues/1789), [ORISO-Frontend#2526](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2526), [ORISO-Admin#1682](https://github.com/OpenResilienceInitiative/ORISO-Admin/issues/1682), [ORISO-Admin#1702](https://github.com/OpenResilienceInitiative/ORISO-Admin/issues/1702) (opened for the first draft).
- **Pull requests:** [ORISO-UserService#1821](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/1821), [ORISO-Admin#1705](https://github.com/OpenResilienceInitiative/ORISO-Admin/pull/1705), [ORISO-Frontend#2655](https://github.com/OpenResilienceInitiative/ORISO-Frontend/pull/2655), [ORISO-AgencyService#403](https://github.com/OpenResilienceInitiative/ORISO-AgencyService/pull/403). They are merged once this ADR is accepted.

## Context

ADR-036 part E lets the platform admin build the check-in of a journey: core steps, add-ons and own questions, one question per screen. Three open issues already ask for the parts that make it useful:

- the registration follows the check-in (ORISO-Frontend#2333);
- the answers reach the counsellor (ORISO-UserService#1789);
- the postcode and the choice of the Beratungsstelle are separate (ORISO-Frontend#2526).

Building a real check-in for an addiction counselling installation shows four more gaps:

- **The order is fixed.** Such a check-in asks age, gender, the reason for the enquiry and every problem that applies, and only then the main problem. Today "Thema wählen" must come first, because the topic picks the journey.
- **There are no branches.** Relatives should be asked something else than people affected themselves. Today every check-in step is always shown.
- **Every answer is treated the same.** Some answers are for the counsellor. Others are only needed to find the right Beratungsstelle and should not be kept at all. Others are wanted for anonymous statistics only.
- **Only the postcode matches.** A Beratungsstelle cannot say that it takes only relatives, only gambling, or only people of a certain age. The platform admin cannot know this for every centre; the Träger can.

## Decision

### Order

1. **"Thema wählen" stays the first check-in step** (keeps ADR-036 decision 15). The topic picks the journey, so it is asked before anything the journey asks. The Admin pins the step to the top of the check-in and the server refuses a save that puts another step before it. Link journeys are not affected: their link preselects the topic, and the topic step is skipped (`preselected`). A first draft let the topic move later in the check-in; it was dropped for simplicity, since it allowed only one registration journey (see Rejected).

### Conditional steps

2. **A check-in step can have a condition.** A step carries an optional `when: { match: 'all' | 'any', rules }`. A rule reads something asked in an **earlier step**:
    - `topic`: the chosen topic is one of the listed topics;
    - `topics`: the ticked topics include one of the listed topics;
    - `answer`: the chosen options of a single or multiple choice question include one of the listed options.

    The core steps "Thema wählen", "Beratungsstelle wählen", "Benutzername und Passwort" and "Einwilligung" cannot carry a condition, so a check-in can never end without them. A condition is part of the step's meaning. The rules function of decision 36 checks it in the Admin, and UserService checks it again when the journey is stored.
3. **The check-in follows the answers live.** A step whose condition fails is skipped; the stepper, "Weiter" and "Zurück" only know the shown steps. Inside a shown step that has a screen of its own, the questions still come one per screen (decision 41); linked steps share a screen (decision 17). Answers of a skipped step are dropped by the Frontend and ignored by the server. In the Admin, the condition is edited in the step dialog, and the step card shows that it has one.

### Add-ons

4. **Four add-ons fill the session's own fields.** Like `age` and `state`, each is switched on per installation:
    - **Alter** (`age`): the age in years, stored as the session's age. Until now an age in years could land in the consulting type's age code, so the profile showed a wrong age.
    - **Geschlecht** (`gender`): female, male, diverse or not stated, worded in every platform language.
    - **Weitere Themen** (`topics`): the person ticks every topic that fits; they are stored as the session's topics.
    - **Sprache** (`language`): the language of the counselling; it is a matching criterion (decision 11).

### What happens to an answer

5. **Each question says what its answer is used for.** A question, and an add-on that asks something, carries `use: { counsellor, statistics }`:
    - **counsellor**: the answer is stored with the session for its counsellors (decision 6);
    - **statistics**: the answer is stored anonymously for the statistics (decision 7);
    - **both**: both happen;
    - **neither**: the answer is only used in the check-in, for conditions and matching (decision 8).

    The default is counsellor only. Any answer can drive conditions and matching, whatever its use. The use is part of the question's meaning, so changing it raises the version (decision 38). The platform does not tell the person what happens to an answer; an editor who wants to say it writes it into the question.
6. **Answers for the counsellor: one frozen record per session** (answers ADR-036 open question 3). When the registration creates the session, UserService stores one record (`registration_answers`): the journey and, per answer, the question id and version, the question as it was in all languages and the chosen answer in all languages. Answers of skipped steps and answers without the counsellor use are left out. Later edits to a question never change a stored record.
    - Only the counsellor of the session reads it, a counsellor with co-access to the case, or, while the session is unassigned, the counsellors of its Beratungsstelle. Supervisors, the statistics and the statistics reader (ADR-035) do not.
    - The record belongs to the session: it moves with the session to another Beratungsstelle and is deleted with it, so also with the account and with a temporary account (ADR-029).
    - The counsellor reads it in the advice seeker's profile as "Angaben aus der Registrierung".
7. **Answers for the statistics: anonymous rows.** Each answer with the statistics use becomes one row without session, user, account or Beratungsstelle: the month of the registration, the topic, the Träger, the question id and version, and the chosen option ids. Free text and the text of "Etwas anderes" are never stored for the statistics; that the person chose "Etwas anderes" is. A question of type free text cannot have the statistics use. Statistics views show no count below 5.
8. **Answers for the check-in only are never stored.** They stay in the browser, except for matching: the matching request (decision 10) carries those it needs, and the registration request carries the choices once more for the server's centre check. Neither stores nor logs them.

### Matching

9. **"Beratungsstelle wählen" stands on its own.** It offers the centres of the topic whose criteria (decision 11) fit the answers given so far, and the person chooses one. It needs no postcode step before it. The postcode is an ordinary step whose answer is one criterion among others; with `use` it can go to the counsellor (stored as the session's postcode, as today), to the statistics, or to neither. This replaces the three blocks of ORISO-Frontend#2526: the "Beratungsstellen-Liste" is "Beratungsstelle wählen" without a postcode step, and "Postleitzahl (Statistik)" is the postcode step with the statistics use. A stored journey with the old pair keeps working unchanged, its postcode step reading as counsellor and matching. When the check-in asks the postcode before "Beratungsstelle wählen", the candidates are the centres of the topic whose postcode areas hold it; without a postcode step, they are all centres of the topic.
10. **The server matches.** The Frontend sends the topic and the answers the criteria refer to to one AgencyService endpoint, which returns the fitting centres. It stores and logs nothing of the request body. At registration UserService asks the same endpoint and refuses a centre that does not fit: the request answers 400 before the account is created, and the Frontend takes the person back to "Beratungsstelle wählen" with a note to choose again. For that check UserService builds the answers itself from the answers it has already checked (decision 16); answers sent only for matching count only for questions with neither use, and only with options that exist. A centre preselected by a link, a subdomain or an old `?aid=` link is not matched; the steps "Beratungsstelle wählen" and a postcode used only for matching are skipped there.
11. **A Beratungsstelle has matching criteria.** All of them must hold:
    - its topics and postcode areas, as today;
    - its languages: the languages of its counsellors (`consultant_language`), checked only when the person chose one. UserService holds them, so the Frontend applies this criterion to the centres the endpoint returns, and the server does not check it;
    - rules on answers, in the model of decision 2 (for example "only when the reason is Angehörige/r", "only when Glücksspiel is ticked").

    The platform admin and the admin of the centre's Träger edit them in the centre's settings. Whether a Träger lets its Beratungsstelle admins edit them is a cascading setting, like the other Funktionszugriff settings. A rule may refer to any question of the platform's registration journey, so a criterion never depends on a layer.
12. **Nothing fits.** The platform chooses what is offered then: all centres of the topic near the postcode with a note (the default), or the centres of the topic without postcode areas (nationwide, online). A topic that has centres never leaves the person without one. The first cut builds the default only: the endpoint then returns all candidates and says so (`fallback`), and the Frontend shows the note.
13. **Criteria follow the questions they read.** When a question or an option a rule refers to is removed, or its version changes, the centre's settings show the rule as outdated, and it does not hold until someone fixes it. A rule keeps the version of the question it was written for, and the matching request carries the current version of each question it sends answers for; since a change of the use raises the version (decision 5), it marks the rule outdated too (open question 4). Before the platform admin removes such a question or option, the Journeys dialog names the centres that use it; this warning is not in the first cut.

### Topic and centre before consent

14. **Topic and centre are known before consent** (keeps ADR-014 decision 5). A check-in that anyone can reach without a preselected centre holds "Beratungsstelle wählen" before "Einwilligung"; the Admin cannot save it otherwise, and the server refuses it.

### What the server checks

The checks below are one contract. UserService applies them; the Admin's rules function (decision 36) applies the save checks with the same meaning, so the editor never offers a save the server refuses. A failed check answers 400.

15. **Saving a journey.** In addition to decisions 1, 2 and 14:
    - an `answer` rule names an earlier choice question (single, dropdown or multiple choice; not free text or a note), lists at least one option, and lists only options of that question; "Etwas anderes" only when the question offers it;
    - a `topic` or `topics` rule lists at least one topic, by positive id;
    - an option id consists of letters, digits, `-` and `_`, at most 64 characters, is unique within its question, and is never the id reserved for "Etwas anderes";
    - a question id is unique within the whole journey, not only within its step;
    - a question's version never goes below the stored version of the same question;
    - an add-on is one the platform knows (`age`, `state`, `accountCompletion`, `gender`, `topics`, `language`);
    - a Mailberatung check-in that has steps keeps "Thema wählen", "Benutzername und Passwort" and "Einwilligung";
    - `withPrevious` is a boolean, set only on a check-in step that is not the first, and only when that step and the one before it may share a screen (decision 17);
    - a question condition reads only earlier steps and earlier questions of its own step (decision 18);
    - no check-in step comes after the account steps (decision 19);
    - an after-registration screen has 1 to 6 cards with unique ids, a title each, known motifs only, texts of at most 500 characters and no other fields, and exists only on Mailberatung journeys (decision 20).
16. **Registering.** UserService checks the check-in answers before the account is created:
    - conditions are evaluated again against the stored journey; answers of skipped steps are dropped;
    - gender is one of female, male, diverse or not stated;
    - language is "any language" or a two-letter ISO 639-1 code; the federal state is one the state add-on offers;
    - the age in years is a whole number from 1 to 120 (open question 3);
    - a single choice or dropdown question takes at most one option; unknown option ids are dropped;
    - every required question the person saw has an answer with a known option or a text; a question hidden by its condition is not required, and an answer sent only for matching counts;
    - free text is kept only for free text questions, and for "Etwas anderes" when the question offers it and the person chose it; one text holds at most 2000 characters, a longer one is refused;
    - the main topic is a registration topic of the journey, or a topic of the link the person came by; the ticked topics may also be any topic another registration journey routes (decision 21), and with several topics they contain the main topic;
    - the centre fits (decision 10);
    - a registration for a topic that a registration journey routes names that journey, so the check-in cannot be skipped by leaving the journey out; registrations through a group invite, a direct link or a chosen counsellor are exempt.

### Screens

17. **Neighbouring steps can share a screen.** A check-in step may carry `withPrevious: true`: it is shown on the same screen as the step before it. A screen is a run of steps joined this way. Questions, the add-ons that ask something (age, state, gender, further topics, language) and the postcode may share a screen; "Thema wählen", "Beratungsstelle wählen" and the account steps always have a screen of their own. Each step keeps its own condition, and a step on a shared screen appears or disappears live when an answer above it on the same screen changes; a screen whose steps are all skipped is skipped. On a shared screen a question step shows all its questions at once, and "Weiter" waits until every shown step on it is complete. The stepper shows one entry per screen. In the Admin a link button between two steps joins them, and moving or removing a step keeps the remaining links valid. Screens exist only in the Frontend and the Admin: the server stores and checks answers per step as before.
18. **A question can have a condition too.** A question carries the same optional `when` as a step. An answer rule on a question reads a choice question of an earlier step or an earlier question of its own step, never itself or a later one. A question whose condition fails is not asked and not required, and its answer is dropped everywhere: the counsellor record, the statistics rows and the centre check. A rule that reads a hidden question does not hold. The Frontend shows and hides the question live; "Frage x von y" counts the shown questions. In the Admin each question has its own condition section and a badge.
19. **The registration is the last check-in screen.** "Benutzername und Passwort", "Einwilligung" and "E-Mail-Adresse" form the account page, which always ends the check-in and never shares a screen with other steps. No other step may follow them; the Admin keeps them at the end and the server refuses a journey that breaks this. When the check-in holds "E-Mail-Adresse", the account page asks for the e-mail address even where the installation hides it by default; a setting that forbids asking for an e-mail address still wins, and whether it is required stays as before.
20. **The screen after registration belongs to the journey.** A Mailberatung journey may carry `handover`: the headline, the line below it, the button text and up to six cards (title, text, and a motif from the platform's set, an uploaded picture, or none). The platform admin uploads a picture in the Admin; PNG, JPEG and WebP up to 1 MiB are accepted, stored by id and read publicly, and the journey holds only the id, so the journey stays small. Whatever is not set shows the platform's text, and a journey without `handover` shows today's screen. The status texts while the room is prepared and the encryption note stay platform texts. In the Admin the screen is a fixed tile below the account page.
21. **Several topics first, then the main one.** The platform can let the person tick every topic that applies on the first screen and then ask which one matters most; the second screen offers only the ticked topics and is skipped when one is ticked. The main topic still picks the journey, so "Thema wählen" stays the first step (decision 1). Because this screen comes before any journey is known, the setting is one per platform for Mailberatung, not per journey: the registration entry (`topicSelection` single or multiple, and the texts of both questions), edited in the dialog of "Thema wählen" and saved with the journeys. With several topics the "Weitere Themen" add-on is skipped. The entry also says whether the topic screens show the topic pictures (`topicIcons` show or hide, default show), for single and several topics alike; with hide no picture and no empty frame is shown. The server requires the ticked topics to contain the main topic; ticked topics may be any topic a registration journey routes, not only those of the chosen journey.

## Consequences

- Journeys gain the optional fields `when` on a step and `use` on a question and an add-on. Stored journeys stay valid without a migration; a missing `use` reads as counsellor only.
- UserService gains `registration_answers`, the anonymous statistics rows, the counsellor endpoint for the record, and save checks for decisions 1, 2 and 14. A session without a postcode becomes possible when the postcode is used for neither the counsellor nor the statistics.
- AgencyService gains the criteria of decision 11 and the matching endpoint of decision 10, with an internal variant for the check at registration.
- The Admin gains the condition section in the step dialog, the use switches in the question editor, four add-ons, a "Vermittlung" section in the centre's settings, and the save checks of decision 15. The cascading setting for Beratungsstelle admins (decision 11) and the warning before removing a question that criteria read (decision 13) follow later.
- The Frontend runs the check-in in the registration (ORISO-Frontend#2333) with conditions, the add-ons and matching, and shows the record in the profile.
- The DSFA transparency text names the record for the counsellor and the statistics rows.

## Rejected

- **One registration as a flowchart of pages, in its own tab** (the first draft of this ADR). It replaced the journeys editor, its travel names and one question per screen. Conditions on steps and matching by criteria give the same check-ins within the existing editor.
- **A topic step that may move later in the check-in.** The topic picks the journey; asking it later works only when a single journey serves every registration topic. That restriction was judged not worth the extra rules and editor states.
- **Routing rules on the journey that name Beratungsstellen.** The platform admin does not know which centre takes what, and the list breaks once many centres offer the same. The centre's own criteria scale and are kept by the Träger who knows them.
- **Matching in the Frontend.** It would make every centre's criteria public, and the server could not refuse a centre that does not fit.
- **One of three uses per question.** "For the counsellor and for the statistics" is the common case for age and gender; two switches cover it.
- **Saying on screen what happens to each answer.** The editor knows the context and can write it into the question; a fixed platform line would read the same on every question.

## Open questions

1. **Anonymity of the statistics rows.** Month, topic and Träger together with several answers may identify a person on a small Träger. Is the threshold of 5 in the views enough, or must the rows themselves be coarser (quarter instead of month, no Träger)? This needs the data protection officer before the rows are called anonymous.
2. **Fallback for a chosen language.** When no fitting centre has a counsellor speaking the chosen language, should the language be dropped (all fitting centres with a note) or should the fallback of decision 12 apply?
3. **Age range and age bands.** The registration takes an age in years from 1 to 120, while the existing age check of the registration allows 0 to 100. Which range applies, so both checks agree? And should the statistics keep the exact age, or bands (for example under 18, 18 to 26, 27 to 40, 41 to 60, over 60), which would also help open question 1?
4. **A change of use and the centres' criteria.** Changing the use of a question raises its version (decision 5), which marks every criterion on that question as outdated (decision 13), although the options and their meaning are unchanged. Should a change of use leave the criteria valid, and only a change of the question or its options mark them?

## How we check it

- Unit tests in Admin, Frontend, UserService and AgencyService cover the topic step as the first step and its save rule, conditions (all and any, earlier steps only, steps that cannot be conditional), the uses and their version, the frozen record, the statistics rows without free text, the matching criteria, the fallback, outdated rules and the refusal of a check-in that finds no centre.
- End to end: a check-in asks the main topic, then age, gender, reason and further problems; a step "Für Angehörige" appears only for relatives; the counsellor of the matched centre sees exactly the answers with the counsellor use.
- A centre with the criterion "only when Glücksspiel is ticked" is offered only then; a registration for it without that answer is refused by the server.
- An answer with neither use is in no table and in no log.
- Postcode: with a postcode step, a postcode inside one centre's area offers only centres whose areas hold it, a topic narrows that list further, and a postcode no centre covers offers no centre.
- Each check of decisions 15 and 16 has a test in UserService, and the save checks the same test in the Admin; a forged registration that breaks one of them is refused with 400 and creates no account.
- A counsellor of another Beratungsstelle is refused the record; deleting the account deletes it.
- Screens: age and gender linked show on one screen and "Weiter" waits for both; a question linked with "Weitere Themen" shows both at once; linking "Beratungsstelle wählen" to the step before it is refused on save.
- Question conditions: a follow-up question that reads an earlier question of its step appears and disappears live, and its answer is not stored when it is hidden.
- A step placed after the account steps is refused on save; a journey with an "E-Mail-Adresse" step asks for the e-mail address on the account page.
- A journey with `handover` shows its own headline, cards and button after the registration; without it, the platform screen.
- In every entry path (registration, link with and without centre, old `?aid=` link) topic and centre are known before the consent step.
