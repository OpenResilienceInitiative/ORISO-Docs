# Lieferplan zu ADR-036: Gesprächsmodule, Fragen, Registrierungsreisen

Arbeitsplan für [ADR-036](./ADR-036-configurable-conversation-modules-and-one-question-model.md).
Er ist die Übergabefläche: Alle (eine Person, Claude Code, Codex) können
von hier aus auf einer anderen Maschine weitermachen. Stand ist der **2026-11-18**.

## Hier weitermachen

1. Diese Datei lesen, dann ADR-036.
2. **Franks Review vom 2026-11-17** und **die Reisen-Runde vom
   2026-11-18** unten lesen. Der Registrierungsteil ist jetzt als Reisen
   entworfen (ADR-036 Teil E, vorgeschlagen); Frank entscheidet über Teil E vor der Backend-Arbeit.
3. Die vier Entwurfs-Branches auschecken (Tabelle unten). Nichts ist zusammengeführt, nichts
   ist deployt.
4. Die beiden Storybooks starten (Befehle unten), um den aktuellen Stand zu sehen.

## Wo alles liegt

| Repo | Branch | Entwurfs-PR | Was er enthält |
|---|---|---|---|
| ORISO-Docs | `docs/adr-035-configurable-first-reply` | OpenResilienceInitiative/ORISO-Docs#273 | ADR-036 (angenommen am 2026-11-17) und dieser Plan |
| ORISO-Admin | `feat/platform-greeting-tab` | OpenResilienceInitiative/ORISO-Admin#1551 | Begrüßungs-Tabs für Plattform und Beratungsstelle (erster Schnitt) + Prototyp des Gesprächsmodul-Konfigurators + Screenshots |
| ORISO-UserService | `feat/platform-greeting-override` | OpenResilienceInitiative/ORISO-UserService#1680 | Speicherung und API der Textüberschreibungen für Plattform und Beratungsstelle (erster Schnitt) |
| ORISO-Frontend | `feat/erstantwort-v2-sections` | OpenResilienceInitiative/ORISO-Frontend#2315 | Darstellung der Erstantwort in Version 2 mit einem Frageblock + Screenshots |

Alle vier PRs sind Entwürfe und gehören zusammen. Sie sind ein PR-Set und landen
mit dem Builder (ADR-036 „Folgen“). Sammel-Issues:
OpenResilienceInitiative/ORISO-Frontend#824 (Erstantwort-Epic) und
OpenResilienceInitiative/ORISO-Admin#601 (Editor für Beratungsstellen).

**Für Entwicklerinnen und Entwickler — lokal ausführen (überspringen, wenn nur der Stand gebraucht wird):**

```text
# Admin Storybook (journeys + configurator)
cd ORISO-Admin && git switch feat/platform-greeting-tab && npm ci && npm run storybook -- -p 6233
open http://localhost:6233/?path=/story/settings-journeys--journeys-of-mailberatung
open http://localhost:6233/?path=/story/settings-funktionszugriff-journeys--on-every-tile

# Frontend Storybook (what the advice seeker sees)
cd ORISO-Frontend && git switch feat/erstantwort-v2-sections && npm ci --legacy-peer-deps && npm run storybook -- -p 6234
open http://localhost:6234/?path=/story/components-chat-erstantwort-module--with-question-block

Node 22 for both. Story ids: settings-journeys--* (Admin, 22 stories), settings-funktionszugriff-journeys--*
(Admin, 2), settings-conversation-modules--* (Admin, 8),
components-chat-erstantwort-module--* (Frontend, 9 stories).
Screenshots: ORISO-Admin docs/storybook/issue-601-conversation-modules/,
ORISO-Frontend docs/storybook/issue-824-erstantwort-v2/ (desktop + 390 px mobile).
```

## Was gebaut ist (nur Storybook)

