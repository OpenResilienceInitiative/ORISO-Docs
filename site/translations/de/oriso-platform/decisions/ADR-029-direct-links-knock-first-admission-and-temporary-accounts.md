# ADR-029: Direktlinks, Einlass erst nach Anklopfen und temporäre Konten

- **Status:** Angenommen durch den Product Owner — 2026-10-27. Technische Prüfung offen.
- **Geändert:** 2026-10-28 — siehe [Änderung 2026-10-28](#amendment-2026-10-28--direkteinladung-erlauben-replaces-the-call-policy-admission-holds-per-conversation) am Ende. Sie ersetzt die Anruf-Richtlinie des Mandanten und lässt einen Einlass pro Gespräch gelten.
- **Erneut geändert:** 2026-11-14 durch [ADR-033](ADR-033-direkteinladung-direct-invitation-with-optional-appointment.md) (Direkteinladung: Ein Link kann einen Termin tragen, und ein Gast kann einem bestehenden Gespräch beitreten).
- **Geändert:** 2026-11-17 — siehe [Änderung 2026-11-17](#amendment-2026-11-17--guest-account-modes-keep-account-group-call-links) am Ende: Gastkontomodus pro Link (nach der Sitzung löschen, Gäste wählen, dauerhaft) mit Obergrenzen durch Plattform/Träger, Konto behalten abhängig vom Eintrittsmodus, keine E-Mail für temporäre Konten, Gastlinks für Gruppenanrufe.
- **Datum:** 2026-10-27 (Produktentscheidungen getroffen am 2026-10-17 und 2026-10-27)
- **Entscheidungsverantwortlich:** Frank Gerhardt (Product Owner)
- **Ändert:** ADR-020 §2 (Einlass und die Identität des einmaligen Gastes), §3 Schritt 3 und §7 (dauerhafte Links erreichen nie einen laufenden Raum)
- **Bezug:** ADR-002 (stille Raummitgliedschaft), ADR-004 (Matrix SDK, Megolm-E2EE), ADR-006 (persistierte Gesprächsmodalität), ADR-022 (Einwilligungs-Gates)
- **Issues:** Epic [ORISO-Frontend#974](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/974), [ORISO-Frontend#1794](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/1794), [ORISO-Frontend#1795](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/1795), [ORISO-Frontend#1869](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/1869), [ORISO-Frontend#1870](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/1870), [ORISO-Frontend#1379](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/1379), [ORISO-Admin#1241](https://github.com/OpenResilienceInitiative/ORISO-Admin/issues/1241), [ORISO-Admin#1242](https://github.com/OpenResilienceInitiative/ORISO-Admin/issues/1242)

## Kontext

ADR-020 hat sichere Anrufeinladungen eingeführt. Zwei ihrer Regeln passen nicht mehr zu dem, was Berater:innen brauchen:

- **Einlass.** ADR-020 §2 besagt: „Eine gültige authentifizierte oder einmalige Identität tritt direkt ein.“ In der Praxis möchte eine beratende Person sehen, wer wartet, bevor ein Anruf beginnt, und ein geteilter Link kann Menschen erreichen, für die er nicht gedacht war.
- **Einmalige Gäste.** ADR-020 §2 beschreibt eine „kurzlebige Identität“, die an eine Einladung gebunden ist. Als passwortloser Gast verstanden, funktioniert das nicht mit der Sicherheitsarchitektur von ORISO: Alle Teilnehmenden sind Keycloak-Benutzer mit einer Matrix-Identität und Megolm-Schlüsseln (ADR-004). Ohne echtes Konto kann der Gast keine Schlüssel halten, nicht zum Gespräch zurückkehren und nichts im Chat hinterlassen.

Berater:innen haben außerdem nach Links gefragt, die sie wiederholt weitergeben können — auf einem Flyer, in einer E-Mail-Signatur, in einer Antwort — und die einen Chat oder Anruf mit ihnen persönlich starten. ADR-020 §7 verbietet, dass dauerhafte Links einen laufenden Raum erreichen. Diese ADR ersetzt diese Regeln.

## Entscheidung

### 1. Direktlinks sind dauerhafte Einladungslinks des Modells AgencyInviteLink

Eine beratende Person kann **Direktlinks** für drei Gesprächsarten erstellen: **Chat**, **Audioanruf** und **Videoanruf**. Ein Direktlink ist ein Datensatz desselben Modells `AgencyInviteLink`, das bereits die Links zum Teilen von Anrufen trägt; es gibt ein Linkmodell, kein zweites.

- Ein Direktlink ist wiederverwendbar, bis die beratende Person ihn ausschaltet.
- Jede Person, die ihn einlöst, erhält **ihr eigenes 1:1-Gespräch** mit dieser beratenden Person. Zwei Einlösende teilen sich nie einen Raum.
- Das Gespräch landet **direkt bei der beratenden Person**, genauso wie beim Kontaktlink (`?cid=`). Es erscheint nie im Posteingang für Anfragen und wird nie anderen Berater:innen angeboten.
- Das Ausschalten eines Links stoppt neue Einlösungen. Bereits bestehende Gespräche sind vom Ausschalten des Links nicht betroffen; ihre Lebensdauer richtet sich nach §4.

### 2. Einlass: Anklopfen bei Anrufen, direkter Eintritt beim Chat

Dies ersetzt ADR-020 §2 „Ein gültiger Link tritt direkt ein“.

- **Anrufe** (Audio und Video, über Direktlink oder Link zum Teilen eines Anrufs) verwenden standardmäßig **Anklopfen**. Eine Person, die den Link öffnet, wartet im Warteraum, bis die beratende Person sie hereinlässt. Die beratende Person lässt jede Person einzeln ein oder verwendet **„Alle einlassen“**, wenn mehrere warten.
- **Chat** über einen Direktlink tritt direkt ein, sobald die Person eine Identität hat (§3) und eingewilligt hat.
- **Die Einwilligung ist in beiden Fällen verpflichtend:** Die Person akzeptiert vor dem Eintritt mit einem Tippen die Einwilligung der Beratungsstelle, der der Link gehört (die Gates aus ADR-022 gelten weiterhin).

Ein Direktlink für Anrufe erreicht daher nie von sich aus einen laufenden Raum. Erst der Einlass durch die beratende Person gewährt die Raummitgliedschaft; damit bleibt die Absicht von ADR-020 §7 gewahrt, während dauerhafte Anruflinks möglich werden.

### 3. Temporäre Konten haben immer einen Benutzernamen und ein Passwort

Eine Person ohne ORISO-Konto, die einen Link einlöst, erhält ein **temporäres Konto**. Ein temporäres Konto hat **immer**:

- einen **eindeutigen Benutzernamen** und
- ein **Passwort**, entweder von der Person gewählt oder von ORISO vorgeschlagen.

Der Grund ist die Sicherheitsarchitektur: Die Identität liegt in Keycloak und Matrix, und E2EE-Schlüssel müssen zu einem Konto gehören, das sich erneut anmelden kann. Eine Plattformeinstellung darf **das Passwortfeld ausblenden** (ORISO verwendet dann stillschweigend das vorgeschlagene Passwort), aber sie darf das Passwort nie vom Konto entfernen.

Dies ersetzt die Formulierung „kurzlebige Identität“ aus ADR-020 überall dort, wo sie als Konto ohne Passwort verstanden werden könnte. Die Mandantenrichtlinien `REGISTERED_ONLY` und `REGISTERED_OR_ONE_TIME_GUEST` aus ADR-020 §2 bleiben bestehen; „einmaliger Gast“ bedeutet nun ein temporäres Konto nach diesem Abschnitt.

> **Ersetzt am 2026-10-28:** Die Mandantenrichtlinien bleiben **nicht** bestehen. Sie werden durch die Berechtigung „Direkteinladung erlauben“ (§6) ersetzt. Siehe die Änderung am Ende dieser Aufzeichnung.

### 4. Lebensdauern sind Plattformeinstellungen

Die Plattform-Administration legt die Lebensdauern unter **Admin → Globale Einstellungen** fest:

| Gesprächsart | Temporäres Konto wird gelöscht | Standard | Grenze |
|---|---|---|---|
| Audio-/Videoanruf | nach Ende des Anrufs (Auflegen) | 15 Minuten nach dem Auflegen | harte Obergrenze 24 Stunden |
| Chat | wenn die beratende Person das Gespräch schließt oder archiviert, spätestens nach N Tagen ohne Aktivität | N wird von der Plattform-Administration festgelegt | — |

Die Werte werden **bei der Erstellung des temporären Kontos als Momentaufnahme gespeichert**. Eine Änderung gilt nur für Personen, die danach beitreten; bestehende temporäre Konten behalten die Werte, mit denen sie begonnen haben.

### 5. Die Aufbewahrung von Nachrichten ist eine Plattformeinstellung mit drei Modi

Was mit Nachrichten geschieht, die ein temporäres Konto geschrieben hat, ist eine Plattformeinstellung:

1. **Immer temporär** — die Nachrichten werden zusammen mit dem Konto gelöscht.
2. **Warnen und den Gast entscheiden lassen** — der Gast wird einmal pro Gespräch, beim ersten Schreiben, Einfügen oder Hochladen, gefragt, ob seine Nachrichten behalten oder mit dem Konto gelöscht werden sollen.
3. **Immer behalten** — die Nachrichten bleiben nach dem Löschen des Kontos im Gespräch.

Nachrichten, die gelöscht werden, tragen im Chat eine **sichtbare Kennzeichnung**, damit beide Seiten es wissen. Behaltene Nachrichten zeigen als Absender **„Gast (gelöscht)“** (lokalisiert), nachdem das Konto entfernt ist.

### 6. Die Berechtigung zum Erstellen von Direktlinks nutzt die bestehende Vererbung

Eine Berechtigung **„Direkteinladung erlauben“** existiert pro Gesprächsart (Chat, Audioanruf, Videoanruf). Sie folgt der bestehenden Vererbung: Plattform **erzwungen erlaubt** oder **erzwungen verboten** → Träger → Beratungsstelle. Das Backend setzt sie bei der Linkerstellung und bei der Einlösung durch; das Ausblenden einer Schaltfläche ist keine Durchsetzung.

### 7. Nicht im Umfang

- **Buchung und Zeitfenster** für Direktlinks. Sie kommen später, unter dem Uhr-Eintrag der beratenden Person in der Navigation.
- Die alte Jitsi-Route `/termine` und die Cal.com-Buchung werden **nicht** wiederhergestellt.

## Betrachtete Optionen (abgelehnt)

- **Passwortloser einmaliger Gast.** Einfach für den Gast, bricht aber die Sicherheitsarchitektur (kein Keycloak-/Matrix-Konto, das E2EE-Schlüssel halten oder sich erneut anmelden kann), und der Gast könnte nichts im Chat hinterlassen.
- **Direkter Eintritt in Anrufe über einen gültigen Link (ADR-020 §2 wie formuliert).** Ein weitergeleiteter Link würde Fremde direkt in einen laufenden Anruf bringen.
- **Ein eigenes Linkmodell für Direktlinks.** Würde Validierung, Widerruf und Audit duplizieren, die `AgencyInviteLink` bereits hat.
- **Direktlinks, die im Posteingang für Anfragen landen.** Die Person hat eine bestimmte beratende Person gewählt; eine Weiterleitung in den Team-Posteingang bricht diese Erwartung.
- **Lebensdauern und Aufbewahrung pro Träger oder pro beratender Person.** Mehr Konfigurationsfläche ohne gemeldeten Bedarf; die Plattformeinstellung genügt vorerst.

## Folgen

**Positiv:** Ein Linkmodell deckt Links zum Teilen von Anrufen und Direktlinks ab. Berater:innen bestimmen, wer einen Anruf betritt. Temporäre Konten passen in das bestehende Keycloak-/Matrix-/E2EE-Modell, daher ist kein besonderer Identitätspfad nötig. Die Aufbewahrung ist durch die Kennzeichnung für beide Seiten transparent.

**Kosten / Risiko:** Die Bereinigung temporärer Konten wird zu einem geplanten, idempotenten Job mit als Momentaufnahme gespeicherten Lebensdauern. Anklopfen braucht eine Warteraum-Oberfläche und Aktionen zum Einlassen bzw. „Alle einlassen“ für die beratende Person. Der Modus „warnen und entscheiden lassen“ braucht eine für den Gast gespeicherte Entscheidung pro Gespräch. Ein Konto zu löschen und seine Nachrichten zu behalten, braucht eine festgelegte Anzeige für den früheren Absender.

## Zuständigkeit nach Bounded Context

| Belang | Zuständig |
|---|---|
| `AgencyInviteLink` (Direktlinks), Einlösung, Erstellung des 1:1-Gesprächs, temporäre Konten, Bereinigungsjob | ORISO-UserService mit Keycloak-/Matrix-Adaptern |
| Vererbung der Berechtigung „Direkteinladung erlauben“, Lebensdauern, Aufbewahrungsmodus | ORISO-TenantService (Einstellungen), ORISO-Admin (Oberfläche) |

> **Ersetzt am 2026-10-28 (Lebensdauern, Aufbewahrungsmodus):** Die Einstellungen für temporäre Konten liegen in ORISO-UserService, nicht in ORISO-TenantService. Nur die Berechtigung „Direkteinladung erlauben“ bleibt bei ORISO-TenantService. Siehe Änderung §7.
| Linkverwaltung, Warteraum mit Anklopfen, Einlassen/Alle einlassen, Einwilligungsschritt, Aufbewahrungskennzeichnung und -abfrage | ORISO-Frontend |

## Änderung 2026-10-28 — „Direkteinladung erlauben“ ersetzt die Anruf-Richtlinie; ein Einlass gilt pro Gespräch

- **Status:** Angenommen durch den Product Owner — Frank, 2026-10-28. Technische Backend-Prüfung (Machbarkeit mit Keycloak/Matrix) offen.
- **Änderungen:** §3 letzter Absatz (die Mandantenrichtlinien bleiben nicht bestehen), §2 (ein Einlass gilt pro Gespräch und pro Anruf), §4 und §5 sowie die Bounded-Context-Tabelle (die Einstellungen für temporäre Konten liegen in UserService), §5 Modus 2 (keine Antwort bedeutet gelöscht), §6 („Meine Direktlinks“ ausgeblendet, solange die Berechtigung aus ist). §1 und §7 sind unverändert.
- **Issues:** [ORISO-Docs#231](https://github.com/OpenResilienceInitiative/ORISO-Docs/issues/231), [ORISO-Admin#1242](https://github.com/OpenResilienceInitiative/ORISO-Admin/issues/1242), [ORISO-TenantService#332](https://github.com/OpenResilienceInitiative/ORISO-TenantService/pull/332), [ORISO-TenantService#175](https://github.com/OpenResilienceInitiative/ORISO-TenantService/issues/175), [ORISO-Admin#703](https://github.com/OpenResilienceInitiative/ORISO-Admin/issues/703), [ORISO-UserService#1486](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/1486), [ORISO-Admin#1251](https://github.com/OpenResilienceInitiative/ORISO-Admin/pull/1251)

**1. „Direkteinladung erlauben“ ersetzt die Anruf-Richtlinie des Mandanten.**
§3 besagte, dass die Mandantenrichtlinien `REGISTERED_ONLY` und `REGISTERED_OR_ONE_TIME_GUEST` aus ADR-020 §2 bestehen bleiben. Das tun sie nicht. Die Berechtigung „Direkteinladung erlauben“ aus §6 — pro Gesprächsart (Chat, Audioanruf, Videoanruf), Plattform erzwungen erlaubt / erzwungen verboten → Träger → Beratungsstelle — ist der eine Schalter für den Linkzugang. Es gibt daneben keine zweite, mandantenweite Anruf-Richtlinie. Die für die alte Richtlinie geplante Arbeit ([ORISO-TenantService#175](https://github.com/OpenResilienceInitiative/ORISO-TenantService/issues/175), [ORISO-Admin#703](https://github.com/OpenResilienceInitiative/ORISO-Admin/issues/703)) wird durch [ORISO-Admin#1242](https://github.com/OpenResilienceInitiative/ORISO-Admin/issues/1242) und [ORISO-TenantService#332](https://github.com/OpenResilienceInitiative/ORISO-TenantService/pull/332) ersetzt. Eine Person ohne ORISO-Konto, die einen erlaubten Link einlöst, erhält ein temporäres Konto nach §3. Alle drei Gesprächsarten beginnen als erlaubt (Frank, 2026-10-28, festgehalten in ORISO-TenantService#332).

**2. Anklopfen: Ein gültiger Link allein betritt nie einen Anruf.**
§2 bleibt bestehen: Eine Person, die einen Anruflink öffnet (Direktlink oder Link zum Teilen eines Anrufs), wartet, bis die beratende Person sie hereinlässt. Ein gültiger Link ist ein Grund zum Anklopfen, kein Schlüssel zum Raum. Diese Aufzeichnung ist der eine Ort für die Einlassregel; ADR-020 verlinkt hierher. Die Chat-Regel in §2 wird durch diese Änderung nicht berührt: Ein Chat-Direktlink erstellt ein eigenes neues 1:1-Gespräch der Person mit der beratenden Person und bringt sie nie in einen bestehenden Raum.

**3. Ein Einlass gilt pro Gespräch („einmal einlassen“).**
Hat die beratende Person eine Person einmal hereingelassen, klopft diese Person im selben Gespräch nicht erneut an — weder nach einem Neuverbinden noch bei einem späteren Anruf in diesem Gespräch. Ein neues Gespräch (ein anderer Link oder eine erneute Einlösung desselben Links) beginnt wieder mit Anklopfen. Das Widerrufen oder Entfernen der Person (ADR-020 §2) beendet ihren Zugang weiterhin sofort.

**4. Temporäre Konten: unverändert, bestätigt.**
§3 bleibt wie formuliert bestehen: Ein temporäres Konto hat immer einen eindeutigen Benutzernamen und ein Passwort. Eine Plattformeinstellung darf das Passwortfeld ausblenden, das Passwort aber nie entfernen.

**5. Wo der Anrufgast landet, wird in ADR-020 entschieden.**
Ein in einen Anruf eingelassener Gast tritt nur dem Anrufraum bei, nie dem Ursprungs-Chatraum der beratenden Person, und verliert den Zugang, wenn der Anruf endet. Diese Entscheidung steht in [ADR-020, Änderung 2026-10-28 §B](ADR-020-scheduled-calls-secure-invitations-and-unified-contact-calendar.md#amendment-2026-10-28--knock-first-and-the-call-guest-join-path), weil ADR-020 für die Call Session und ihre Raummitgliedschaft zuständig ist.

**6. Die Frage „Meine Nachrichten behalten?“ ist kein Einwilligungs-Gate — ADR-022 bleibt bestehen.**
Die Frage aus §5 Modus 2 ([ORISO-Frontend#1869](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/1869)) fragt den Gast, was mit seinen eigenen Nachrichten geschieht, wenn sein temporäres Konto gelöscht wird. Sie ist eine Aufbewahrungswahl, keine Zustimmung zu einem Rechtstext, und sie entscheidet nicht, ob die Person eintreten darf. Die Einwilligung mit einem Tippen in §2 ist **Gate 2** aus ADR-022 (das Dokument der Beratungsstelle, der der Link gehört), angezeigt vor dem Eintritt statt im Raum — ADR-022 behandelt beide Platzierungen bereits als gleichwertig. Gate 1 (die Plattformrichtlinie oder deren Ersatz durch den Träger) ist unverändert. Es gibt also weiterhin genau zwei Gates, und [ADR-022](ADR-022-consent-gates-and-re-consent-in-counselling-sessions.md) wird nicht geändert.

**7. Die Einstellungen für temporäre Konten liegen in ORISO-UserService.**
Die Lebensdauern (§4), der Schalter zum Ausblenden des Passwortfelds (§3) und der Aufbewahrungsmodus für Nachrichten (§5) sind Plattformeinstellungen, für die **ORISO-UserService** zuständig ist, der Dienst, der temporäre Konten erstellt und löscht ([ORISO-UserService#1486](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/1486)). Die Plattform-Administration bearbeitet sie unter Admin → Globale Einstellungen ([ORISO-Admin#1251](https://github.com/OpenResilienceInitiative/ORISO-Admin/pull/1251)). ORISO-TenantService behält nur die Berechtigung „Direkteinladung erlauben“ (§6). Das ersetzt TenantService als Zuständigen für Lebensdauern und Aufbewahrung in der Bounded-Context-Tabelle. Die Momentaufnahme bei der Kontoerstellung (§4) ist unverändert.

**8. Keine Antwort auf „Meine Nachrichten behalten?“ bedeutet, dass die Nachrichten gelöscht werden.**
Unter §5 Modus 2 („warnen und den Gast entscheiden lassen“, Einstellungswert `GUEST_DECIDES`) werden die Nachrichten eines Gastes, der die Frage nie beantwortet, zusammen mit dem Konto gelöscht, wie in Modus 1. Nachrichten werden nur nach einem ausdrücklichen „Behalten“ aufbewahrt. Bis dahin tragen sie die Kennzeichnung „wird gelöscht“.

**9. Anklopf-Hinweise und „Alle einlassen“ beziehen sich auf den aktuellen Anruf.**
Der Anklopf-Hinweis für die beratende Person zeigt nur das Anklopfen im gerade laufenden Anruf, nicht das Anklopfen aus anderen Gesprächen oder früheren Anrufen. „Alle einlassen“ lässt nur die Personen ein, die bei diesem Anruf anklopfen.

**10. Ein Anklopfen trägt den Anzeigenamen der Person.**
Die beratende Person sieht, wer anklopft, am Anzeigenamen, den die Person eingegeben oder erhalten hat. Interne Kennungen werden nicht angezeigt.

**11. „Meine Direktlinks“ ist ausgeblendet, solange die Berechtigung aus ist.**
Ist „Direkteinladung erlauben“ (§6) für jede Gesprächsart aus, die die beratende Person nutzen könnte, werden der Uhr-Eintrag „Meine Direktlinks“ und Einstellungen → „Meine Links“ nicht angezeigt. Das Ausblenden dient nur der Übersichtlichkeit; das Backend setzt die Berechtigung weiterhin bei Erstellung und Einlösung durch (§6).

**12. Der öffentliche Kontext eines Links zum Teilen eines Anrufs behält agencyId, consultingTypeId und topicId (akzeptiertes Risiko).**
Der öffentliche Kontext, den der Eingangsraum für einen Link zum Teilen eines Anrufs liest, bevor sich jemand anmeldet, behält `agencyId`, `consultingTypeId` und `topicId`. Der Eingangsraum braucht sie, um die richtigen Rechtstexte anzuzeigen und die Person bei der richtigen Beratungsstelle und dem richtigen Fachbereich zu registrieren. Das ist ein akzeptiertes Risiko: Die Werte sind nur interne IDs, ohne Namen oder personenbezogene Daten, und der Link funktioniert nur, solange der Anruf läuft.

## Änderung 2026-11-17 — Gastkontomodi, Konto behalten, Links für Gruppenanrufe

- **Status:** Angenommen durch den Product Owner — Frank, 2026-11-16 und 2026-11-17.
- **Änderungen:** §3 (ein Link entscheidet nun, welche Art von Konto ein Gast erhält, und ein Gast kann es behalten), §4 (ein behaltenes Konto wird nicht gelöscht), §6 (Obergrenzen des Trägers für die Kontomodi, neben der Berechtigung), die Änderung 2026-10-28 §1 (die Obergrenzen sind keine zweite Zugangsrichtlinie) und ADR-020 Änderung 2026-10-28 §B für Gruppenanrufe. §1, §2, §5 und die Anklopf-Regel sind unverändert.
- **Issues:** [ORISO-UserService#1662](https://github.com/OpenResilienceInitiative/ORISO-UserService/issues/1662), übergeordnet [ORISO-Frontend#2184](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2184); verwandt [ORISO-UserService#1575](https://github.com/OpenResilienceInitiative/ORISO-UserService/issues/1575), [ORISO-UserService#1601](https://github.com/OpenResilienceInitiative/ORISO-UserService/issues/1601), [ORISO-Frontend#2269](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2269)

### Kontext

Eine beratende Person teilt Einladungslinks auf vier Wegen: Direktlinks, Links zum Teilen von Anrufen, Gesprächskreis-Einladungen und Gruppenanrufe. Jedes Teilen kann einen neuen Gast bringen. Bisher nutzten die Wege drei verschiedene „temporäre“ Modelle: einen Schalter am Direktlink, einen Schalter am Anruflink und eine Wahl durch den Gast nur bei der Gesprächskreis-Einladung. Ein temporärer Gast, der bleiben wollte, hatte keine Möglichkeit, das Konto zu behalten. Nichts unterschied einen temporären von einem dauerhaften Gast, daher verhielten sich Profilfunktionen (Anzeigename, E-Mail, Benachrichtigungen) für beide gleich. Gruppenanrufe boten überhaupt keinen Gastlink.

### Entscheidung

**Gastkontomodus pro Link**

- Jeder Einladungslink — Direktlink, Link zum Teilen eines Anrufs, Gesprächskreis-Einladung und Gruppenanruf-Link — trägt einen **Gastkontomodus**, den die beratende Person wählt:
  - **Nach der Sitzung löschen** (`TEMPORARY`) — das heutige temporäre Konto nach §3 und §4.
  - **Gäste wählen** (`GUEST_CHOOSES`) — beim Eintritt wählt der Gast „ohne Konto beitreten“ (temporär) oder „Konto erstellen“ (dauerhaft).
  - **Dauerhaftes Konto** (`PERMANENT`).
- **Gäste erlaubt: ja / nein** bleibt eine eigene Entscheidung pro Link. Der Modus sagt nur, welche Art von Konto ein Gast erhält.
- **Gastnamen** bleiben durch die Regel zum Funktionszugriff der Gesprächsart geregelt, nicht durch den Link.
- Bestehende Direktlinks, bei denen „temporäres Konto“ eingeschaltet war, verhalten sich wie **Gäste wählen**, sodass sich ihr Verhalten nicht ändert.

**Obergrenzen durch Plattform und Träger**

- Welche Modi angeboten werden dürfen, ist eine Berechtigung pro Modus und pro Gesprächsart (Chat, Audioanruf, Videoanruf), mit der üblichen Vererbung: Plattform erzwingt → Träger. Alle Modi beginnen als erlaubt.
- Die wirksame Menge ist das, was sowohl die Plattform als auch der Träger erlauben. Die beratende Person sieht nur Modi aus dieser Menge. Ist der bevorzugte Modus eines Links nicht erlaubt, gilt der nächste erlaubte Modus in der Reihenfolge *Dauerhaft → Gäste wählen → Nach der Sitzung löschen*.
- Die Obergrenzen gelten nun auch für Direktlinks. Sie entscheiden über die **Kontoart** eines Gastes, nicht darüber, **ob** ein Link verwendet werden darf. „Direkteinladung erlauben“ (§6 und Änderung 2026-10-28 §1) bleibt der eine Schalter für den Linkzugang.
- Das Backend setzt die Obergrenzen bei Linkerstellung und Einlösung durch; das Ausblenden einer Option ist keine Durchsetzung.

**Mein Konto behalten**

- Ein temporärer Gast kann das Konto in ein dauerhaftes umwandeln, beim Eintritt und später, bis das Konto gelöscht wird. Die einzige Eingabe ist ein **Passwort**, wie bei der Live-Chat-Umwandlung.
- Behalten ist nur erlaubt, wenn der Gast **unter Gäste wählen eingetreten** ist. Der Modus beim Eintritt wird am Konto gespeichert; eine spätere Änderung des Linkmodus betrifft nur neue Gäste.
- Ein behaltenes Konto verlässt den Löschzeitplan aus §4. Seine Nachrichten unterliegen nicht mehr der Aufbewahrung „wird mit dem Konto gelöscht“ aus §5.

**Funktionszugriff folgt der Kontoart**

- Ein dauerhafter Gast darf den Anzeigenamen ändern und E-Mail- sowie Browser-/Push-Benachrichtigungen nutzen, soweit der Funktionszugriff der Gesprächsart es erlaubt.
- Ein temporäres Konto darf das nicht: Das Backend lehnt eine Änderung des Anzeigenamens, die Anmeldung zu E-Mail-Benachrichtigungen und die Push-Registrierung ab.
- **Keine E-Mail-Adresse für temporäre Konten.** Das Speichern einer Adresse wird abgelehnt, auch bei der Registrierung; das Leeren einer Adresse bleibt erlaubt. Nach „Mein Konto behalten“ funktionieren diese Funktionen wieder.

**Lebensdauer im Gesprächskreis**

- „Ohne Konto beitreten“ bei einer Gesprächskreis-Einladung behält seine Lebensdauer von **24 Stunden**. Sie wird nicht an die Lebensdauern bis zum Sitzungsende aus §4 angeglichen.

**Gruppenanrufe erhalten einen Gastlink**

- Gruppenanrufe und Gruppentermine bieten den Gastlink im Anrufmenü an, wie 1:1-Anrufe. Gäste klopfen zuerst an (§2) und treten nur dem Anrufraum bei (ADR-020 Änderung 2026-10-28 §B).
- Einwilligung und Registrierung neuer Gäste erfolgen unter **der Beratungsstelle der Person, die den Anruf erstellt hat** (deren Einwilligungstext gilt, ADR-022 Gate 2).
- Betreut die erstellende Person mehrere oder keine der Beratungsstellen der Gruppe, wird **die Beratungsstelle der Person, der der Chat gehört,** verwendet, deterministisch gewählt, wenn diese mehrere betreut. Betreut auch diese keine davon, lässt der Link **nur bestehende Konten** ein; niemand kann sich darüber registrieren.
- Die Beratungsstelle entscheidet der Server anhand des Anrufs und der Gruppe; nichts, was der Client sendet, entscheidet darüber.
- Ein Gruppenanruf, den ein einfaches Mitglied oder eine ratsuchende Person gestartet hat, erhält **keinen Gastlink**. (Nach [ADR-020 Änderung 2026-11-17](ADR-020-scheduled-calls-secure-invitations-and-unified-contact-calendar.md#amendment-2026-11-17--only-counsellors-start-calls) sollten solche Anrufe gar nicht mehr starten; diese Regel deckt Anrufe ab, die es trotzdem gibt.)
- Die Einladungseinträge im Anruf („Einladelink senden“, „Link teilen“) folgen der Antwort des Servers **live**: Kann ein Anruf nicht geteilt werden, werden sie während des Anrufs ohne Neuladen ausgeschaltet.

### Folgen

**Positiv:** Ein Modusmodell ersetzt drei. Gäste können bleiben, ohne sich neu zu registrieren. Das Backend, nicht der Client, trennt, was temporäre und dauerhafte Gäste dürfen. Gruppenanrufe erreichen denselben Gastablauf wie 1:1-Anrufe.

**Kosten / Risiko:** Neun neue Berechtigungseinstellungen (drei Modi × drei Gesprächsarten) in TenantService und Admin. Der Eintrittsmodus muss pro Konto gespeichert werden, und der Löschjob muss ein Behalten respektieren, das mit ihm zeitlich konkurriert. Links für Gruppenanrufe brauchen eine serverseitige Bindung für verschlüsselte Gruppenanrufe. Ein temporärer Gast, der das Konto behält, braucht nach dem Setzen des Passworts ein funktionierendes Schlüssel-Backup. Ältere Clients lesen die alten booleschen Werte noch ein Release lang.

**Bezug zu ADR-033 Entscheidung 8** („wer eintreten darf: nur Gäste, nur Konten oder beide“): Die drei Modi ersetzen sie eins zu eins — *nur Gäste* = nach der Sitzung löschen, *beide* = Gäste wählen, *nur Konten* = dauerhaftes Konto. „Gäste erlaubt: nein“ ist der Modus dauerhaftes Konto. Der gespeicherte Zugangsmodus aus ADR-033 bleibt ein Release lang als Spiegel des Kontomodus erhalten.
