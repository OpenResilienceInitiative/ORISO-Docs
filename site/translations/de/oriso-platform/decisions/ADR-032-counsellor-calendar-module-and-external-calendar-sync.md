# ADR-032: Kalendermodul für Berater:innen und Synchronisation mit externen Kalendern

- **Status:** Angenommen — 2026-11-13 (Frank)
- **Datum:** 2026-11-13
- **Geändert:** 2026-11-17 — siehe [Änderung 2026-11-17](#amendment-2026-11-17--sprechstunden-booking-approval-and-the-advice-seekers-booking-entry) am Ende: Sprechstunden, automatische Annahme, Vorlauf in Tagen und Länge der Zeitfenster in den Kalendereinstellungen; Buchungsanfragen in den Ansichten der Berater:innen.
- **Entscheider:** Frank (Produkt), Sitzung zur Verfeinerung des Kalenders
- **Erweitert:** ADR-020 §4, §5 und §9 (einheitlicher Kontaktkalender, Verfügbarkeitsblocker, vertraulichkeitsneutrale externe Daten). ADR-020 bleibt in Kraft; dieser ADR entscheidet, *wie* der Kalender gebaut und synchronisiert wird.
- **Bezug:** ADR-012 (Gruppentermine, Future Timeline), ADR-029 (Direktlinks), ORISO-Frontend#974 (Epic), ORISO-Frontend#1050, ORISO-UserService#1000, ORISO-Frontend#2010 (cal.com-Buchung)
- **Recherche:** Knowledge Core `03 - ORISO CC/40 - Analysis & Evidence/42 - Research/RESEARCH-2026-11-13-counsellor-calendar-and-sync.md` (Primärquellen, geprüft am 2026-11-13)

## Kontext

Berater:innen brauchen einen echten Kalender (Tag, Woche, Monat, Liste) und einen Überblick über anstehende Termine, und sie möchten ihre ORISO-Termine in dem Kalender haben, den sie bereits nutzen: Google Calendar, Microsoft Outlook / 365 oder Apple Kalender.

Fakten, die die Entscheidung geprägt haben (Quellen in der Recherchedatei):

- ORISO-Frontend hat keine Kalender-UI-Bibliothek. Der Bereich `/booking` ist die alte cal.com-Oberfläche, ausgeschaltet (`calcomUrl: ''`), und ruft einen `appointmentservice` auf, der nicht bereitgestellt ist. `@calcom/embed-snippet` ist weiterhin eine Abhängigkeit und steht unter der „Cal.com Commercial License (EE)“.
- 1:1-Termine liegen bereits in ORISO-UserService (`session_appointment`, ORISO-UserService#1566, seit 2026-11-03 auf `dev`). Gruppentermine liegen in `Chat` plus `chat_occurrence_exception`. Eine Hilfsfunktion für den Export nach RFC 5545 existiert (`src/utils/appointmentIcs.ts`).
- Cal.com ist seit dem 2026-04-15 nicht mehr Open Source. Das öffentliche Repository ist jetzt `calcom/cal.diy` (MIT), ohne Teams, Workflows oder Routing, und wird von seinen Maintainern als für den persönlichen, nicht produktiven Einsatz beschrieben.
- Core, React-Adapter und RRULE-Plugin von FullCalendar v7 stehen unter MIT. Seine Team-/Ressourcen- und Timeline-Ansichten sind Premium und **nicht** MIT.
- Ein schreibgeschütztes ICS-Abonnement erreicht Google, Outlook und Apple mit einem Link, aber diese Clients aktualisieren es nach ihrem eigenen Zeitplan (Outlook dokumentiert etwa 3–6 Stunden) und speichern den Feed auf ihren Servern.
- Eine Zwei-Wege-Synchronisation über die Google Calendar API oder Microsoft Graph braucht App-Verifizierung, Einwilligung pro Mandant und Erneuerungsjobs. CalDAV deckt Apple und Android ab, aber nicht Outlook oder Google.
- Beratungstermine können unter die berufliche Schweigepflicht (§ 203 StGB) fallen. Schon der Name einer ratsuchenden Person in einem externen Kalender ist eine Offenbarung gegenüber dem Kalenderanbieter.

## Entscheidung

### 1. Eigene Daten, MIT-Core von FullCalendar für die Oberfläche

Der Kalender ist eine Funktion von ORISO-Frontend, gebaut auf den **MIT-Paketen von FullCalendar** (Core, React-Adapter, Tages-/Wochen-/Monats-/Listenansichten, Interaktion, RRULE). ORISO-UserService bleibt die einzige maßgebliche Quelle für Termine, Gruppentermine und Blocker (Leseprojektion aus ADR-020 §4).

- Es wird kein Premium-Paket von FullCalendar verwendet. Kein Premium-Quellcode wird kopiert oder Zeile für Zeile nachgebaut.
- Cal.com und cal.diy werden nicht verwendet. Die alte cal.com-Oberfläche, ihre Routen, die Abhängigkeit `@calcom/embed-snippet` und der Legacy-Client für `appointmentservice` werden entfernt (schließt die offene Frage in ORISO-Frontend#2010).

### 2. Ansichten und Aktionen

- **Berater:innen:** Tages-, Wochen-, Monats- und Listenansicht. Die Listenansicht ist der Überblick über „anstehende Termine“. Auf Smartphone-Breiten ist die Listenansicht der Standard.
- Berater:innen **erstellen** einen Termin, indem sie eine freie Zeit auswählen (und das zugehörige Gespräch wählen), **verschieben** ihn per Ziehen (die ratsuchende Person wird wie bei jeder Terminänderung benachrichtigt) und erstellen **Verfügbarkeitsblocker** auf dieselbe Weise.
- **Ratsuchende** erhalten eine schreibgeschützte Kalenderansicht und die Liste ihrer eigenen Termine sowie den bestehenden Export „Zu meinem Kalender hinzufügen“ für einzelne Termine. Sie erhalten **keinen** Abonnementlink.

### 2a. Terminarten

Jeder 1:1-Termin hat eine von vier Arten, passend zu den bereits im Code vorhandenen `location`-Werten: **vor Ort** (In der Beratungsstelle, `IN_PERSON`), **Video** (`VIDEO_CALL`/`LINK`), **Telefon** (`PHONE_CALL`/`USER_PHONE`) und **Chat** (`CHAT`). Die Art bestimmt Farbe, Symbol und die Startaktion im Kalender („Video-Call starten“, „Anruf starten“, „Chat öffnen“; vor Ort zeigt die Adresse der Beratungsstelle und hat keine Startaktion). Gruppentermine und Verfügbarkeitsblocker sind eigene Eintragstypen, keine Arten.

### 3. Teamansicht als eigener ORISO-Code, Sichtbarkeit durch den Träger festgelegt

Berater:innen können die Kalender von Kolleginnen und Kollegen nebeneinander oder als Überlagerung anzeigen. Das wird als ORISO-Code auf dem MIT-Core gebaut (Spalten pro Person oder Farbebenen), nicht mit FullCalendar Premium.

**Wer sichtbar ist**, folgt demselben Modell wie der interne Chat (`internalGroupChat.recipientScope`): Der Träger wählt in ORISO-Admin eine der Optionen
- **Beratungsstelle** (Standard): Kolleginnen und Kollegen derselben Beratungsstelle;
- **Träger**: alle Berater:innen des Trägers;
- **Plattform**: alle Berater:innen auf der Plattform.

Die Einstellung liegt in ORISO-TenantService (`calendar.visibilityScope`, Beratungsstelle, wenn nicht gesetzt), verwendet dasselbe Admin-Steuerelement wie der Geltungsbereich des internen Chats und wird von ORISO-UserService durchgesetzt. Das Ausblenden einer Kollegin oder eines Kollegen im Frontend ist keine Durchsetzung.

**Was sichtbar ist** vom Eintrag einer Kollegin oder eines Kollegen: immer Zeit, **belegt** und die Terminart (§2a) oder „Abwesenheit“. Der Träger kann zusätzlich **„Benutzernamen von Ratsuchenden anzeigen“** einschalten (standardmäßig aus). Über den Benutzernamen hinaus wird Kolleginnen und Kollegen nie etwas angezeigt: kein Thema, keine Notiz, kein Gesprächsinhalt, keine Kontaktdaten.

### 4. Ausgehende Synchronisation: ein geheimer ICS-Abonnementlink pro beratender Person

ORISO-UserService stellt pro beratender Person einen Feed nach RFC 5545 unter einer nicht erratbaren, widerrufbaren URL bereit. Die beratende Person kann ihn kopieren, sehen, wann er zuletzt abgerufen wurde, und ihn zurücksetzen (der alte Link funktioniert sofort nicht mehr). Der Feed enthält die Termine und Gruppentermine der beratenden Person.

Jedes externe Ereignis ist vertraulichkeitsneutral (ADR-020 §9): ein neutraler Titel wie „ORISO-Termin“, Beginn und Ende sowie ein Link in ORISO, der erst nach der Anmeldung funktioniert. Es enthält keinen Namen oder Benutzernamen einer ratsuchenden Person, kein Thema, keine Beratungsstelle, keine Notiz und keinen Anruflink.

### 5. Eingehend: belegte Zeiten aus dem eigenen Kalender der beratenden Person

Eine beratende Person kann die private ICS-Adresse ihres Outlook- oder Google-Kalenders einfügen. ORISO-UserService ruft sie nach Zeitplan ab und speichert **nur belegte Zeiträume** (keine Titel, keine Beschreibungen, keine Teilnehmenden). Diese Zeiträume wirken wie Verfügbarkeitsblocker für Buchungen und erscheinen in der eigenen Ansicht der beratenden Person als „belegt“. Das Entfernen der Adresse löscht die gespeicherten Zeiträume.

### 6. Nicht jetzt

Eine Zwei-Wege-Synchronisation über die Google Calendar API, Microsoft Graph oder einen CalDAV-Server gehört nicht zum Umfang. Sie kann erneut geprüft werden, wenn ein Träger sie verlangt; das bräuchte eine neue Entscheidung unter Einbeziehung der Datenschutzbeauftragten des Trägers.

### 7. Lieferreihenfolge: Storybook zuerst, Abnahme per Durchklicken durch Frank, dann Backend

1. **Klickbarer Prototyp** des Kalenders auf dem MIT-Core von FullCalendar, für frühes Feedback.
2. **Frontend zuerst in Storybook**, gegen Mock-Daten: jede Ansicht, die Abläufe zum Erstellen, Verschieben und Blockieren, Teamansicht, Einstellungen für Feed und Import, Ansicht für Ratsuchende, Leer-, Lade- und Fehlerzustände, Smartphone und Desktop. Alles verwendet das ORISO-Designsystem (Tokens, Komponenten, Figma `App.Oriso` → `Termine`); keine Einzelgestaltung.
3. **Abnahme per Durchklicken durch Frank** für jede Funktion in Storybook. Vor dieser Abnahme wird nichts an die App angebunden.
4. **Backend danach** (UserService-Projektion, Feed, Import, schreibende Endpunkte), geformt durch das abgenommene Verhalten in Storybook. Dann Anbindung an die App und Tests im echten Browser auf Dev.

### 8. Priorität

Alle oben genannten Teile sind P1 (Frank, 2026-11-13).

## Zuständigkeit nach Bounded Context

| Belang | Zuständig |
|---|---|
| Kalenderprojektion, ICS-Feed, Feed-Tokens, Import eingehender belegter Zeiten, Durchsetzung der Kalendersichtbarkeit | ORISO-UserService |
| Geltungsbereich der Kalendersichtbarkeit und Schalter „Benutzernamen anzeigen“ pro Träger | ORISO-TenantService (Einstellung), ORISO-Admin (Steuerelement, wiederverwendet vom Geltungsbereich des internen Chats) |
| Kalenderansichten, Oberfläche zum Erstellen/Verschieben/Blockieren, Teamansicht, Oberfläche für Feed- und Importeinstellungen | ORISO-Frontend |
| Entfernen der cal.com-Integration | ORISO-Frontend, ORISO-UserService, ORISO-Helm |

## Erwogene Optionen (verworfen)

- **Selbst gehostetes Cal.com / cal.diy** — kein Open-Source-Produkt mehr; Hinweis auf nicht produktiven Einsatz; ein zweiter Stack und eine zweite Datenbank für eine Funktion, die ORISO bereits modelliert.
- **Schedule-X** — Drag & Drop und der Ereignisdialog sind kostenpflichtig; keine dokumentierte Barrierefreiheit.
- **react-big-calendar** — keine Wiederholungsregeln, keine dokumentierte Barrierefreiheit, langsame Pflege.
- **FullCalendar Premium für die Teamansicht** — nicht MIT; ORISO baut die Teamansicht stattdessen selbst.
- **Zwei-Wege-Synchronisation über Google-/Microsoft-API jetzt** — App-Verifizierung, Einwilligung pro Mandant, Erneuerungsjobs und Termindaten bei US-Anbietern.
- **CalDAV-Server jetzt** — ein weiterer Dienst im Betrieb, und er erreicht Outlook und Google nicht.
- **Abonnementlinks für Ratsuchende** — ein weiterer dauerhafter Kanal, der eine anonyme ratsuchende Person offenlegen könnte.

## Folgen

**Geändert am 2026-11-13 (am selben Tag, Frank):** §2a Terminarten und der vom Träger festgelegte Sichtbarkeitsbereich in §3 wurden nach der ersten Abnahme ergänzt.

**Positiv:** ein Stack, eine maßgebliche Quelle, keine kostenpflichtige Lizenz und keine Lizenzprüfung für die gewählten Teile. Ein Link erreicht alle drei großen Kalender. Externe Kalender erfahren nie, wer die ratsuchende Person ist. Der eingehende Import verhindert Buchungen in belegte Zeiten ohne OAuth.

**Kosten / Risiko:** ICS-Abonnements aktualisieren sich langsam (Stunden), daher müssen Berater:innen ORISO als die aktuelle Quelle behandeln. Eine durchgesickerte Feed-URL legt neutrale Zeitfenster offen, bis sie zurückgesetzt wird. Teamansicht, Verschieben per Ziehen und der Importjob sind ORISO-Code, der gebaut, getestet und gepflegt werden muss. Die Barrierefreiheit der FullCalendar-Ansichten muss mit Tastatur und Screenreader verifiziert werden (BITV 2.0); die Listenansicht ist die barrierefreie Ausweichlösung.

## Änderung 2026-11-17 — Sprechstunden, Buchungsfreigabe und der Buchungseinstieg für Ratsuchende

- **Status:** Angenommen durch den Product Owner — Frank, 2026-11-17.
- **Änderungen:** §2 (Aktionen und Ansichten der Berater:innen, Buchungseinstieg für Ratsuchende) und die Bounded-Context-Tabelle. Die Buchungsregeln selbst werden in [ADR-020 Änderung 2026-11-17 — Selbstbuchung in Sprechstunden](ADR-020-scheduled-calls-secure-invitations-and-unified-contact-calendar.md#amendment-2026-11-17--self-booking-in-sprechstunden) entschieden; diese Änderung ordnet sie nur in das Kalendermodul ein.
- **Issues:** [ORISO-Frontend#2287](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2287), [ORISO-Frontend#1050](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/1050)

### Kontext

§2 gibt Ratsuchenden einen schreibgeschützten Kalender und überlässt die Selbstbuchung ADR-020 §4. ADR-020 stützt die Selbstbuchung nun auf Sprechstunden mit Einstellungen pro beratender Person, daher braucht der Kalender einen Ort, um sie festzulegen, anzuzeigen und Anfragen zu bearbeiten.

### Entscheidung

- **Kalendereinstellungen** enthalten die Sprechstunden der beratenden Person (wöchentliche Zeitfenster), automatische Annahme an/aus, den Vorlauf in Tagen (Standard 1) und die Länge der Zeitfenster (30 oder 60 Minuten).
- **Ansichten der Berater:innen** zeigen Sprechstunden als Hintergrundebene und gebuchte Zeitfenster als gewöhnliche Termine ihrer Art (§2a). Buchungs**anfragen**, die eine Bestätigung brauchen, erscheinen als eigener Eintragszustand mit den Aktionen Bestätigen und Ablehnen.
- **Ratsuchende** haben weiterhin keine buchbare Kalenderansicht. Sie buchen aus dem Gespräch heraus (der Termindialog der Anrufschaltflächen, ADR-020 Änderung 2026-11-17); die schreibgeschützte Ansicht aus §2 zeigt das Ergebnis.
- Sprechstunden sind eine Einstellung der beratenden Person, kein Verfügbarkeitsblocker und keine Arbeitszeit; sie werden nicht im ICS-Feed exportiert (§4).

### Folgen

**Positiv:** Ein Ort für alles, was eine beratende Person anbietet, in dem Kalender, den sie bereits nutzt.

**Kosten / Risiko:** Ein neuer Einstellungsbereich und ein Anfragezustand im Ablauf „Storybook zuerst“ aus §7, von Frank vor der Anbindung abgenommen.

| Belang | Zuständig |
|---|---|
| Sprechstunden, Buchungseinstellungen, Berechnung freier Zeitfenster, Anfragen | ORISO-UserService |
| Oberfläche für Einstellungen, Sprechstunden-Ebene, Bestätigen/Ablehnen von Anfragen, Buchungsdialog | ORISO-Frontend |