| Teil | Stand |
|---|---|
| Admin: eine Kachel pro Gesprächstyp mit „Begrüßung“ und „Abschließende Fragen“ | ✅ Prototyp, nur lokaler Zustand |
| Admin: Konfigurator-Dialog (Nachricht, Panel, festes Modul, Frageblock; umsortieren, entfernen, Sicherheitswarnung, auf Prototyp zurücksetzen) | ✅ Prototyp |
| Admin: Frageneditor (Freitext, Einfachauswahl als Radio oder Dropdown, Mehrfachauswahl, Hinweis; erforderlich pro Frage; Versionssprung beim Veröffentlichen) | ✅ Prototyp |
| Admin: Tab „Registrierung pro Thema“ (Postleitzahl an/aus und „nur per Link“ pro Thema) | ✅ Prototyp, **durch Reisen abgelöst** |
| Admin: **Reisen** — Kachel pro Gesprächstyp, Reisen-Dialog, Phasen mit Schritten (Ziehen, Tastatur, Pflichtschritte, Kern/Add-on/Frage/Bewertung/Info-Panel/Nachricht hinzufügen), Schrittdialog mit Übersetzungsstand und KI, Ziele mit Routen und Links pro Thema | ✅ Prototyp, nur lokaler Zustand (2026-11-18) |
| Admin: **Name und Icon pro Gesprächstyp** (7 Sprachen, SVG Outline 200/400/gefüllt, nur Plattform) | ✅ Prototyp, nur lokaler Zustand (2026-11-18) |
| Admin: Reisen-Einstieg auf den Funktionszugriff-Kacheln (Slot `renderJourneys`) | ✅ nur Story, nicht in die Seite eingebunden |
| Frontend: Parser und Renderer für Nutzlasten der Version 2, Frageblock, Auslöser „nach der ersten Antwort“ | ✅ Storybook, nicht in den Chat eingebunden |
| UserService: Textüberschreibungen für Plattform und Beratungsstelle (erster Schnitt, feste Plätze) | ✅ Code + Tests, wird durch die Modulspeicherung ersetzt |
| Speicherung von Modulen und Antworten, Einbindung ins Menü, Einbindung in den Chat, geheime Links | 💤 nicht begonnen |

## Franks Review, 2026-11-17

Insgesamt ist die Arbeit gut durchdacht. Die Schwächen:

1. **Links fehlen.** In der Mailberatung kann noch kein Link angelegt werden,
   daher können Fragen nicht an einen Link gehängt werden.
2. **Zu grob.** Heute gibt es eine Begrüßung und eine Menge abschließender Fragen
   pro Gesprächstyp. Sie lassen sich nicht **pro Thema** festlegen.
3. **Die Sichtbarkeit von Themen fehlt dort, wo sie hingehört.** Welche Themen in der
   Registrierung erscheinen (zum Beispiel: U25 Suizidprävention nicht), sollte in
   *Funktionszugriff → Mailberatung* als Sichtbarkeitseinstellung festgelegt werden.
4. **Die Postleitzahl ist ein fest eingebauter Schalter.** „Nach Postleitzahl fragen“ (und ähnliche
   Vorgaben wie „E-Mail erlauben“) sollten **Module** in der Reise sein, keine
   festen Schalter. Modulares Denken erlaubt es, die Nutzerreise jedes Themas
   zu individualisieren.
5. **Als Nutzerreise denken und zeigen.** Die Registrierungslogik ist eine Reise
   aus Sicht der ratsuchenden Person; die bearbeitende Person sollte diese Reise sehen und gestalten,
   idealerweise visualisiert. Im Prototyp sitzt der Registrierungs-Tab merkwürdig am
   Ende des Begrüßungsdialogs.

### Zielform (Franks Worte, in einen Ablauf übertragen)

1. **Mailberatung** öffnen.
2. Auswählen, **welche Themen in der Registrierung erscheinen** (und welche nur
   per Link erreichbar sind).
3. Ein Thema öffnen und auswählen, **welchen Fragenkatalog** es lädt.
4. Innerhalb der Reise sind die Standardschritte (Postleitzahl, E-Mail erlaubt, …)
   **Module** wie alle anderen, in Reihenfolge platziert.
5. Begrüßung und abschließende Fragen lassen sich ebenfalls **pro Thema** festlegen.
6. **Links:** einen Link anlegen, sein(e) Thema/Themen wählen, einen Fragenkatalog anhängen,
   das Posteingangs-Label festlegen.

