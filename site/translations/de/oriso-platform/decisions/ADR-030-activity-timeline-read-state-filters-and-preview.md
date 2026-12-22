# ADR-030: Aktivitätszeitstrahl — alles auf einmal als gelesen markieren, datengetriebene Familienfilter, funktionierende Detailvorschau

- **Status:** Angenommen von Frank (Produkt): die Nachtragsentscheidungen D1–D7 am 2026-12-04, die Entscheidungen 1–3 bestätigt am 2026-12-19. Verlauf: Entwurf aus ORISO-Frontend #1200 (Analyseauftrag), 2026-09-05; am 2026-10-28 als ADR-030 nummeriert und Entscheidung 2 an die Produktentscheidung vom 2026-10-21 (ORISO-Frontend #1824) angepasst; der Satz zum Anrufbeitritt in Entscheidung 2 am 2026-12-04 durch D4 ersetzt.
- **Nummerierung:** zuerst als „ADR-019“ entworfen (ORISO-Docs PR #108); ADR-019 ist die Entscheidung zum Medienscan, daher ist dieser ADR jetzt ADR-030.
- **Datum:** 2026-09-05 (aktualisiert 2026-10-28; D1–D7 angenommen 2026-12-04; Entscheidungen 1–3 bestätigt 2026-12-19)
- **Entscheider:** Frank (Produkt) + KI (Engineering)
- **Bezug:** `ORISO-Frontend/CONTEXT.md` (Glossar zum Aktivitätszeitstrahl), `oriso-platform/dsfa-analysis/dsfa-deepdive-notification-center.md` (DSFA-Vertiefung 3, 2026-08-14: Schema `event_notification`, `PATCH read-all`, Vorschaumodus fest auf NONE, `read_date` als Aktivitätsprofil), ADR-012 (Reihenfolge von Future Timeline / Aktivitätszeitstrahl), ADR-018 (ein Eintrag im Aktivitätszeitstrahl pro Erstantwort; Ausnahme vom Filter für Systembenachrichtigungen), ADR-004/ADR-005 (Matrix + Megolm), die referenzierte, aber unveröffentlichte ADR-AT-01 „Storage & E2EE Boundary“ (OrisoPlan WP-06), ORISO-Frontend-Issues #1200, #847, #845, #929, #1824 (Implementierungs-PR ORISO-Frontend#1851)
- **Auslöser:** Der MVP-Showstopper-Bericht (2026-08, „Timeline view“) stellte drei Funktionsfragen — was die Doppelhaken-Schaltfläche tut, welchen Status der im Detailbereich eingebettete Chat darstellt und wo die erweiterte Leiste mit Filterschaltflächen ist — und verlangte Antworten „gemäß den ADRs“. Keine ADR deckte sie ab: ADR-AT-01/02/03 werden von `CONTEXT.md` und ADR-012 zitiert, existieren aber nur in OrisoPlan, nicht in diesem Repository. Diese ADR hält die Entscheidungen fest, die der Code bereits umsetzt, damit die Fragen einen zitierbaren Ort haben.

---

## Kontext

Der Aktivitätszeitstrahl (Aliasse: Zeitstrahl, Aktivität, Notifications Center, Activity Feed) ist die eine zentrale Oberfläche, die jedes **Aktivitätsereignis** der angemeldeten Person auflistet, mit einem Detailbereich (`ORISO-Frontend/CONTEXT.md`). Ereignisse sind Zeilen in der Tabelle `event_notification` des UserService. Die Tabelle ist **append-only** (es werden nur Zeilen angefügt) und kennt genau eine Änderung, `markAsRead`; der Server speichert keinen Anzeigetext und nie den Klartext einer Chatnachricht (Grenze aus ADR-AT-01, wiederholt in `CONTEXT.md` „Source of truth for previews“). Chatinhalte liegen in Matrix und sind Ende-zu-Ende-verschlüsselt (ADR-004).

Verifiziert auf `OpenResilienceInitiative/ORISO-Frontend@dev` (2026-09-05):

1. Die Doppelhaken-Schaltfläche in der Filterzeile (`notifications.center.markAllRead`, „Alle als gelesen markieren“) ruft `PATCH /service/users/event-notifications/read-all` auf und setzt dann `readAt` bei jedem geladenen Eintrag und den Ungelesen-Zähler auf null (`NotificationsProvider.markAllNotificationsAsRead`). Sie sendet nie Matrix-Lesebestätigungen.
2. Der Detailbereich hat zwei Modi. **Details** zeigt das Symbol des ausgewählten Ereignisses, den clientseitig erzeugten Titel und Text, seinen Zeitstempel (Warteraum-Ereignisse formulieren ihn als „wartet seit“, #845) und bei Einwilligungsanfragen zur Übergabe die Aktionen Zustimmen/Ablehnen. **Gesprächsvorschau** (`ConversationPreview`, #847) zeigt die letzten 50 Nachrichten des verknüpften Matrix-Raums aus dem eigenen, bereits entschlüsselnden Matrix-Client der App. Sie registriert keine aktive Ansicht und sendet keine Lesebestätigungen, sodass ihre Anzeige nirgends einen Zustand ändert. Sie ersetzte einen iframe, der eine zweite SPA startete und genau die `message.new`-Ereignisse unterdrückte, die der Zeitstrahl anzeigen soll.
3. Die Filterzeile zeigt einen Chip pro **Ereignisfamilie, die im geladenen Feed vorkommt** (`getFamiliesInFeed`, kanonische Reihenfolge Anfragen → Nachrichten → Entwürfe → Übergabe → Anrufe → System → Termine), einen Schalter **Ungelesen**, der mit Chip und Suche kombiniert wird, und die Schaltfläche zum Markieren aller als gelesen. Ein eigener Chip „Alle“ wurde nach Design-Feedback am 2026-07-12 entfernt: Keine Auswahl bedeutet alles. Bei einem spärlichen Feed erscheint nur „Anfragen“ — genau das zeigt der Bericht, und er hat es fälschlich als fehlende „erweiterte“ Leiste gedeutet.

## Entscheidung

1. **Alles als gelesen markieren ist nur eine Operation auf Aktivitätsereignissen.** „Alle als gelesen markieren“ setzt `read_date` auf allen `event_notification`-Zeilen der Person über UserService `PATCH /users/event-notifications/read-all` (auf die eigene Person beschränkt; DSFA-Vertiefung §1.4). Sie DARF Matrix-Lesebestätigungen, Ungelesen-Badges im Chat oder den Sitzungszustand NICHT berühren; diese gehören zum Zeitverlauf des Matrix-Raums, der etwas anderes ist (`CONTEXT.md` „Timeline collision“). Die Schaltfläche bleibt sichtbar und ist nur aktiviert, solange die **serverseitige Gesamtzahl ungelesener Einträge** (`unreadCount`, mit dem Feed geliefert und vom Client live gespiegelt) größer als null ist; andernfalls ist sie deaktiviert, statt beim Klick still nichts zu tun. Sie DARF NICHT allein aus der geladenen Seite abgeleitet werden, weil der Feed paginiert ist und ältere Seiten noch ungelesene Ereignisse enthalten können (#1200, Review-Befund). Die Beschriftung bleibt „Alle als gelesen markieren“; falls die Mehrdeutigkeit von „Benachrichtigung“ Verwirrung stiftet, ist die Lösung eine Textänderung („Alle Aktivitäten als gelesen markieren“), über die das Produkt entscheidet, keine Verhaltensänderung.
2. **Der eingebettete Chat im Detailbereich ist eine funktionierende Vorschau, die den Raum nie für sich beansprucht.** *(Am 2026-10-28 an die Produktentscheidung vom 2026-10-21 angepasst, ORISO-Frontend #1824. Der Entwurf vom 2026-09-05 machte die Vorschau schreibgeschützt; dieser Teil ist ersetzt.)* Die Vorschau wird clientseitig aus der eigenen Matrix-Synchronisation der Person befüllt (ADR-AT-01) und kann ältere Nachrichten bei Bedarf nachladen (#929, ORISO-Frontend PR #1819). Aus ihr heraus kann eine Person antworten, reagieren, eigene Nachrichten bearbeiten und löschen und in Threads antworten, pro Raumart beschränkt auf das, was das Gespräch selbst erlaubt (Tabelle pro Raum in #1824; noch nicht angenommene Anfragen und der Mitzugriff bei Fallübergabe bleiben schreibgeschützt). Die Invariante, die das sicher macht, ist unverändert: **Die Vorschau registriert nie eine aktive Ansicht und ändert nie das global aktive Element**, sodass der Server weiterhin Zeitstrahl-Einträge für diesen Raum erzeugt, während er in der Vorschau angezeigt wird (Räume, die überhaupt keine Zeitstrahl-Einträge erzeugen, wie der Supervisions-Nebenraum, bis #1824 Slice S6 das Gegenteil beweist, sind nicht betroffen). Gelesen wird nur ausdrücklich: Das Öffnen der Vorschau markiert nichts. Das Gespräch gilt als gelesen nach dem ersten Schreiben, Reagieren oder Bearbeiten aus der Vorschau oder nach „Gespräch als gelesen markieren“ (#1824 D2). Neue Zeitstrahl-Karten für einen Raum, dessen Vorschau sichtbar ist, werden nur als Aktivität als gesehen markiert, ohne Matrix-Lesebestätigung (#1824 D1). Alles, was den Zeitstrahl verlassen würde — ein archiviertes Gespräch wieder öffnen, Einrichtung von Einwilligung und Benachrichtigungen — bleibt im Gespräch und wird über das **Aktionsziel** des Ereignisses erreicht. *(Einem Anruf beitreten: am 2026-12-04 durch D4 im Nachtrag ersetzt — beigetreten wird über die eigene Anrufnachricht des Chats in der Vorschau, die das globale Anruf-Popup öffnet.)*

3. **Familien-Chips sind datengetrieben, und es gibt keinen Chip „Alle“.** Die vollständige Filtermenge sind die sieben Ereignisfamilien der Deskriptor-Registry plus der davon unabhängige Schalter Ungelesen und die clientseitige Suche. Chips werden nur für Familien angezeigt, die im geladenen Feed vorkommen; die leere Auswahl ist „alles“. Eine Familie hinzuzufügen bedeutet, Ereignistypen zur Deskriptor-Registry hinzuzufügen, nicht die Werkzeugleiste zu bearbeiten. Die Anforderung aus ADR-018 — eine Ausnahme für die Erstantwort in dem Filter, der Systembenachrichtigungen aus dem Feed entfernt — bleibt von dieser ADR unberührt.

## Folgen

- Die drei Fragen aus dem Bericht haben eine zitierbare Antwort; `ORISO-Frontend/CONTEXT.md` (Absatz zur Ereignisfamilie) ist an diese ADR angeglichen.
- Prüfende können testen: Schaltfläche bei ungelesener Aktivität drücken → alle Karten verlieren ihren Ungelesen-Status, Chat-Badges ändern sich nicht; eine Benachrichtigung öffnen und die Vorschau umschalten, ohne zu schreiben → im Raum erscheint keine Lesebestätigung, und das Gespräch bleibt ungelesen; aus der Vorschau antworten → die Antwort erscheint im Chat, und das Gespräch gilt als gelesen; einen Feed nur mit Anfrage-Ereignissen laden → ein einziger Chip „Anfragen“ plus Ungelesen.
- Die DSFA-Vertiefung empfiehlt, `read_date` auf ein Gelesen-Flag plus einen Aufbewahrungsjob zu reduzieren (§3c); diese ADR hängt von keinem von beiden ab — Alles als gelesen markieren bleibt ein einziger, auf die eigene Person beschränkter Schreibvorgang, unabhängig von der Form der Spalte.
- Offen (hier bewusst nicht entschieden): ob ADR-AT-01/02/03 in diesem Repository veröffentlicht werden; ob die Familie Entwürfe des Zeitstrahls `DraftsCenter` ersetzt (`CONTEXT.md`); eine serverseitige geräteübergreifende Synchronisation des Gelesen-Status über `read-all` hinaus.

## Erwogene Alternativen

- **Immer alle sieben Chips anzeigen.** Abgelehnt: fünf dauerhaft wirkungslose Chips bei einem typischen Feed, und „Termine“ hat noch keine Ereignistypen.
- **Die Vorschau schreibgeschützt lassen.** Im Entwurf vom 2026-09-05 gewählt, vom Produkt am 2026-10-21 umgekehrt (#1824): Berater:innen und Ratsuchende sollen aus dem Zeitstrahl heraus arbeiten können. Was der Entwurf schützen wollte — keine aktive Ansicht, keine Unterdrückung der eigenen Ereignisse des Zeitstrahls (#847), die Invariante des aktiven Elements — bleibt als Regel in Entscheidung 2 erhalten.
- **„Alle als gelesen markieren“ auch Ungelesen-Badges im Chat löschen lassen.** Abgelehnt: überschreitet die Matrix-Grenze; Lesebestätigungen sind Fakten pro Raum, die dem Zeitverlauf des Raums gehören.

---

## Nachtrag 2026-12-09 — Ereignisinventar, eine Karte pro Anruf, Detailbereich, neue Ereignisse, Renderstabilität

- **Status:** Angenommen von Frank (Produkt) am 2026-12-04 (Entscheidungen D1–D7, Grilling-Sitzung); festgehalten am 2026-12-09. Die Entscheidungen 1–3 oben bleiben in Kraft (von Frank am 2026-12-19 bestätigt); nur der Satz zum Anrufbeitritt in Entscheidung 2 wird durch D4 ersetzt.
- **Belege:** Audit auf `ORISO-Frontend@dev` 075cfbb94 und `ORISO-UserService@dev` d4bb35fdc, gemessen in der gemeinsamen Dev-Umgebung als beratende Person (Desktop 1440 und Telefon 390). Inventar: 49 Ereignistypen in der Deskriptor-Registry (`src/components/notificationsCenter/eventDescriptors/registry.ts`), erzeugt von UserService `EventNotificationService` und den Anrufdiensten (`MatrixCallLifecycleService`, `MatrixCallObservationService`).

### Befunde, die diesen Nachtrag ausgelöst haben

1. **Veraltete Live-Karten.** Ein Anruf schreibt getrennte Zeilen (`call.invited`, `call.started`, dann `call.ended` für Teilnehmende oder `call.missed` für Eingeladene). Der Client fasst sie nie zusammen, daher zeigt `call.started` weiter „Anruf läuft · Beitreten“, nachdem der Anruf beendet ist. Auf Dev gehörten alle vier `call.started`-Karten zu Anrufen, die bereits eine Zeile „beendet“ oder „verpasst“ hatten.
2. **Flackern.** Ohne jeden Klick rendert der 15-s-Poll den Detailbereich neu (6 Commits und 6 entfernte Knoten in 40 s). Ein Klick auf eine Karte wechselt den Detailbereich innerhalb von 450–1216 ms 3- bis 5-mal zwischen Gesprächsvorschau und Textdetail (82 React-Commits für einen Klick auf „Anruf beendet“). Ursachen im Code:
   - `mergeNotificationFeed` ersetzt bei jedem Poll jedes Zeilenobjekt, ohne Gleichheitsprüfung;
   - der Context-Wert des Providers ist bei jedem Rendern ein neues Objekt, daher rendert jeder Consumer neu;
   - Zeilen und Deskriptoren werden nicht memoisiert;
   - die Vorschau-Schranke zeigt den Bereich, bevor seine Abfragen feststehen, und wechselt dann;
   - die Sitzungsabfrage springt bei einem Raumwechsel auf null zurück und montiert Zeitverlauf und Eingabefeld neu;
   - das Als-gelesen-Markieren löst einen zusätzlichen Abruf von Seite 0 aus;
   - ein Wechsel des Sitzungsschlüssels setzt den Feed auf leer zurück.
3. **Lücken.**
   - Für 1:1-Termine gibt es Deskriptoren, aber keinen Schreiber.
   - Fünf alte `handover.*`-Deskriptoren haben keinen Schreiber; sie wurden durch `case.handover.*` abgelöst.
   - Vier betriebliche E-Mails haben kein Feed-Ereignis: Anfrage zugewiesen, direkte Anfrage, Feedback, Teamwechsel.
   - Neun Ereignistypen leihen sich ein generisches Symbol oder das eines anderen Typs.

### Entscheidungen

- **D1 — Eine Karte pro Anruf.** Der Zeitstrahl fasst `call.invited`, `call.started`, `call.ended` und `call.missed` mit derselben `callId` zu einer Karte mit dem jeweils neuesten Zustand zusammen. „Beitreten“ erscheint nur, solange der Anruf läuft. Danach zeigt die Karte „Verpasst · Zurückrufen“ oder „Beendet · Dauer“. Die Zeilen in `event_notification` werden weiterhin nur angehängt; das Zusammenfassen ist eine Projektion auf der Leseseite.
- **D2 — Geltungsbereich der Live-Regel.** D1 gilt vorerst nur für Audio- und Videoanrufe. Gruppentermine (`group_chat.*`), Anklopfen und der Warteraum behalten ihre bisherigen Karten.
- **D3 — 1:1-Termine kommen in den Zeitstrahl.** Sechs Ereignisse bekommen einen Schreiber in UserService:
  - „beginnt jetzt“, mit „Beitreten“;
  - gebucht;
  - verschoben;
  - abgesagt;
  - eine Erinnerung im Voraus;
  - die Tagesübersicht (`appointment.briefing`).
  Die Nutzdaten bleiben textfrei (ADR-AT-01); der Datenschutz folgt ADR-042.
- **D4 — Der Detailbereich zeigt immer den Chat.** Für Anrufereignisse wird die Gesprächsvorschau gezeigt wie bei jedem anderen Gesprächsereignis. Beigetreten wird über die eigene Anrufnachricht des Chats, die „Beitreten“ trägt und das globale Anruf-Popup (`GroupCallWidget`) öffnet. Nur wenn es keinen sichtbaren Chatraum gibt, zeigt der Bereich eine eigene, bereichsfüllende „Beitreten“-Karte. Der Zeitstrahl bettet nie einen Anruf-iframe ein.
- **D5 — Vier neue betriebliche Ereignisse für Berater:innen:** Anfrage zugewiesen, direkte Anfrage, Feedback, Teamwechsel. Jedes braucht einen Schreiber in UserService und einen Deskriptor im Frontend (Familie, Symbol, i18n, Aktionsziel).
- **D6 — Die alten Handover-Typen entfernen.** Die Deskriptoren `handover.requested`, `handover.partial`, `handover.all_confirmed`, `handover.auto_confirmed` und `handover.denied` und ihre i18n werden gelöscht. Alte Zeilen, falls vorhanden, werden über die generische Ersatzkarte dargestellt.
- **D7 — Eigene Symbole.** Jedes Ereignis, das sich ein Symbol leiht oder das generische nutzt, bekommt ein eigenes Symbol aus dem Symbolkatalog, mit einer Storybook-Story. Das betrifft die neun Ereignistypen aus dem Audit:
  - Anklopfen (`call.knock.requested`);
  - Gruppenchat-Erinnerung / eröffnet / abgesagt (`group_chat.reminder`, `group_chat.opened`, `group_chat.cancelled`);
  - Erstantwort (`first_response.received`, ADR-018);
  - Chat beendet (`conversation.finished`);
  - doppeltes Thema (`topic_duplicate.started`);
  - Wartung (`service.notice.planned`);
  - gelöschter Chat (`session.asker_deleted`).

  Außerdem jedes Termin-Ereignis aus D3, das noch kein eigenes Symbol hat (beim Audit: gebucht, verschoben, beginnt jetzt).
- **R — Renderstabilität (technische Regel).** Ein Poll, der unveränderte Daten liefert, DARF weder die Objektidentität ändern noch Zeilen oder den Detailbereich neu rendern. Der Provider-Wert wird memoisiert. Zeilen werden nach ID und Aktualisierungszeit memoisiert. Der Detailbereich entscheidet zwischen Vorschau und Textdetail erst, wenn seine Eingaben feststehen, und wechselt für dieselbe Auswahl nie hin und her.

### Folgen

- Prüfende können testen:
  - nach dem Ende eines Anrufs zeigt seine Karte „beendet“ oder „verpasst“ und kein „Beitreten“;
  - ein Klick auf eine beliebige Karte zeigt einen stabilen Bereich;
  - bleibt der Zeitstrahl eine Minute unberührt, ändert sich nichts auf dem Bildschirm.
- Backend-Arbeit ist für D3 und D5 nötig, sowie für ein Signal zum Anrufende, falls das Zusammenfassen über `callId` allein nicht reicht. Frontend-Arbeit umfasst D1, D2, D4, D6, D7 und R.
- Nachverfolgung: ein ORISO-Frontend-Issue mit einem Checkpoint pro Arbeitspaket.
