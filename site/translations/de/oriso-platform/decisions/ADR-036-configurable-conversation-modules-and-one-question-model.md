# ADR-036: Konfigurierbare Gesprächsmodule und ein Fragenmodell für drei Zeitpunkte

- **Status:** Angenommen — Frank, 2026-11-17; Entscheidung 42 ergänzt am 2026-11-24 (ORISO-Admin#1660) (schriftliche Fassung freigegeben; entworfen am 2026-11-16 in der Sitzung zur Plattform-Begrüßung und erweitert um das Grilling zu Registrierungsfragen). Am Ende bleiben vier offene Fragen; sie blockieren den Storybook-Prototyp nicht.
- **Datum:** 2026-11-16
- **Nummer:** am 2026-11-17 von ADR-035 umnummeriert, weil ADR-035 (Leserolle nur für Statistiken, ORISO-Docs#272) zuerst zusammengeführt wurde.
- **Entscheider:** Frank (Produkt) + KI (Engineering)
- **Ändert:** ADR-018 Entscheidungen 1, 2, 5 und 6 (fester Baustein-Katalog, ein einziger freier Baustein, von der Plattform festgelegte Reihenfolge, kein Schalter für Sicherheits-Bausteine, Bearbeitung nur im Admin). ADR-018 Entscheidungen 3, 4 und 7–11 bleiben bestehen.
- **Bezug:** ADR-018 (Erstantwort als ein persistiertes Ereignis), ADR-014 (Thema vor Einwilligung), ADR-029 / ADR-033-Entwurf (Direktlinks und Direkteinladung), ORISO-UserService#1565 (kein Plattformtext für „Wer liest mit“), ORISO-Admin#601 (Ebene der Beratungsstelle), ORISO-Frontend#825 (clientseitiger Auslöser), die Entscheidung zu Registrierungsfragen pro Thema (Teil C, aus einer separaten Grilling-Sitzung am 2026-11-16), Frontend `CircleSettingsView` / `GroupChatAuthorContentFields` (von Berater:innen verfasster Begrüßungstext und Regeln pro Gruppe), Branches `feat/platform-greeting-override` (UserService) und `feat/platform-greeting-tab` (Admin)
- **Anlass:** Während die Überschreibungen der festen Begrüßungstexte auf Plattform- und Beratungsstellenebene gebaut wurden, wünschte sich Frank:
  - ein konfigurierbares Modul statt fester Textplätze, getrennt pro Gesprächstyp;
  - Konfiguration sowohl im Frontend als auch im Admin;
  - eine Art, Fragen zu stellen, die drei Zeitpunkten dient: während der Registrierung, direkt nach der Anfrage und danach als Nachbefragung.

---

## Kontext

ADR-018 hat die Erstantwort zu einem festen Katalog von Bausteinen mit einem freien Text und einer von der Plattform festgelegten Reihenfolge gemacht. Nur der Admin bearbeitet sie, und zwar pro Textfeld:

- der Träger in TenantService `content.erstantwort*`;
- Plattform und Beratungsstelle in UserService `erstantwort_text_override`, auf den oben genannten, nicht zusammengeführten Branches.

Die Frontend-Komponente `ErstantwortSequence` legt das Layout im Code fest:

- Begrüßung geöffnet;
- FAQ-artige Fragen eingeklappt;
- Notrufnummern zuletzt, in Rot, eingeklappt;
- Abschluss geöffnet.

Gemessen auf `origin/dev` (2026-11-16) passen vier Dinge nicht:

1. **Eine Sequenz für alle Gesprächstypen.**
   - Beratung durch eine Beratungsstelle (`AGENCY_COUNSELLING`), Live-Chat (`LIVE_CHAT`) und Gruppengespräche (`SELF_HELP`) begrüßen bereits in unterschiedlichen Formaten.
   - Interne Gruppen (`INTERNAL_GROUP`) haben keine Begrüßung.
   - Der Code verzweigt nach `conversationType`, statt eine Konfiguration zu lesen.
2. **Im Frontend gibt es bereits einen zweiten, unabhängigen Editor.**
   - Wenn Berater:innen eine moderierte Gruppe anlegen oder bearbeiten (`CircleSettingsView`), schreiben sie einen Begrüßungstext und Regeln für genau dieses Gespräch (`hintMessageTranslations`, `groupChatRulesTranslations`), einschließlich maschineller Übersetzung.
   - Die letzte Konfiguration der Beratungsstelle wird als Vorgabe für die nächste Gruppe angeboten.
   - Das ist die spezifischste Ebene derselben Idee, und sie teilt nichts mit dem Admin-Editor.
3. **Fragen sind verstreut oder fehlen.**
   - Die Registrierung fragt feste Felder ab; über Registrierungsfragen pro Thema wird in einer separaten Sitzung entschieden.
   - Nach der Anfrage erlaubt ADR-018 nur Aktions-Bausteine, die bestehenden Zustand lesen.
   - Es gibt keine Nachbefragung.
   - Drei verschiedene Fragemechanismen würden drei Editoren, drei Antwortspeicher und drei Datenschutzbewertungen bedeuten.
4. **Die Sequenz ist bereits ein Stapel aus Nachrichten und Panels.** Jede sichtbare Einheit ist entweder eine einfache Chatnachricht oder ein Panel mit Titel, das geöffnet oder eingeklappt beginnt. Die Konfiguration sollte genau das direkt beschreiben.

## Entscheidung

### A. Gesprächsmodule

1. **Ein Modul pro Gesprächstyp.**
   - Jeder Gesprächstyp hat ein eigenes Modul: `AGENCY_COUNSELLING`, `LIVE_CHAT`, `SELF_HELP`, `INTERNAL_GROUP` und jeder später hinzugefügte Typ.
   - Ein Typ ohne Modul sendet nichts.
   - `INTERNAL_GROUP` wird leer ausgeliefert; das entspricht dem heutigen Verhalten.

2. **Ein Modul ist eine geordnete Liste von Abschnitten, aufgebaut aus einem mitgelieferten Prototyp.**
   - Die Plattform liefert einen übersetzten Prototyp pro Gesprächstyp: alle sieben Sprachfassungen, die heutigen Formulierungen, geschlechtergerecht gemäß ADR-018 Entscheidung 7.
   - Eine bearbeitende Person beginnt mit dem Prototyp und darf Abschnitte löschen, umsortieren, umbenennen und neue hinzufügen.
   - „Auf Prototyp zurücksetzen“ ist immer verfügbar.

   Jeder Abschnitt hat:
   - eine **Art** (Entscheidung 3);
   - einen **Titel** — für Panels erforderlich, bei einer einfachen Nachricht nicht vorhanden;
   - einen **Anzeigezustand**: `open` (als Text angezeigt) oder `collapsed` (nur Titel, klappt beim Antippen auf);
   - Inhalte pro Sprache, geschrieben in der Ausgangssprache der bearbeitenden Person und beim Veröffentlichen maschinell übersetzt, wie heute.

3. **Vier Arten von Abschnitten.**
   - **Nachricht** — eine einfache Chatblase. Begrüßung und Abschluss sind Nachrichten.
   - **Panel** — ein Akkordeon-Panel mit Titel und formatiertem Text. „Wer liest mit“, die Notrufnummern und der freie Hinweis sind Panels.
   - **Festes Modul** — eine Plattformkomponente, die die bearbeitende Person platzieren und betiteln kann, deren Verhalten und Daten aber vom System kommen. Beispiele: das E-Mail-Modul (weiterhin den Kontosteuerungen im Gespräch aus ADR-018 unterworfen), die Einwilligungskarte, die Karte zur Vervollständigung des Kontos. Es zeigt Live-Zustand und ist nie freier Text; so bleibt die Leitplanke aus ADR-018 Entscheidung 2 hier erhalten.
   - **Frageblock** — eine Menge von Fragen im gemeinsamen Fragenmodell (Teil B). Hier liegen die Fragen, die der Person direkt nach der Anfrage gestellt werden.

4. **Wer bearbeitet, und wo.** Die Auflösungskette erweitert ADR-018 Entscheidung 6 vorne um eine Ebene:

   `Conversation ?? Beratungsstelle ?? Träger ?? Plattform ?? shipped prototype`

   - Der **Admin** bearbeitet die Ebenen Plattform, Träger und Beratungsstelle, pro Gesprächstyp.
     - Jede Kachel eines Gesprächstyps zeigt zwei direkte Felder, **Begrüßung** (Eröffnungsnachricht) und **Abschließende Fragen**.
     - Eine Schaltfläche auf der Kachel öffnet den vollständigen Konfigurator als Dialog.
   - Das **Frontend** bearbeitet die Gesprächsebene: ein bestimmtes Gespräch, das Berater:innen anlegen oder führen.
     - Gruppengespräche (`SELF_HELP`, heute `CircleSettingsView`) und Direkteinladungen (ADR-033-Entwurf) erhalten denselben Konfigurator, als Dialog aus ihrem Einstellungsbildschirm.
     - Er ist mit dem aufgelösten Modul der Beratungsstelle vorbefüllt, nicht wie heute mit der letzten Gruppe der Beratungsstelle.
     - Beratung durch eine Beratungsstelle und Live-Chat haben keine Gesprächsebene: Die Anfrage existiert, bevor es eine beratende Person gibt.
   - Beide Apps verwenden **eine gemeinsame Konfigurator-Komponente**, einmal in Storybook spezifiziert. Die beiden Apps unterscheiden sich nur darin, welche Ebene sie schreiben.

5. **Auflösung des ganzen Moduls.**
   - Die spezifischste Ebene, die ein Modul für diesen Typ gespeichert hat, gewinnt als Ganzes.
   - Abschnitte werden nicht über Ebenen hinweg zusammengeführt: Eine bearbeitende Person sieht genau das, was gesendet wird.
   - Eine untere Ebene beginnt ihr eigenes Modul als Kopie des Moduls, das sie aktuell erbt.

6. **Sicherheitsabschnitte liegen in der Verantwortung der bearbeitenden Person.**
   - Jede bearbeitende Person darf jeden Abschnitt entfernen, umsortieren oder einklappen, einschließlich der Notrufnummern und „Schick uns keine personenbezogenen Daten“.
   - Das ersetzt die Übergangsregel aus ADR-018, dass die beiden Sicherheits-Bausteine keinen Schalter haben (Produktentscheidung, Frank, 2026-11-16).
   - Admin und Frontend warnen, blockieren aber nicht, wenn ein Modul für `AGENCY_COUNSELLING`, `LIVE_CHAT` oder `SELF_HELP` keinen Notfallabschnitt hat.

7. **Auslöser bleiben Sache der Plattform.**
   - Die Reihenfolge der Abschnitte ist frei.
   - Die Auslöser der Abschnitte bleiben pro Art des festen Moduls von der Plattform festgelegt: Betreten des Chats, nach der ersten Nachricht, nach dem Absenden, nach der Zuweisung.
   - So kann keine Konfiguration ein datenerhebendes Modul vor die Einwilligung setzen (ADR-018 Entscheidung 5 bleibt für Auslöser bestehen).

8. **Die Zustellung bleibt unverändert.**
   - Das aufgelöste Modul wird beim Senden in einem `[SYSTEM_NOTIFICATION]`-Ereignis eingefroren (ADR-018 Entscheidungen 3 und 4).
   - Die Nutzlast erhält `version: 2` und eine geordnete Abschnittsliste (`kind`, `title`, `display`, dann `body`, `module` oder `questions`).
   - Ereignisse der Version 1 werden weiter wie heute dargestellt.

### B. Ein Fragenmodell für drei Zeitpunkte

9. **Das Fragenmodell.** Eine Definition dient jeder Stelle, an der ORISO die Person etwas fragt.

   | Element | Bedeutung |
   |---|---|
   | **Fragetypen** | Freitext, Einfachauswahl (Radio), Einfachauswahl (Dropdown), Mehrfachauswahl |
   | **Hinweis** | nur Text, keine Antwort |
   | **Pro Frage** | ID, Beschriftung, optionaler Hilfetext, erforderlich ja/nein, Optionen (bei Auswahl), Texte pro Sprache |
   | **Antworten** | pro Frage-ID mit der Version der Frage gespeichert, sodass eine spätere Bearbeitung nie die Bedeutung einer alten Antwort ändert |

   - Ein „Auswahlfeld“ (Franks Begriff) ist die Dropdown-Darstellung der Einfachauswahl, kein eigener Typ. Radio oder Dropdown ist eine Darstellungswahl derselben Frage.

10. **Drei Zeitpunkte, ein Modell.**

    | Zeitpunkt | Wann | Konfiguriert auf | Zuständig für die Entscheidung |
    |---|---|---|---|
    | **1. Registrierung** | vor dem Gespräch, während der Registrierung; nur Mailberatung | pro Thema und pro geheimem Link (Teil C) | dieser ADR, Teil C |
    | **2. Während** | nach der ersten Anfrage, zu einem Zeitpunkt, den die bearbeitende Person aus plattformdefinierten Auslösern wählt, als Frageblock im Gesprächsmodul | pro Gesprächstyp und Ebene (Entscheidung 4) | dieser ADR |
    | **3. Am Ende** | wenn das Gespräch oder die Beratung endet, als Nachbefragung | pro Gesprächstyp und Ebene, derselbe Konfigurator | dieser ADR; Auslöseoptionen legt die Plattform fest, wie in Entscheidung 7 |

    - Editor-Komponente, Speicherformat und Übersetzungsweg sind für alle drei Zeitpunkte gemeinsam.
    - Nur der Zeitpunkt und sein Auslöser unterscheiden sich.

11. **Antworten sind personenbezogene Daten in einem Kontext besonderer Kategorien; die Plattform sperrt sie nicht.**
    - Frank, 2026-11-17, für alle drei Zeitpunkte: Die Plattform macht das Speichern von Antworten nicht von einem DSFA-Eintrag abhängig; Datenschutz liegt in der Verantwortung des Betreibers / Trägers. Entscheidend ist, dass der Fragebogen ausgefüllt wird.
    - Zeitpunkt 1: Antworten werden nur vorübergehend gehalten, während die Person sich registriert, und nach Abschluss der Registrierung der zugeordneten Beratungsstelle zugewiesen.
    - Zeitpunkte 2 und 3: Antworten werden gespeichert, wenn sie gegeben werden, wie jeder andere Gesprächsinhalt.
    - **Anonym oder verknüpft ist eine Einstellung der Nachbefragung**, gewählt von der Stelle, die sie konfiguriert (Träger, Beratungsstelle), nicht von der Plattform festgelegt (Frank, 2026-11-17). Anonyme Antworten werden ohne die Gesprächs-ID gespeichert und nur aggregiert angezeigt; verknüpfte Antworten werden beim Gespräch angezeigt.

### C. Zeitpunkt 1: Registrierungsfragen pro Thema (Mailberatung)

> **Geändert durch Teil E (2026-11-18, vorgeschlagen).** Reisen ersetzen den Fragebogen pro Thema, den Sichtbarkeitsschalter des Themas und den Postleitzahl-Schalter aus den Entscheidungen 15, 16, 17 und 19. Die Entscheidungen 13, 14, 18, 20 und 21 bleiben bestehen.

Mit Frank am 2026-11-16 in einer separaten Sitzung kritisch durchgesprochen; dieser Teil hält das Ergebnis fest, es gibt keinen separaten ADR. Das Protokoll mit dem gemessenen Stand auf `origin/dev` ist `registration-questions-per-topic.md` in den gemeinsamen Sitzungsnotizen.

13. **Geltungsbereich: nur Mailberatung.**
    - Mailberatung ist der Gesprächstyp `AGENCY_COUNSELLING` — kein Thema, kein Beratungstyp.
    - Live-Chat, Video und Gruppen erhalten auf diesem Weg keine Registrierungsfragen.

14. **Vier Bausteine der Mailberatung.**
    - **Zugang:**
      - auffindbar über die offizielle Suche, oder
      - ein **geheimer Link** zu einer oder mehreren Beratungsstellen „off the record“.
      - Admins von Plattform, Träger und Beratungsstelle dürfen solche Links im Admin anlegen. Berater:innen verwenden fertige Links; sie bauen keine Fragebögen.
    - **Vor dem Gespräch (Zeitpunkt 1):**
      - immer: Benutzername und Passwort;
      - optional: E-Mail, Postleitzahl, weitere Fragen;
      - die Begrüßungstexte.
    - **Während (Zeitpunkt 2):** nach der ersten Anfrage, zu einem steuerbaren Zeitpunkt.
    - **Am Ende (Zeitpunkt 3):** am Ende des Gesprächs oder der Beratung.

15. **Das Thema entscheidet; ein offizieller Fragebogen pro Thema.**
    - Fragen werden pro Thema konfiguriert; die Plattform-Admins legen Themen an.
    - Die offizielle Registrierung hat genau einen Fragebogen pro Thema. Was er fragt, gilt für alle; die Beratungsstelle wird wie heute zugeordnet. Er darf mehr als eine Frage enthalten, sobald die Beratungsstellen des Themas zustimmen.
    - Ein Thema ohne eigene Einstellung erbt die **Plattformvorgabe**. Auf Caritas-Installationen lautet diese Vorgabe: Postleitzahl an, alles andere aus.
    - Das Thema ersetzt für die Mailberatung `registration.mandatoryFields.age/state` des Beratungstyps. Vor der Umstellung werden die heutigen Alters- und Bundesland-Anforderungen der Beratungsstellen in ihre Themen migriert, damit keine Frage unbemerkt verschwindet.
    - Ein Thema kann in der normalen Registrierung verborgen werden („nur per Link“). Beispiel: U25 hat Supervision, und die Caritas will einen Fachbereich pro Beratungsstelle; U25 kann also ein eigenes, verborgenes Thema sein.
    - Erforderlich oder optional wird pro Frage festgelegt; im ersten Schritt ist die Postleitzahl erforderlich, wenn sie eingeschaltet ist.

16. **Erster Schritt: eine Frage an/aus pro Thema, nur auf Plattformebene.**
    - Auf Dev ist die einzige schaltbare Frage die Postleitzahl.
    - Ohne Postleitzahl sieht die Person die Liste der Beratungsstellen des Themas und wählt eine aus. Eine bundesweite Anlaufstelle ist als Rückfall-Beratungsstelle des Themas in den Zugangseinstellungen möglich.
    - Der vollständige Konfigurator (bis zu ~20 Schritte) und die Ebenen Träger / Beratungsstelle folgen, sobald die Subdomains fertig sind.

17. **Geheime Links (Mailberatung, wie beim Live-Chat).**
    - Besondere Abläufe gibt es nur über einen Link, der weitergegeben werden muss. Ein Thema hat einen offiziellen Fragebogen und beliebig viele Link-Fragebögen.
    - Ein Link wählt eine Beratungsstelle und ein oder mehrere Themen vor.
    - Er legt fest, ob die Postleitzahl abgefragt wird.
    - Er kann einen eigenen Fragebogen und eine eigene Begrüßung mit eigenen Regeln tragen. Beispiel: U25 — nicht in der offiziellen Suche, fragt nach dem Alter, hat eine eigene Begrüßung.
    - **Ein Fragebogen, drei Sichtbarkeiten** statt einer Vorrangkette: Ein Fragebogen wird (a) in der offiziellen Registrierung und in zusätzlichen Links, (b) nur in einem Link oder (c) nur in der offiziellen Registrierung des Themas angezeigt. Fall (c) braucht keinen doppelten Link.
    - **Mehrere Themen in einem Link:** Die Themenwahl ist ein erforderliches erstes Feld; nach der Wahl gelten die Fragen dieses Themas. Bei genau einem Thema entfällt die Wahl.
    - **Erkennbar:** Eine über einen Link gestellte Anfrage trägt im Posteingang ein Label mit dem Namen des Links (z. B. „U25“) und ist filterbar. Es gibt keinen separaten Posteingang.
    - Beim Anlegen eines Links fragt das System: Gast direkt hereinlassen oder zuerst Fragen beantworten lassen. Vorausgewählt ist „Fragen beantworten“.

18. **Eine Folgeanfrage zu einem anderen Thema stellt alle Fragen dieses Themas erneut**, auch bereits beantwortete.

19. **Wo bearbeitet wird.**
    - Admin: Funktionszugriff → Mailberatung (mit Links und der Anlaufstelle), als Kachel mit einer Schaltfläche, die den gemeinsamen Konfigurator öffnet.
    - Der Konfigurator-Prototyp hat einen Tab „Registrierung pro Thema“; auf Dev ist nur die Postleitzahl eingeschaltet.
    - Einstellungen → Themen behält Namen, Icons und Kategorien.

20. **Stepper.** Der Registrierungs-Stepper wird neu gestaltet, sodass er mit 2 Schritten gut aussieht und ~20 trägt (Designaufgabe).

21. **Nebenanforderung.** Die vier Gesprächstypen erhalten eigene konfigurierbare Namen und Icons.

### E. Reisen (Änderung, vorgeschlagen 2026-11-18)

Franks Review vom 2026-11-17 und seine Skizze vom 2026-11-18 (`paths`): Der Registrierungsteil war zu grob. Themen müssen sowohl in der Registrierung als auch per Link erreichbar sein, mit unterschiedlichen Fragen; Postleitzahl und E-Mail sind Bausteine, keine Schalter; und die bearbeitende Person muss den Weg der ratsuchenden Person als Ganzes sehen.

23. **Eine Reise ist der Weg, den eine Person durch einen Gesprächstyp nimmt**, in drei Phasen, benannt nach einem Flug:
    - **Abflug** — vor und während der Registrierung (Zeitpunkt 1).
    - **Flug** — sobald die Person drin ist: die Anfrage, die Begrüßung, Fragen unterwegs (Zeitpunkt 2).
    - **Ankunft** — nach der Beratung: Rückblick und Bewertung (Zeitpunkt 3).

    **Wortwahl (Frank, 2026-11-18; die endgültige Wahl liegt weiter bei Frank).** Der deutsche Admin nennt eine Reise durchgängig **„Reise“**. Die Phasen heißen **Check-in · An Bord · Ankunft**, jeweils mit einem Untertitel (*Bei der Registrierung · Während der Beratung · Nach der Beratung*). „Vorflug“ wird nicht verwendet. Die Flugzeug-Icons bleiben. Für Träger, die das Flugbild nicht mögen, gibt es als Alternative das Set **Hotel**: Check-in · Aufenthalt · Check-out. Der Code behält `departure`, `flight`, `arrival`.

    Die drei Zeitpunkte aus Teil B werden zu den drei Phasen einer Reise. Gruppengespräche (`SELF_HELP`, `INTERNAL_GROUP`) haben keinen Abflug: Niemand registriert sich über eine Reise in eine Gruppe.

24. **Eine Phase ist eine geordnete Liste von Schritten.** Sechs Arten von Schritten:

    | Art | Was es ist | Beispiele |
    |---|---|---|
    | **Kern** | ein Baustein im Plattformcode; die bearbeitende Person platziert und formuliert ihn, das Verhalten ist fest | Thema wählen, Postleitzahl, Benutzername und Passwort, Einwilligung, E-Mail, Anfrage |
    | **Add-on** | ein programmierter Baustein mit eigener Logik, pro Installation hinzugefügt | Alter, Bundesland, Kontovervollständigung |
    | **Frage** | eine oder mehrere Fragen des gemeinsamen Fragenmodells (Entscheidung 9) | |
    | **Bewertung** | Sterne (1–5) oder eine Skala (z. B. 0–10 mit Beschriftungen) | Zufriedenheit, Weiterempfehlung |
    | **Info-Panel** | ein Container von Aspekten, die sich beim Antippen öffnen (heute „Allgemeine Infos“) | wer liest mit, Antwortzeit, Notrufnummern |
    | **Nachricht** | eine Chatblase; nicht im Abflug, wo es noch keinen Chat gibt | Begrüßung |

    - Ein Kernelement oder Add-on kommt **einmal pro Reise** vor; der Editor bietet bereits verwendete als „verwendet“ an.
    - **Pflicht**-Schritte (Benutzername und Passwort, Einwilligung) behalten ihren Platz und können nicht entfernt werden; sie sind mit einem Schloss und dem Wort „Pflicht“ markiert, nicht allein durch Farbe.
    - Die Anfrage kann nicht entfernt werden, darf sich aber innerhalb des Flugs verschieben.
    - Ohne Postleitzahl-Schritt wählt die Person die Beratungsstelle aus der Liste des Themas (Entscheidung 16 gilt für diesen Weg weiterhin).
    - Jeder Schritt trägt seinen eigenen Übersetzungsstand (geprüfte, maschinell übersetzte, fehlende Sprachen) und eine Aktion „mit KI übersetzen“.

25. **Routen führen auf eine Reise; die Themen dahinter sind ihre Ziele.**
    - Die **Registrierung** ist eine Route (`/registrierung`), nur für Mailberatung. Jedes Thema hat in der Registrierung **genau eine** Reise; wird ein Thema einer Reise zugeordnet, wird es aus der anderen herausgenommen.
    - Ein **Link** ist eine eigene Route: ein Name (das Label im Posteingang, Entscheidung 17), ein oder mehrere Themen und ein lesbarer Pfad (`/l/<name>`) neben dem geheimen Token.
    - Ein Thema, das keine Reise in die Registrierung führt, ist **nur per Link** erreichbar — das ersetzt den Schalter „in der Registrierung verborgen“ am Thema (Entscheidungen 15, 17). Ein Thema ganz ohne Route wird als Warnung angezeigt.
    - Live-Chat kann später eine eigene Registrierungsroute erhalten (`/live-registrierung`).

26. **Viele Reisen pro Gesprächstyp, frei mit Themen kombiniert.** Eine Reise ist nummeriert (`Journey #3`), kann benannt, dupliziert (nur Schritte, keine Routen) und gelöscht werden. Eine Installation beginnt mit einer mitgelieferten Reise pro Gesprächstyp; die der Mailberatung führt jedes Thema durch die Registrierung, was dem heutigen Verhalten entspricht.

27. **Wo bearbeitet wird.** Ein Bereich Reisen mit einer Kachel pro Gesprächstyp und derselbe Einstieg auf der Kachel jedes Gesprächstyps in Funktionszugriff (ersetzt den Dialog-Tab aus Entscheidung 19). Die Kachel zeigt den Flug, die Anzahl der Reisen und Ziele und die erreichten Themen.

28. **Name und Icon eines Gesprächstyps** (setzt Entscheidung 21 um). Die Plattform-Admins benennen jeden Typ in allen sieben Sprachen um und laden sein Icon als SVG in drei Varianten hoch: Outline 200, Outline 400, gefüllt. Gespeichert in der globalen Konfiguration. Nur die Plattform darf das ändern; das SVG wird vor dem Speichern auf Skripte, Event-Handler, externe Referenzen und Größe geprüft und nur über `<img>` angezeigt.

29. **Wem Reisen gehören: zuerst der Plattform, später Träger und Beratungsstelle** (Frank, 2026-11-18).
    - Ziel ist, dass auch Träger und Beratungsstelle Reisen besitzen können. Der erste Schritt wird nur auf Plattformebene getestet.
    - Die Speicherung hält von Anfang an einen Geltungsbereich pro Reise (`PLATFORM`, `TENANT`, `AGENCY`, wie für Module in Entscheidung 22), sodass die späteren Ebenen keine Migration brauchen.
    - **Was untere Ebenen ändern dürfen (am selben Tag präzisiert):** Über die normale Registrierung erhalten Träger und Beratungsstelle die **Reise der Plattform**, ausgewählt nach Thema. Sie dürfen nur **An Bord und Ankunft** ändern, nie den Check-in. Einen eigenen Check-in gibt es nur mit einem **eigenen Link oder einer eigenen Subdomain**.
    - Ihre Änderungen werden wie die Module aus Teil A aufgelöst: `Beratungsstelle ?? Träger ?? Plattform`, pro Plattform-Reise.

30. **Wann die Beratungsstelle feststeht** (Frank, 2026-11-18). Die Postleitzahl liefert oft mehrere Beratungsstellen. Die Beratungsstelle steht erst durch den Kernschritt **„Beratungsstelle wählen“** fest, oder früher durch einen eigenen Link oder eine eigene Subdomain. Ohne Postleitzahl (U25) zeigt der Schritt die **Liste der Beratungsstellen des Themas**, die es in der heutigen Registrierung nicht gibt und die gebaut werden muss. Der Schritt kann nicht entfernt werden; ein Link oder eine Subdomain, die eine Beratungsstelle vorauswählt, überspringt ihn. Weil die Beratungsstelle während des Check-ins unbekannt ist, kann im Check-in nichts von Träger oder Beratungsstelle abhängen — der Grund für Entscheidung 29.

31. **Begrüßung und Umfrage sind Bausteine** (Variante 3; beantwortet offene Frage 2 von Teil E). Das Gesprächsmodul aus Teil A wird zum Kernschritt **„Begrüßung der Beratungsstelle“** an Bord, aufgelöst als `Gruppe ?? Beratungsstelle ?? Träger ?? Plattform`. Ebenso **„Umfrage der Beratungsstelle“** bei der Ankunft. Die mitgelieferten Reisen platzieren beide; eine Reise darf eigene Schritte darum herum ergänzen. Die Textüberschreibungen des ersten Schnitts (ORISO-UserService#1680) bleiben als Inhalt dieser Schritte nutzbar.

32. **Funktionszugriff erlaubt Bausteine; die Reise platziert sie.** Schalter wie „Im Gespräch nach E-Mail fragen“ werden zu Berechtigungen („E-Mail-Baustein erlaubt“). Ob der Schritt vorkommt, entscheidet die Reise. Ein Schritt, dessen Baustein ausgeschaltet ist, bleibt in der Reise und wird übersprungen. Neue Berechtigung: **Der Träger erlaubt einer Beratungsstelle, An Bord und Ankunft selbst zu gestalten.**

33. **„Alternative Beratung vorschlagen“ und ein manueller Auslöser.** Ein neuer Kernschritt an Bord: Berater:innen lösen ihn im Drei-Punkte-Menü des Gesprächs aus, und eine Nachricht wird gesendet. Dafür gibt es einen neuen Auslöser **„von der Beratung ausgelöst“** (manuell), auch nutzbar für „Umfrage jetzt schicken“. Auslöser: an Bord *mit der Begrüßung · nach der ersten Antwort · manuell*; bei der Ankunft *beim Schließen · manuell*. Das beantwortet die offene Frage 1 von ADR-036.

34. **Ein Schritt = eine Chatnachricht** (ändert ADR-018 Entscheidungen 3 und 11). An Bord und bei der Ankunft ist jeder Schritt **ein eigenes persistiertes Ereignis**, beim Senden eingefroren. Ein Frageschritt mit zwei Fragen bleibt eine Nachricht. Im Check-in ist ein Schritt ein **Bildschirm**, keine Nachricht. Die Garantien aus ADR-018 bleiben pro Ereignis bestehen: eingefrorene Worte, Live-Zustand, Carimat als Darstellungsidentität.

35. **Fragetypen** (Frank, 2026-11-18).
    - Neu: Einfach- und Mehrfachauswahl können **„Etwas anderes …“** mit Freitext anbieten.
    - Neu: Eine **Skala** ist standardmäßig **−5 … +5**, die 0 beschriftet mit **„normal“**; die bearbeitende Person wählt eine Skala (−5 … +5, 0 … 10, 1 … 5), statt Zahlen einzutippen.
    - Zahleneingabe entfällt, außer für echte Zahlen wie das Alter.
    - Das **Info-Panel** bleibt eine eigene Schrittart mit Aspekten, die sich beim Antippen öffnen, getrennt vom Hinweis ohne Antwort: eine Nachricht statt einer Textwand oder fünf Nachrichten.

36. **Ein einziger Einstiegspunkt für die Regeln jeder Änderung** (Review vom 2026-11-18, ORISO-Admin#1566). Jede Änderung an einer Reise ist ein Befehl, der für einen Bearbeitungskontext (Ebene, ausgeschaltete Bausteine) von einer Funktion angewendet wird, die die geänderten Reisen oder eine benannte Ablehnung zurückgibt: *Phase einer höheren Ebene*, *nur Plattform*, *gegen die Regeln*. Kein Dialog ändert eine Reise selbst. Der Server wendet beim Speichern dieselben Regeln an (ORISO-UserService#1689). Regeln, die nur in Dialogen steckten, sind ins Modell gewandert: Schrittarten pro Phase, die Postleitzahl vor „Beratungsstelle wählen“ (verschoben oder wieder hinzugefügt), keine Registrierungsroute für einen Typ ohne eine solche.

37. **Änderungen unterer Ebenen sind Schichten** (macht Entscheidung 29 konkret). Ein Träger oder eine Beratungsstelle speichert pro Plattform-Reise nur die Phasen, die er oder sie bearbeiten darf, als `{journeyId, level, ownerId, phases}`. Was eine Ebene sieht, ist die Plattform-Reise mit der Träger-Schicht darüber und der Beratungsstellen-Schicht darüber, **jeweils eine ganze Phase**. Eine Phase, die auf das zurückgesetzt wird, was die Ebene erbt, fällt aus ihrer Schicht heraus. Aktionen an Reisen (anlegen, kopieren, löschen, umbenennen), Ziele und der Schalter für anonyme Umfragen bleiben bei der Plattform. Folge: Sobald ein Träger eine eigene An-Bord-Phase hat, erreichen ihn spätere Plattformänderungen an dieser Phase nicht; ein Zusammenführen pro Schritt ist eine spätere Verfeinerung.

38. **Die Version einer Frage folgt ihrer Bedeutung, nicht ihren Übersetzungen.** Bedeutung ist die deutsche Quelle von Beschriftung und Antworten (mit ihren IDs), der Typ, die Skala, `required` und „Etwas anderes …“; die Beschriftungen einer Skala zählen dazu, eine Sternbewertung hat keine. Fragen werden über ihre eigene ID schrittübergreifend verfolgt, sodass das Aufteilen eines Schritts ihre Historie erhält. Kopien einer Reise erhalten neue IDs für Schritte und Fragen, beginnend mit Version 1.

39. **Link-Adressen werden beim ersten Speichern festgelegt** und sind über alle Gesprächstypen eindeutig (ein `/l/`-Namensraum); das Umbenennen eines Links ändert keine veröffentlichte Adresse mehr. Themen, die gelöscht wurden, seit eine Reise gespeichert wurde, werden beim Laden der Reisen aus ihren Routen entfernt, und die bearbeitende Person wird informiert. Eine Themenvorauswahl, die nicht mehr erlaubt ist, wird verworfen, statt später zurückzukommen. Gruppen und die erste Live-Chat-Reise gelten auch ohne Route als erreichbar.

40. **Bearbeitungen sind sicher gegen verspätete Antworten und versehentliche Klicks.** Maschinelle Übersetzungen und Begriffsvorschläge werden über den Pfad jedes Felds angewendet und nur auf Felder, die sich seit der Anfrage nicht geändert haben; Antworten für ein entferntes Feld, einen entfernten Schritt oder eine Sprache, die die bearbeitende Person verlassen hat, werden verworfen. Das Schließen eines Dialogs mit Änderungen über Escape, das X oder einen Klick daneben fragt „Änderungen verwerfen?“; „Abbrechen“ verwirft ohne Nachfrage. Das Schließen eines verschachtelten Dialogs gibt den Fokus an das Element zurück, das ihn geöffnet hat.

41. **Der Check-in stellt eine Frage pro Bildschirm** (Frank, 2026-11-20; feste Regel). Wie viele Fragen ein Schritt auch hat, der Check-in zeigt sie einzeln, wie ein Fragebogen-Tool. Eine Antwort mit einem einzigen Antippen (eine Auswahlkarte, ein Stern) geht von selbst weiter; die nächste Frage gleitet von rechts herein, und „Zurück“ oder ein Wischen nach rechts geht zurück, um eine Antwort zu ändern. Im Check-in scrollt nichts, weder auf dem Desktop noch auf einem 390-px-Smartphone. Der nächste Teil der Registrierung (ihr „Weiter“ und der nächste Schritt des Steppers) wird erst aktiv, wenn jede erforderliche Frage des Schritts beantwortet ist. Hinweise wandern mit der Frage, vor der sie stehen. Im Chat (Flug, Ankunft) behält ein Schritt alle seine Fragen in einer Karte. Frontend: `JourneyQuestionPager` (ORISO-Frontend#2417).

42. **Die Erstantwort kommt aus der An-Bord-Phase der Reise** (Frank, 2026-11-24; ORISO-Admin#1660). Eine Änderung der Reise muss ändern, was die ratsuchende Person erhält; bisher wurde die An-Bord-Phase im Editor angezeigt, die Erstantwort kam aber weiterhin aus den separaten Begrüßungsseiten.
    - UserService löst die wirksame `AGENCY_COUNSELLING`-Reise für Thema und Beratungsstelle der Anfrage auf (Plattform-Reise mit den Träger- und Beratungsstellen-Schichten aus Entscheidung 37) und baut aus ihren An-Bord-Schritten, in ihrer Reihenfolge, eine Nutzlast der Version 2 (Entscheidung 8). Schritte mit dem Auslöser *mit der Begrüßung* (oder ohne Auslöser) kommen in die Erstantwort; Schritte mit *nach der ersten Antwort* und *manuell* nicht.
    - Der Kernschritt „Begrüßung der Beratungsstelle“ (Entscheidung 31) liefert die Abschnitte der heutigen Erstantwort: den wie bisher aufgelösten Begrüßungstext (Beratungsstelle ?? Träger ?? Plattform), „Wer liest mit“, die Notrufnummern, den freien Hinweis und den Abschluss, jeweils als Nachrichten- oder Panel-Abschnitt. Der E-Mail-Baustein wird zum festen E-Mail-Modul und behält seine Erklärung. Die Einladung zum zweiten Faktor wird nicht gesendet, wie in Version 1 (Frank, 2026-10-14). Linkziele (Datenschutz, Impressum, von der bearbeitenden Person geschriebene Links) werden als `links` neben dem reinen Text mitgegeben, sodass das Frontend sie als Links darstellt.
    - Ein `panel`-Schritt liefert einen Panel-Abschnitt pro Aspekt (Titel, Text, geöffnet oder eingeklappt, Sicherheitsflag bleibt erhalten); ein `message`-Schritt liefert einen Nachrichtenabschnitt.
    - Wird „Begrüßung der Beratungsstelle“ entfernt und ein eigenes Panel hinzugefügt, ersetzt das die Begrüßung. Das ist der Demo-Weg des Editors: ein Panel anlegen, in die An-Bord-Phase ziehen, die alte Begrüßung entfernen, speichern.
    - **Ein Thema, das keine gespeicherte Reise erreicht, behält die heutige Nutzlast der Version 1, Byte für Byte.** Ebenso eine An-Bord-Phase, die nichts Eigenes sendet (fehlend, leer oder nur mit Schritten eines späteren Schnitts), und jeder Fehler beim Aufbau: Version 1 ist die bessere Erstantwort als eine, die nur die Notrufnummern enthält. Version 1 bleibt das Format, bis jede Installation eine Reise hat.
    - **Die Notrufnummern der Plattform werden immer gesendet** (ändert Entscheidung 6 für die Erstantwort). Geprüft wird der Inhalt, nicht das Sicherheitsflag: Sofern nicht bereits ein Sicherheitsabschnitt den Notfalltext der Plattform enthält, wird das Notfall-Panel der Plattform vor der ersten optionalen Aktion (E-Mail, Abschluss) eingefügt, wie in ADR-018. Ein eigenes Sicherheits-Panel („Ruf uns an“) oder der Abschnitt „keine personenbezogenen Daten senden“ ersetzt die Nummern daher nie; es ergänzt sie. Die Warnung des Editors bleibt; sie sagt der bearbeitenden Person, dass die Plattform ihre Nummern ergänzt. Tests schlagen fehl, wenn sich eine Erstantwort ohne die Notrufnummern der Plattform bauen lässt, einschließlich des teilweisen Entfernens (nur „keine personenbezogenen Daten“ behalten).
    - **Bekannte Einschränkung: Speichern macht die Reise live.** Reisen haben keinen Entwurfszustand (Speicherung, Entscheidung 22); die nächste Registrierung nach dem Speichern verwendet die neuen Schritte. Solange es keinen Entwurf gibt, ändern Demos und Versuche auf Dev nur die Reise des U25-Demo-Themas „[U25] Suizidprävention“.
    - Das Frontend stellt Version 2 im Gespräch mit `ErstantwortModuleSequence` dar; ein Schritt bleibt eine Nachricht (Entscheidung 34), sobald die Ereignisse pro Schritt gebaut sind, bis dahin ist die ganze An-Bord-Phase ein eingefrorenes Ereignis wie in ADR-018.
    - Bevor eine alte Begrüßungs- oder Erstantwortseite im Admin entfernt wird, erhält jedes Feld darauf einen benannten neuen Ort (einen Schritt, ein Panel oder eine Einstellung). Ein Feld ohne neues Zuhause behält seine Seite.

**Offene Fragen von Teil E**

1. ~~Gibt es Reisen nur pro Installation?~~ Entschieden in Entscheidung 29.
2. ~~Auflösung der Begrüßung?~~ Entschieden in Entscheidung 31 (Variante 3).
3. Welche Add-ons gibt es zum Start? Frank hat am 2026-11-18 „Alter,“ geantwortet; ob das nur das Alter meint oder die Liste abgeschnitten wurde, ist noch zu bestätigen.
4. Endgültige Wortwahl (Flug- oder Hotel-Set, Untertitel) — Frank.
5. Der separate Bereich Reisen neben Funktionszugriff: Vorschlag ist, dass Funktionszugriff der einzige Ort ist und der Bereich nur in Storybook bleibt — Franks Bestätigung steht aus.
6. Wiederverwendung über Ebenen hinweg (Schritte und Umfragen zwischen Trägern und Beratungsstellen teilen): siehe die Ideen im Lieferplan.

### D. Speicherung

22. **Module und Fragen werden in UserService gespeichert.**
    - Module: eine Zeile pro (Geltungsbereich, Geltungsbereich-ID, Gesprächstyp) mit versioniertem JSON, neben `erstantwort_text_override`.
    - Geltungsbereiche: `PLATFORM`, `TENANT`, `AGENCY`, `CONVERSATION`.
    - Migration, damit nichts verloren geht, was eine bearbeitende Person gespeichert hat:
      - Die Textüberschreibungszeilen aus dem ersten Schnitt für Plattform und Beratungsstelle werden zu einem `AGENCY_COUNSELLING`-Modul auf der passenden Ebene.
      - Träger-Inhalte in TenantService `content.erstantwort*` werden auf dieselbe Weise migriert.
      - Begrüßungstexte und Regeln von Gruppen (`hintMessageTranslations`, `groupChatRulesTranslations`) werden zu `SELF_HELP`-Modulen auf Gesprächsebene: eine Nachricht plus ein Panel „Regeln“.
    - Fragedefinitionen sind Teil des Modul-JSON.
    - Antworten kommen in eine eigene Tabelle mit dem Schlüssel aus Gespräch (leer bei einer anonymen Umfrage), Frage-ID und Frageversion.
    - **Reisen** (Teil E): eine Zeile pro (Geltungsbereich, Geltungsbereich-ID, Reise-ID) mit versioniertem JSON. Eine `PLATFORM`-Zeile enthält die ganze Reise; `TENANT`- und `AGENCY`-Zeilen enthalten die Schicht aus Entscheidung 37 (die Phasen, die diese Ebene geändert hat). Schreibvorgänge tragen die gelesene Version und werden mit 409 abgelehnt, wenn zwischenzeitlich jemand anderes gespeichert hat. IDs von Reisen, Schritten und Fragen sowie Link-Slugs vergibt der Server (ORISO-UserService#1689). Registrierungsantworten werden clientseitig gehalten, bis die Registrierung abgeschlossen ist, und dann mit der Anfrage für die zugeordnete Beratungsstelle gespeichert (Entscheidung 11).

## Folgen

- **Die zurückgehaltenen PRs für Überschreibungen auf Plattform- und Beratungsstellenebene werden zusammen mit dem Builder als ein PR-Set zusammengeführt** (Frank, 2026-11-16). Ihre Speicherung, Zugriffsprüfungen (`AdminScope`) und ihr Übersetzungsablauf werden wiederverwendet; ihre Editoren mit festen Plätzen werden durch den Konfigurator ersetzt.
- **Storybook zuerst, in dieser Reihenfolge:**
  1. der gemeinsame Konfigurator: Kachel mit zwei Feldern, Dialog, Abschnittsliste, die vier Arten, Frageneditor, Zurücksetzen auf Prototyp, Sicherheitswarnung und ein Tab „Registrierung pro Thema“ (Stand auf Dev: nur Postleitzahl) — Desktop und Mobil;
  2. die Frontend-Komponente `ErstantwortSequence`, die Nutzlasten der Version 2 einschließlich eines Frageblocks darstellt;
  3. der Einstellungsdialog für Gruppen mit dem gemeinsamen Konfigurator.

  Die Backend-Arbeit beginnt, nachdem Frank die Stories freigegeben hat.
- **Die Registrierung wird in Schnitten gebaut.**
  1. Postleitzahl an/aus pro Thema auf Plattformebene. Braucht ein Feld am Thema und hängt daher von der Arbeit an Themenvorgaben ab, Branch `feat/topic-defaults-seed-override`.
  2. Stepper-Design.
  3. Registrierung als Zeitpunkt 1 im gemeinsamen Konfigurator.
  4. Geheime Links für Mailberatung (angelegt von Admins von Plattform, Träger und Beratungsstelle; Posteingangs-Label pro Link; Themen in der normalen Registrierung verborgen).
  5. Namen und Icons der Gesprächstypen.
  6. Ebenen Träger / Beratungsstelle nach den Subdomains.
- **Übersetzung:**
  - Der Admin verwendet den Übersetzungs-Endpunkt des TenantService.
  - Admins, die nur für eine Beratungsstelle zuständig sind, können ihn nicht aufrufen (`AUTHORIZATION_UPDATE_TENANT`). Sie veröffentlichen unübersetzt, und fehlende Sprachen fallen zurück wie in ADR-018 Entscheidung 8.
  - Das Frontend behält seinen bestehenden Übersetzungsweg für Gruppeninhalte, bis beide vereinheitlicht sind.
- **Garantie für die Erstantwort wiederhergestellt** (Entscheidung 42):
  - ADR-018 garantierte, dass jede ratsuchende Person Notrufnummern sieht. Entscheidung 6 hat das aufgegeben; Entscheidung 42 bringt es für die Erstantwort zurück: Das Notfall-Panel der Plattform wird immer dann ergänzt, wenn kein Sicherheitsabschnitt den Notfalltext der Plattform enthält.
  - Für andere Module (Begrüßungstexte von Gruppen, Umfragen) gilt die Garantie weiterhin nur, solange die bearbeitende Person den Abschnitt behält; die Kontrollen dort sind die Warnung (Entscheidung 6) und die Audit-Spalten (`updated_by`, `update_date`).
  - Der DSFA-Transparenzeintrag muss das festhalten.
- **ORISO-Frontend#825** (clientseitiger Auslöser ohne Server-Ereignis) muss das aufgelöste Modul lesen oder stillgelegt werden.

## Offene Fragen

1. ~~**Auslöser der Nachbefragung:**~~ Entschieden in Entscheidung 33 (beim Schließen oder manuell durch Berater:innen). Ursprüngliche Frage: beim Schließen des Gesprächs, nach N Tagen ohne Nachrichten, von Berater:innen von Hand gesendet oder alle drei?
2. **Live-Chat:** Braucht der Live-Chat doch eine Gesprächsebene, z. B. pro Live-Chat-Slot?
3. **Registrierungsantworten:** Wie werden die heutigen `session_data` (Alter, Bundesland) und `session.postcode` in Antworten mit Frage-ID und Version migriert? Welche Live-Installationen verlangen heute Alter oder Bundesland?
4. **Link für Berater:innen in der Mailberatung:** Heute gibt es ihn nur für den Live-Chat. Den Umfang mit dem Entwurf zur Direkteinladung (ADR-033) abstimmen.

## Verworfen

- **Den festen Katalog behalten und Schalter pro Baustein ergänzen.** Deckt „die Krisenhotline ausblenden“ ab, aber keine eigenen Abschnitte, keine Reihenfolge und keine Formate pro Typ.
- **Vererbung pro Abschnitt über Ebenen hinweg** (eine Beratungsstelle ändert ein Panel und erbt den Rest). Jedes Modul wäre eine Zusammenführung aus bis zu fünf Quellen, und keine bearbeitende Person könnte sehen, was tatsächlich gesendet wird.
- **Ein Modul für alle Gesprächstypen mit Typfiltern pro Abschnitt.** Schwerer zu lesen als eine kurze Liste pro Typ, und interne Gruppen bräuchten einen Sonderfall „alles aus“.
- **Getrennte Fragemechanismen für Registrierung, Erstantwort und Umfrage.** Drei Editoren, drei Antwortspeicher, drei DSFA-Einträge für denselben Vorgang, einer Person eine Frage zu stellen.
- **Konfiguration nur im Admin.** Sie würde den Begrüßungstext und die Regeln pro Gruppe verwerfen, die Berater:innen bereits im Frontend schreiben.