```mermaid
flowchart LR
  subgraph Admin["Admin: Funktionszugriff → Mailberatung"]
    V[Topic visibility<br/>official · link only · hidden]
    T[Topic]
    C[Question catalogue<br/>reusable]
    J[Journey modules in order<br/>postcode · e-mail allowed · questions · account]
    G[Greeting + closing questions<br/>per topic]
    L[Secret link<br/>topics · catalogue · inbox label]
  end
  V --> T --> C --> J
  T --> G
  L --> T
  L --> C
  subgraph Seeker["Advice seeker journey"]
    S1[Entry: official page or link] --> S2[Topic] --> S3[Journey modules] --> S4[Account] --> S5[Enquiry] --> S6[Greeting with question block] --> S7[Closing survey]
  end
  J -. drives .-> S3
  G -. drives .-> S6
```

### Reisen-Runde, 2026-11-18

Franks Skizze (`paths`) hat die Neugestaltung der Registrierung zu **Reisen** gemacht:
drei Phasen, benannt nach einem Flug (Abflug, Flug, Ankunft), Schritte in
jeder Phase, Routen (Registrierung oder eigener Link), die auf eine Reise führen, und
Themen als ihre Ziele. Festgehalten als ADR-036 Teil E (vorgeschlagen). Am selben Tag im
Admin-Storybook gebaut.

Franks Rückmeldung zum ersten Build und was sich geändert hat:

1. **Zu viele weiße Kästen.** Alles ist jetzt eine Kontur auf der Fläche, auf der es
   sitzt; nur ein ausgewählter Zustand ist gefüllt.
2. **Die Mailberatungs-Kachel sagte zu wenig.** Die Kachel zeichnet jetzt den Flug
   (Abflug → Flug → Ankunft → Ziele), zeigt die Anzahl der
   Reisen und Ziele, die erreichten Themen (Registrierung oder Link) und
   einen Satz dazu, was eine Reise ist und was ihre Bearbeitung bedeutet.
3. **Reisekarten.** Jede Phasenkachel listet ihre Schritte (Pflichtschritte mit einem
   Schloss); die Ziel-Kachel listet den Routenpfad und die Themen.
4. **Ziele waren schwer zu bedienen.** Routen sitzen jetzt oben als Schaltflächen
   (`/registrierung`, jeder Link, „Link erstellen“); darunter eine Zeile pro Thema
   mit einem `/registrierung`-Schalter und „einen Link für dieses Thema erstellen“, was
   den Link nach dem Thema benennt und zu ihm springt.
5. **Neue Aufgabe: Gesprächstypen umbenennen und ihre Icons hochladen** (siehe
   Checkpoints). Gebaut als reiner Plattform-Dialog auf jeder Kachel.

### Entscheidungen vom 2026-11-18, zweite Runde

Festgehalten als ADR-036 Teil E Entscheidungen 23 (Wortwahl), 29–35 und die Änderung an
ADR-018; am selben Tag im Admin-Storybook gebaut (Stories 13–36).

| # | Entscheidung | Im Prototyp |
|---|---|---|
| 1 | „Reise“; Check-in · An Bord · Ankunft mit Untertiteln; Hotel-Set als Alternative; Flugzeug-Icons bleiben; endgültige Wortwahl liegt bei Frank | alle deutschen Texte |
| 2 | Beratungsstelle steht nur durch „Beratungsstelle wählen“ fest (oder durch eigenen Link/eigene Subdomain); ohne Postleitzahl: Liste der Beratungsstellen des Themas | Kernschritt, nicht entfernbar; Hinweis im Check-in |
| 3 | Untere Ebenen erhalten über die Registrierung die Reise der Plattform; sie ändern nur An Bord und Ankunft | Prop `level`; Check-in-Kachel unterhalb der Plattform gesperrt |
| 4 | Begrüßung und Umfrage der Beratungsstelle als Kernschritte (Variante 3) | mitgelieferte Reisen verwenden sie |
| 5 | Funktionszugriff erlaubt Bausteine; der Träger erlaubt einer Beratungsstelle, An Bord/Ankunft zu gestalten | Prop `blocked`; übersprungene Schritte markiert; neue Träger-Berechtigung nur im ADR |
| 6 | „Alternative Beratung vorschlagen“ + manueller Auslöser | Kernschritt, fester manueller Auslöser; Ankunft: beim Schließen oder manuell |
| 7 | Ein Schritt = eine Chatnachricht (ADR-018 geändert); Check-in-Schritt = Bildschirm | Schrittbeschriftung „Schritt n · Nachricht/Bildschirm“ |
| 8 | „Etwas anderes …“; Skala −5 … +5 mit 0 = „normal“; keine Zahlenfelder außer für echte Zahlen; Info-Panel getrennt vom Hinweis | Frageneditor, Skalen-Voreinstellungen |
| 9 | Funktionszugriff als einziger Ort | **Entscheidung von Frank steht aus** |

