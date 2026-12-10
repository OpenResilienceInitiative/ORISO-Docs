# ADR-041: Ein generierter Anzeigename und eine eindeutige User-ID für jede ratsuchende Person

- **Status:** Vom Product Owner am 2. Dezember 2026 angenommen.
- **Entscheidungsverantwortlich:** Frank Gerhardt (Product Owner). Die Entscheidungen fielen am 2. Dezember 2026 in vier ausdrücklichen Wahlen, dazu am selben Tag die Antworten zu den Namensschemata für Entscheidung 11 von ORISO-Admin#1527; sie sind unten festgehalten.
- **Erweitert:** [ADR-038](ADR-038-one-user-id-rule-for-all-advice-seekers.md) (eine User-ID-Regel, Gäste werden an der Registrierungsart erkannt) und [ADR-029 §3](ADR-029-direct-links-knock-first-admission-and-temporary-accounts.md#3-temporary-accounts-always-have-a-username-and-a-password).
- **Ersetzt:** [ADR-039](ADR-039-one-name-for-the-advice-seeker.md) „Ein Name für die ratsuchende Person“, Entscheidung 1, dort, wo sie sagt, dass es neben der User-ID keinen eigenen Namen gibt. Die Entscheidungen 3–6 von ADR-039 (das Bild folgt dem Wurf, die Anonymität bleibt unverändert) gelten weiter.
- **Issues:** Epic [ORISO-Frontend#2346](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2346), Checkpoints 5 und 8 von [ORISO-Admin#1527](https://github.com/OpenResilienceInitiative/ORISO-Admin/issues/1527), [ORISO-UserService#1183](https://github.com/OpenResilienceInitiative/ORISO-UserService/issues/1183), [ORISO-Frontend#1025](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/1025), [ORISO-E2E#166](https://github.com/OpenResilienceInitiative/ORISO-E2E/issues/166).

## Kontext

Das Modell des Product Owners war nie an einer Stelle aufgeschrieben. ADR-038 hat geklärt, *wer* ein Gast ist (eine gespeicherte Registrierungsart, kein Namenspräfix), und dass Gäste und registrierte Ratsuchende aus einem Katalog schöpfen. ADR-039 versuchte dann, die User-ID zum einzigen Namen zu machen. Im Produkt gibt es bereits zwei Schreibweisen desselben Wurfs, und beide werden angezeigt:

- der **Anzeigename**, eine lesbare Wortgruppe mit Leerzeichen: „Freundliche Katze Mika“, und mit den Avatar-Sets aus ORISO-Admin#1527 „Blaue Raute“ oder „Grüne Mia“;
- die **User-ID**, der Login aus demselben Wurf: `katze_mika_1234` (`toRegistrationUsername`, Frontend).

Jeder Versuch, beide zusammenzulegen, hat eine Oberfläche beschädigt. Jeder Versuch, Live-Chat-Gästen einen Namen zu geben, hat einen Rückfall hinterlassen: einen vom Server gewürfelten Namen in einer festen deutschen Sprachfassung oder, aus früherer Zeit, `anon_N` und `Anonymous-…`.

## Entscheidung

1. **Ein Wurf, zwei Schreibweisen.** Ein einziger Wurf des gemeinsamen Namensgenerators erzeugt den Anzeigenamen und die User-ID. Der Anzeigename darf Leerzeichen und Großbuchstaben enthalten. Die User-ID ist seine Login-Form, kleingeschrieben mit Unterstrichen und einer Zahl.
2. **Die User-ID ist eindeutig, der Anzeigename nicht.** UserService stellt die Eindeutigkeit der User-ID beim Anlegen des Kontos sicher (das Register lehnt eine vergebene ID mit 409 ab; der Client würfelt neu). Der Anzeigename trägt keine Zahl und ist bewusst nicht eindeutig: Zwei Personen können „Blaue Raute“ heißen. Nur die schreibgeschützte User-ID darunter unterscheidet sie. Deshalb darf sie nie dort verborgen werden, wo zwei Ratsuchende verwechselt werden können (Sitzungsliste, Infos zur ratsuchenden Person, Warteschlange).
3. **Zusammen angezeigt, schreibgeschützt.** Überall, wo der Name einer ratsuchenden Person als Identität erscheint (Profil, Infos zur ratsuchenden Person, Kopf der Sitzungsliste, Registrierungsübersicht, Live-Chat-Einstieg), steht der Anzeigename mit der User-ID in kleinerer Schrift darunter. Keines von beiden ist ein editierbares Feld.
4. **Neu würfeln, bis das Konto existiert, dann fest.** Bevor das Konto angelegt wird (Absenden der Registrierung, Beitritt zum Live-Chat), darf die Person beliebig oft neu würfeln. Danach ändert sich der Name nie mehr. Weil niemand einen Namen wählt, ist der Name schon durch seine Entstehung anonym.
5. **Freies Eintippen ist eine Träger-Option, standardmäßig aus.** Die bestehenden Träger-Einstellungen `featureDisplayNameEditable…` bleiben. Schaltet ein Träger sie ein, nimmt er in Kauf, dass eingetippte Namen nicht schon durch ihre Entstehung anonym sind. Der Plattform-Standard bleibt schreibgeschützt.
6. **Ein Generator, im Client.** Der Frontend-Generator (`src/utils/anonName`) ist die einzige Stelle, die würfelt. UserService prüft einen gewürfelten Namen gegen das synchronisierte Vokabular und prüft die Eindeutigkeit, würfelt aber selbst nie einen Namen. Eine Anfrage, die ohne gewählten Namen ein Konto für eine ratsuchende Person anlegen soll, wird mit 400 abgelehnt. Das gilt auch für das Einlösen einer Live-Chat-Einladung (`POST /users/invitelinks/{token}/redeem`) und für die Fassade für anonyme Anfragen.
7. **Kein `anon_` und kein „Anonymous“, nirgends.** Kein neues Konto, kein Anzeigename, keine Anruf-Identität und kein Etikett lautet je `anon_N`, `Anonymous-…`, „Anonymous“ oder „Anonym“. Kann das Frontend den Kontext einer Einladung nicht laden, würfelt es trotzdem lokal einen Namen und sendet ihn mit.
8. **Dieselbe Regel für jede ratsuchende Person.** Registrierte Ratsuchende (Mailberatung), Gäste über Einladungslinks und Live-Chat-Gäste verwenden denselben Generator, dieselben zwei Schreibweisen und dieselbe schreibgeschützte Anzeige. Sie unterscheiden sich nur durch die gespeicherte Registrierungsart (ADR-038 §2).

## Namensschemata

Ein Schema je Avatar-Set (ORISO-Admin#1527). Jedes legt eine Anzeige-Wortgruppe und eine User-ID-Form fest; die User-ID endet immer auf eine vierstellige Zahl (1000–9999), der Anzeigename trägt nie eine Zahl.

| Avatar-Set | Anzeigename | User-ID |
| --- | --- | --- |
| Tiere (Standard, unverändert) | Adjektiv Tier Vorname — „Freundliche Katze Mika“ | `katze_mika_1234` |
| Geometrie | Farbe Form — „Blaue Raute“, „Grünes Sechseck“ | Farbe und Form plus Zahl, z. B. `blaue_raute_1234` |
| Personen | Farbe Vorname — „Grüne Mia“ | Farbe und Vorname plus Zahl, z. B. `gruene_mia_1234` |

- **Farbwörter:** zehn Grundfarben — blau, grün, rot, gelb, lila, orange, braun, grau, rosa, türkis —, jede der 52 Palettenfarben ist einer davon zugeordnet, damit das Wort zur sichtbaren Farbe passt. Deutsche Adjektive richten sich nach dem Geschlecht des Nomens („Blauer Kreis“, „Blaue Raute“, „Blaues Herz“).
- **Deutsche Formnamen:** wie in ORISO-Admin#1527 vorgeschlagen (Kreis … Muster, mit grammatischem Geschlecht), angenommen am 2. Dezember 2026.
- **Die anderen fünf Sprachen:** vom Agenten übersetzt; der Product Owner hat entschieden, dass keine menschliche Prüfung nötig ist.
- Bestehende Namen werden nie umbenannt, wenn ein Träger das Set wechselt; nur neue Würfe verwenden das neue Schema.

## Wie Nutzer und Rollen einfacher werden

- Es gibt eine Art von Identität für Ratsuchende. „Gast“ ist keine eigene Namenswelt mehr, sondern eine Registrierungsart und eine Kontolebensdauer (Nachträge zu ADR-029), nichts weiter.
- Beratende und Mitarbeitende sind nicht betroffen: Sie behalten die Namen und Bilder, die ihr Träger einrichtet (ADR-002 §2 verbietet weiterhin, den bürgerlichen Namen einer ratsuchenden Person anzuzeigen).
- Bestehende Konten werden nicht umbenannt. Alte `anon_N`-, `Anonymous-…`- und eingetippte Namen funktionieren weiter und werden so angezeigt, wie sie sind; es gibt keine Datenmigration (ADR-038 §4). Ein Altkonto ohne eigenen Anzeigenamen zeigt an beiden Stellen seine User-ID.

## Folgen

- Der Endpunkt zum Einlösen von Live-Chat-Links nimmt für einen Live-Chat-Link keinen leeren Body mehr an. Ein Browser-Tab mit einem älteren Frontend-Build erhält 400 und muss neu laden.
- Checkpoint 5 von ORISO-Admin#1527 (Namensschemata Geometrie und Personen) setzt an Entscheidung 1 an: Jedes Schema legt seine Anzeige-Wortgruppe und seine User-ID-Form fest.
- Das Registrierungsfeld „Anzeigename (optional)“ bleibt nur dort, wo ein Träger freies Eintippen erlaubt.
- UserService prüft gewürfelte Namen an zwei Stellen, und beide müssen die Schemata Geometrie und Personen kennen, bevor das Frontend sie ausliefert (ORISO-Admin#1527 Checkpoint 5): `GeneratedPseudonyms.containsHandle` (User-ID, verwendet vom Gästeregister und den Sitzungsdaten) und `GeneratedPseudonyms.contains` (Anzeige-Wortgruppe, geprüft in `SessionDataService`, wenn freies Eintippen aus ist). Das gemeinsame Vokabular (`pseudonym-vocabulary.json`, synchronisiert aus dem Frontend `data.ts`) erhält Farben, Formen und deren Geschlecht in allen sechs Sprachen. Ohne das scheitert eine reine Frontend-Änderung mit „name invalid“.
- Kollisionen werden nur bei der User-ID behandelt: Eine vergebene User-ID ergibt 409, und der Client würfelt neu (derselbe Wiederholungsversuch wie bei Live-Chat-Gästen, ORISO-UserService#1183). Ein wiederholter Anzeigename ist keine Kollision und braucht keine Prüfung.

## Wie wir es prüfen

- UserService-Tests: Jede User-ID aus Geometrie und Personen, die das Frontend würfeln kann, besteht `containsHandle`, und jede Anzeige-Wortgruppe besteht `contains`; zwei Konten dürfen denselben Anzeigenamen haben, aber nie dieselbe User-ID.
- UserService-Tests: Das Einlösen eines Live-Chat-Links ohne Benutzernamen ergibt 400 und legt kein Konto an; die Fassade für anonyme Anfragen lehnt einen fehlenden Benutzernamen ab; ein vergebener Benutzername ergibt 409.
- Frontend-Tests: Wenn der Einladungskontext nicht gelesen werden kann, enthält die Einlöse-Anfrage trotzdem einen gewürfelten Benutzernamen; kein angezeigter Gastname lautet `anon_…` oder „Anonymous“.
- Der Echtbrowser-Wächter aus ORISO-E2E#166 (Live-Chat-Login entspricht der gewählten User-ID, nie `anon_`) läuft im nächtlichen Dev-E2E-Workflow.