### Durchgang durch einen Anwendungsfall: Ein Träger erweitert An Bord und Ankunft

Der Sinn dieses Durchgangs ist die Reihenfolge, in der Dinge bekannt werden. Sie
ist die Quelle der meisten zu erwartenden Fehler.

1. Die **Plattform** behält *Reise #1 Standard* für die Mailberatung: Check-in Thema →
   Postleitzahl → Beratungsstelle wählen → Benutzername → Einwilligung → E-Mail; an Bord
   Anfrage → Begrüßung der Beratungsstelle → andere Beratung vorschlagen; Ankunft
   Umfrage der Beratungsstelle. Bei allen Themen außer U25 führt `/registrierung` hierher.
2. **Träger „Caritas Köln“** öffnet Funktionszugriff → Mailberatung → Reisen.
   Er sieht Reise #1 mit gesperrtem Check-in („Kommt von der Plattform“). An
   Bord ergänzt er nach der Begrüßung ein Info-Panel „Unsere Angebote vor Ort“
   und nach der ersten Antwort eine Frage „Wie haben Sie von uns erfahren?“. Bei der
   Ankunft ergänzt er eine Bewertung „Wie geht es Ihnen jetzt?“ (−5 … +5). Das wird
   als Fassung von Caritas Köln für Reise #1 gespeichert (Geltungsbereich `TENANT`).
3. **Caritas Köln erlaubt ihrer Beratungsstelle A**, An Bord und Ankunft zu gestalten
   (Entscheidung 32). Beratungsstelle A ergänzt eine eigene Umfrage; Beratungsstelle B nicht.
4. **Eine ratsuchende Person** registriert sich über `/registrierung`, Thema Sucht, Postleitzahl
   50667. Die Postleitzahl liefert drei Beratungsstellen, zwei davon von Caritas Köln. Bis
   „Beratungsstelle wählen“ darf nichts Trägerspezifisches erscheinen — der Check-in gehört
   der Plattform. Die Person wählt Beratungsstelle A.
5. **An Bord** wird pro Schrittblock als `centre A ?? Caritas Köln ?? platform` aufgelöst:
   Anfrage, Begrüßung von Beratungsstelle A (ihr Modul, Entscheidung 31), das Info-Panel von
   Caritas Köln, andere Beratung vorschlagen. Jedes ist eine Chatnachricht, beim
   Senden eingefroren (Entscheidung 34). Die Frage kommt nach der ersten Antwort der beratenden Person.
6. **Ankunft** beim Schließen: die Umfrage von Beratungsstelle A. Eine Person bei Beratungsstelle B erhält die Bewertung von Caritas
   Köln plus die Plattform-Umfrage der Beratungsstelle.

Grenzfälle zum Testen (jeder ein wahrscheinlicher Fehler):

- Das Thema wandert auf der Plattform von Reise #1 zu Reise #2: Was passiert mit
  den Änderungen von Caritas Köln an Reise #1? Vorschlag: Änderungen unterer Ebenen hängen an der
  Plattform-Reise; verlässt ein Thema sie, wird der Träger informiert, und sein Thema
  fällt auf die neue Plattform-Reise zurück, bis er dort seine Änderungen ergänzt.
- Fallübergabe an eine Beratungsstelle eines anderen Trägers mitten im Gespräch: Bereits gesendete Nachrichten
  bleiben eingefroren; noch ausstehende Schritte (Frage nach der ersten Antwort,
  Ankunft) werden beim Senden nach der **aktuellen** Beratungsstelle aufgelöst.
- Beratungsstelle A verliert die Berechtigung zum Gestalten: Ihre Schritte werden nicht mehr gesendet, die
  gespeicherte Fassung bleibt erhalten (wie ein übersprungener Schritt, Entscheidung 32).
- Funktionszugriff schaltet den E-Mail-Baustein für Caritas Köln aus, während der
  Plattform-Check-in den E-Mail-Schritt enthält: Der Schritt wird für ihre Beratungsstellen übersprungen —
  aber der Check-in läuft, bevor die Beratungsstelle bekannt ist, daher kann diese Berechtigung erst
  nach „Beratungsstelle wählen“ wirken. Check-in-Schritte danach müssen sie lesen.
- Ein Link mit vorausgewählter Beratungsstelle überspringt „Beratungsstelle wählen“; der Träger
  ist ab dem ersten Bildschirm bekannt.

### Am 2026-11-18 beantwortete Fragen, dritte Runde

- **U25 in der Registrierung mit eigenen Fragen.** Eine Reise kann über die Registrierung *und* über einen eigenen Link erreicht werden (Story `u25-registration-and-link`). Eine neue Reise ist nur nötig, wenn Registrierung und Link Unterschiedliches fragen sollen. Weitere Themen können sich derselben Reise anschließen.
- **Beim Prüfen gefunden:** Die Registrierung kennt die Reise erst, wenn das Thema gewählt ist. Schritte vor „Thema wählen“ in einer Reise der Registrierung können daher nur für ihre Links laufen; der Check-in warnt jetzt davor (Story `step-before-topic`).
- **Ein Frageschritt stellt alle seine Fragen auf einmal** — ein Bildschirm im Check-in, eine Nachricht an Bord. Um Frage für Frage zu fragen, wird er aufgeteilt („In n einzelne Schritte aufteilen“, Story `split-into-steps`).
- **Sprachen im Schrittdialog:** alle sieben nebeneinander mit ihrem Stand; das Original unter jedem Feld; ein einzelnes Feld übersetzen; „Zurück zum Original“; ein maschinell erstellter Text ist markiert, das Original erscheint beim Darüberfahren. Wird andernorts übernommen, sobald es sich bewährt hat.

### Vierte Runde vom 2026-11-18 (gebaut)

- **„Thema wählen“ ist ein Pflichtschritt und immer der erste** (ersetzt die Warnung vor dem Thema). Nichts kann davor platziert oder verschoben werden. Eine Reise, die nur über Links mit je einem Thema erreicht wird, kann das Thema über das Menü des Schritts vorauswählen; das Hinzufügen einer Registrierungsroute lässt den Bildschirm wieder fragen.
- **Plus-Linie zwischen Schritten** fügt beim Darüberfahren oder Fokussieren genau dort einen Schritt ein; vor dem Thema gibt es keine.
- **Das Entfernen der Postleitzahl fragt zuerst nach** und sagt, dass die Person dann aus den Beratungsstellen des Themas wählt; die dauerhaften Hinweise im Check-in sind entfallen. „Wann die Beratungsstelle feststeht“ steht jetzt im Steckbrief von „Beratungsstelle wählen“.
- **Antworten und Fragen** haben Auf/Ab neben Entfernen, die Bedienelemente mittig am Feld, mehr Abstand zwischen Antworten.
- **Steckbrief („Steckbrief für Redaktionen“)** an jedem Baustein: Beschreibung für Redaktionen (neben der für Ratsuchende), Ziel, Autor, Zielgruppen, Schlagwörter. Eine Suche darüber existiert im Modell (`matchesSearch`) für die kommende Bibliothek.

### Fünfte Runde vom 2026-11-18 (gebaut)

- **Alle Dialoge behalten Kopfzeile und Schaltflächen auf kleinen Bildschirmen** (Modal `scrollableBody`); geprüft bei 1280×720 und 390×700.
- **Plus-Linie** zwischen Schritten in Grau; die Schritte rücken beim Darüberfahren auseinander; der Dialog zum Hinzufügen eines Schritts zoomt vom Klickpunkt aus herein.
- **Die maschinelle Übersetzung ist an die echte Form des Endpunkts angebunden**: ein gebündelter `POST /tenantadmin/translate` (gespeicherter OpenRouter- oder Mistral-Schlüssel) pro Schritt, pro Feld und für Namen von Gesprächstypen, mit den bestehenden verständlichen Fehlermeldungen. Für die Einbindung in die Seite: `adminTranslator` nur dort übergeben, wo der Admin ihn aufrufen darf (Admins, die nur für eine Beratungsstelle zuständig sind, dürfen es nicht, siehe Folgen).
- **Suchbegriffe pro Sprache** in einem Dialog „Steckbrief und Suchbegriffe“ (Schrittmenü); der Schritt zeigt eine Sprachmarke und eine Suchmarke (✓, wenn jede Sprache ≥ 3 Begriffe hat). Deutsche Begriffe werden in einem Aufruf in alle Sprachen übersetzt; Vorschläge pro Sprache brauchen einen neuen Endpunkt — **ORISO-Admin#1562** (Sub-Issue von #1419) deckt das ab, zusammen mit denselben Suchbegriffen für **Themen**, die heute im Frontend fest codiert sind (`topicSearchRelatedTerms.ts`).

### Review und Fundament vom 2026-11-18 (gebaut)

Frank bat darum, vor jedem Deployment alles zu reviewen. Ein unabhängiges Review des Reisen-Codes fand Lücken, die keine Story abdeckte. Sie werden im Epic **ORISO-Admin#1565** mit Sub-Issues verfolgt, und der Admin-Teil ist gebaut:

| Sub-Issue | Was | Stand |
| --- | --- | --- |
| ORISO-Admin#1566 | Ein Regeleintrag pro Ebene; Änderungen von Träger/Beratungsstelle als Schichten (Entscheidungen 36, 37) | gebaut, Tests pro Ebene |
| ORISO-Admin#1567 | Vor dem Verwerfen nachfragen; Fokus kehrt zurück; Sprach-Tabs per Tastatur | gebaut |
| ORISO-Admin#1568 | Versionen folgen der Bedeutung, nicht den Übersetzungen (Entscheidung 38) | gebaut |
| ORISO-Admin#1569 | Verspätete Übersetzungs-/Vorschlagsantworten überschreiben nie neuere Bearbeitungen (Entscheidung 40) | gebaut |
| ORISO-Admin#1570 | Gelöschte Themen entfernt, feste Link-Adressen, Vorauswahl, Erreichbarkeit (Entscheidung 39) | gebaut |
| ORISO-Admin#1571 | Speicher-Schnittstelle und Einbindung in Funktionszugriff | Speicher-Port und HTTP-Adapter gebaut; Einbindung in die Seite offen |
| ORISO-UserService#1689 | Reisen pro Geltungsbereich mit Versionsprüfung speichern | gebaut in ORISO-UserService#1700 (Entwurf); vom Server vergebene IDs und öffentliches Lesen für die Registrierung offen |
| ORISO-Frontend#2333 | Registrierung folgt dem Check-in der gerouteten Reise; `/l/<slug>` | offen |
| ORISO-E2E#164 | End-to-End auf einem lokalen Stack mit zwei Trägern | offen (braucht eine Docker-Maschine) |

Nicht deployt: Von den Reisen wird noch nichts gespeichert oder von der Registrierung verwendet; der Admin-Teil ist bis #1571 und #1689 ein Storybook-Prototyp.

### Ideen zur Wiederverwendung („Pooling“) — für Frank

Ziel: Untere Ebenen sollen nicht zehnmal dieselbe Umfrage bauen und nicht
Stunden im Editor verbringen.

1. **Baustein-Bibliothek („Bausteine“).** Jeder Frageschritt, jede Bewertung,
   jedes Info-Panel oder jede Umfrage kann als Baustein mit einem Eigentümer (Plattform,
   Träger, Beratungsstelle) und einer Reichweite gespeichert werden: *nur ich*, *meine Beratungsstellen* (Träger), *alle*.
   „Schritt hinzufügen“ erhält eine vierte Spalte „Aus der Bibliothek“.
2. **Standardmäßig verknüpft, nicht kopiert.** Ein aus der Bibliothek übernommener Baustein bleibt
   verknüpft: Verbessert der Eigentümer ihn, erhält jede Reise die Verbesserung. „Lösen“
   erstellt eine Kopie für lokale Änderungen. Frageversionen (Entscheidung 9) halten alte
   Antworten aussagekräftig, wenn sich ein verknüpfter Baustein ändert.
3. **Einfügepunkte statt Kopien.** Ein Träger kopiert Reise #1 nicht; er
   ergänzt Schritte an markierten Punkten (nach der Begrüßung, vor der Umfrage). Der
   Editor zeigt jeden Schritt mit einem Ebenen-Badge (P · T · B). Plattformänderungen fließen
   weiter ein; niemand pflegt einen Fork.
4. **Pakete pro Thema.** Ein Paket bündelt Bausteine für ein Thema („Schulden:
   Situation, Dringlichkeit, Rückblick“). Wird ein Thema auf eine Reise geroutet,
   wird sein Paket angeboten.
5. **„Wo verwendet“ und Hochstufen.** Jeder Baustein zeigt, wo er verwendet wird. Die
   Plattform sieht Bausteine, die Träger breit teilen, und kann einen in den Plattformkatalog
   hochstufen.
6. **Ein Steckbrief pro Baustein („Steckbrief“), wie in einem Shop** (Frank, 2026-11-18; der Steckbrief selbst ist gebaut, Eigentümer und Such-UI kommen mit der Bibliothek). Jeder Baustein in der Bibliothek zeigt: wer ihn gemacht hat (z. B. „Beratungsstelle Köln-Mitte“), wofür er da ist, was er bringt (z. B. „klärt die Dringlichkeit vor der ersten Antwort“), zu welcher Phase er passt, wie viele Fragen er hat, in welche Sprachen er übersetzt ist und wo er verwendet wird. Der Schrittdialog zeigt bereits „Über diesen Baustein“ mit dem Zweck; Eigentümer und Nutzen kommen mit der Bibliothek.
7. **Standardumfragen für vergleichbare Statistiken.** Einige Plattform-Bausteine mit
   festen Frage-IDs (Zufriedenheit, wie geht es Ihnen jetzt −5 … +5). Dieselbe ID über
   Träger hinweg bedeutet, dass Antworten ohne Zuordnung aggregiert werden können.

### Offene Fragen für die Neugestaltung

1. Ist ein **Fragenkatalog** ein wiederverwendbares Bibliothekselement (ein Katalog, viele
   Themen und Links), oder besitzt jedes Thema seine eigenen Fragen?
2. Werden Begrüßung und abschließende Fragen **zuerst pro Thema, dann pro
   Gesprächstyp** aufgelöst (`topic ?? conversation type ?? platform ?? prototype`),
   oder ersetzt ein Thema die Gesprächstyp-Ebene vollständig?
3. Wer darf Themensichtbarkeit und Reisen ändern: nur die Plattform oder auch Träger
   und Beratungsstelle (ADR-036 Entscheidung 14 erlaubt allen dreien, Links anzulegen)?
4. Sollte der Reise-Editor eine **visuelle Reise** sein (Schritte von links nach rechts, wie
   im Diagramm) statt einer Liste in einem Dialog?

ADR-036 Teil C (Entscheidungen 15–17) braucht eine Änderung, sobald diese beantwortet sind.

## Checkpoints

Jeder Checkpoint ist ein reviewbarer Schritt. Die Reihenfolge von oben nach unten zählt.

- [x] ADR-036 geschrieben und angenommen (2026-11-17)
- [x] Admin-Konfigurator-Prototyp in Storybook (Desktop + Mobil)
- [x] Frontend-Darstellung der Version 2 mit Frageblock in Storybook
- [x] **Den Registrierungsteil als Nutzerreise neu gestalten** (Franks Review): Reisen mit Abflug, Flug, Ankunft; Schritte als Kern/Add-on/Frage/Bewertung/Info-Panel/Nachricht; Routen und Links pro Thema. Storybook gebaut am 2026-11-18, ADR-036 Teil E vorgeschlagen.
- [x] **Name und Icon pro Gesprächstyp** (Frank, 2026-11-18): Umbenennen in 7 Sprachen, SVG-Icon in Outline 200, Outline 400 und gefüllt, nur Plattform-Admins, gespeichert in der globalen Konfiguration. Storybook gebaut am 2026-11-18.
- [x] Offene Frage 1 von Teil E entschieden (Frank, 2026-11-18): Reisen für Träger und Beratungsstelle sind das Ziel; zuerst nur auf Plattformebene getestet (Entscheidung 29)
- [x] Entscheidungen vom 2026-11-18, zweite Runde: in Storybook gebaut (Stories 13–36), ADR-036 Teil E Entscheidungen 23, 29–35, ADR-018 geändert
- [ ] **Frank reviewt die Reisen-Stories und ADR-036 Teil E** (offen: Add-ons zum Start, endgültige Wortwahl, die doppelten Kacheln, Ideen zur Wiederverwendung)
- [ ] Entscheiden, ob der separate Bereich Reisen bleibt: Frank fragte am 2026-11-18, warum die Kacheln doppelt erscheinen (Bereich Reisen und Funktionszugriff). Vorschlag: Funktionszugriff ist der einzige Ort; den Bereich gibt es nur in Storybook.
- [ ] Endpunkt für Begriffsvorschläge auf Basis der gespeicherten KI-Schlüssel und Suchbegriffe pro Sprache für Themen (ORISO-Admin#1562)
- [ ] Speicherung von Reisen (UserService) mit Geltungsbereich pro Reise und Änderungen unterer Ebenen pro Plattform-Reise; Name/Icon in der globalen Konfiguration (ConsultingTypeService `settingsadmin`), mit serverseitiger SVG-Prüfung
- [ ] Frontend-Registrierung: „Beratungsstelle wählen“ mit der Liste des Themas, wenn es keine Postleitzahl gibt (neuer Pfad)
- [ ] Chat: ein persistiertes Ereignis pro Schritt (Änderung an ADR-018), manueller Auslöser im Drei-Punkte-Menü des Gesprächs
- [ ] **End-to-End-Test auf einem lokalen Stack** vor Dev: ORISO-Docs `services-local-setup` (vier Java-Dienste, Admin, Keycloak, MariaDB, MongoDB) plus Frontend, Provisionierung für zwei Träger mit je zwei Beratungsstellen; den Anwendungsfall und die Grenzfälle oben mit echten Nutzenden durchspielen. Braucht eine Maschine mit laufendem Docker-Daemon (der Cloud-Container vom 2026-11-18 hat die Docker-CLI, aber keinen Daemon).
- [ ] Admin: den Reisen-Einstieg in Funktionszugriff einbinden (`PermissionsSettingsView`, Slot `renderJourneys`) und den Bereich Reisen zum Einstellungsmenü hinzufügen
- [ ] Frontend: Registrierungs-Stepper, gesteuert durch die Abflug-Schritte der gerouteten Reise; `/l/<name>`-Links; Posteingangs-Label pro Link
- [ ] Einstellungsdialog für Gruppen (Frontend `CircleSettingsView`) mit dem gemeinsamen Konfigurator
- [ ] UserService: Module pro Ebene speichern (ersetzt die Überschreibungen mit festen Plätzen), Antworttabelle mit dem Schlüssel aus Gespräch, Frage-ID und Version
- [ ] Admin: den Konfigurator ins Menü einbinden, die Begrüßungs-Tabs mit festen Plätzen ersetzen
- [ ] Frontend: Ereignisse der Version 2 in den Chat einbinden (`ErstantwortMessage`), Antworten senden
- [ ] Geheime Links für die Mailberatung (anlegen, Themen, Katalog, Posteingangs-Label)
- [ ] Migration alter Texte und Felder (ADR-036 Entscheidung 22)
- [ ] Ein PR-Set bereit zum Review, Reviewer angefragt, dann Deployment auf Dev und Test in der Dev-Umgebung

## Nebenbefunde (nicht Teil dieser Arbeit)

- Native `<select>`-/Checkbox-Bedienelemente in Produktbildschirmen des Frontends: separate
  Sitzung „rohe Formular-Bedienelemente ersetzen + Lint-Wächter“.
- Admins, die nur für eine Beratungsstelle zuständig sind, können im Begrüßungseditor keine KI-Übersetzung verwenden.
- OpenResilienceInitiative/ORISO-Frontend#825: Der clientseitige Auslöser verwendet weiterhin den festen Katalog.
- Einige Live-Installationen verlangen bei der Registrierung Alter/Bundesland; vor der
  Migration bestätigen (ADR-036 offene Frage 3).
- `InputChipPicker` setzte seine „+“-Schaltfläche direkt in `role="list"` (axe
  `aria-required-children`); auf dem Admin-Branch behoben, wodurch auch
  mehr Onboarding-Stories für Berater:innen bestehen. Vier Onboarding-Stories schlagen weiterhin
  aus anderen Gründen fehl (Kontrast von Überschriften, antd-Select-Optionen).
- Die Sprach-/Versions-Bedienelemente des gemeinsamen Rich-Text-Editors lösen axe
  `label-content-name-mismatch` sporadisch aus (etwa bei jedem dritten Lauf).
