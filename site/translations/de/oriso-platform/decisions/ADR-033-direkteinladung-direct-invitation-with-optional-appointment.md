# ADR-033: Direkteinladung — direkte Einladung mit optionalem Termin

- **Status:** Angenommen durch den Product Owner — 2026-11-14 (Frank; vier Grilling-Runden, nach dem ersten Build überarbeitet).
- **Datum:** 2026-11-14
- **Entscheidungsverantwortlich:** Frank Gerhardt (Product Owner)
- **Ändert:** ADR-029 (Direktlinks werden zu Direkteinladungen; ein Link kann einen Termin tragen; ein Gast kann einem bestehenden Gespräch beitreten) und die Invariante aus ADR-020, dass eine Anrufeinladung keinen Zugriff auf den Verlauf des Ursprungsgesprächs gewährt (Entscheidung 4).
- **Bezug:** ADR-020 (geplante Anrufe, sichere Einladungen), ADR-032 (Kalender für Berater:innen: Er zeigt diese Termine, ist aber nicht für den Einladungsablauf zuständig), ADR-002 und ADR-004 (Verlauf bei spätem Beitritt, siehe die Änderung in ADR-002), ADR-022 (Einwilligungs-Gates)
- **Issues:** [ORISO-Frontend#2252](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2252), [ORISO-Frontend#2142](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2142), [ORISO-Frontend#1869](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/1869), Epic [ORISO-Frontend#585](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/585)

## In einfachen Worten

Bisher konnte eine beratende Person einen „Direktlink“ für ein Treffen erstellen, aber der Link wusste nichts über das Treffen. Alle, die ihn öffneten, landeten in ihrem eigenen getrennten Gespräch, und die Terminübersicht zeigte nichts davon. Diese Aufzeichnung macht aus dem Link eine **Direkteinladung**, die einen Termin tragen kann. Mit Termin treffen sich alle, die sie öffnen, in einem gemeinsamen Gespräch (Chat und Anruf). Eine beratende Person kann außerdem eine zweite Person, zum Beispiel eine Dolmetscherin, zu einem bereits bestehenden Gespräch hinzufügen. Diese Person sieht, was ab ihrem Beitritt geschrieben wird, nicht, was vorher geschrieben wurde, und verliert den Zugang, wenn die Einladung abläuft.

## Kontext

Berater:innen erstellen einen Direktlink für ein bestimmtes Treffen, manchmal mit einer zweiten Person wie einer Dolmetscherin (Frank, Sprachnachricht 2026-11-13). ADR-029 gibt jeder Person, die einen Link öffnet, ein eigenes neues 1:1-Gespräch und ein temporäres Konto. `scheduled_at` am Link ([ORISO-Frontend#2142](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2142)) ist nur eine Beschriftung. ADR-032 entscheidet, wie Termine im Kalender angezeigt werden.

## Entscheidung

1. **Umbenennung.** „Direktlink erstellen“ wird zu **Direkteinladung**. Das Datum ist optional.
2. **Ohne Termin:** Jede Person, die sie öffnet, erhält ihr eigenes Gespräch, wie in ADR-029. Sie bleibt gültig, bis die beratende Person sie löscht.
3. **Mit Termin:** Alle, die sie öffnen, teilen sich ein **Termingespräch** (Chat und Anruf).
4. **Aus einem bestehenden 1:1-Gespräch** („Termin anlegen“ im ⋮-Menü): Weitere Personen treten dem 1:1-Gespräch durch einen **einfachen Beitritt** bei. Es wird keine Raumeinstellung umgeschaltet, und es gibt keine besondere Rolle. Wegen Megolm (ADR-004) sehen sie Nachrichten ab ihrem Beitritt. Früherer Verlauf erreicht sie nur über den bestehenden Freigabeschritt der Übertragung von Verlaufsschlüsseln, bei dem eine Person im Raum die Begründung liest und zustimmt (ORISO-Frontend `src/services/matrixRoomHistoryKeyTransfer.ts`, PR [ORISO-Frontend#2072](https://github.com/OpenResilienceInitiative/ORISO-Frontend/pull/2072)). Sie verlassen das 1:1-Gespräch, wenn die Einladung abläuft. Das ersetzt die Regel aus ADR-020 „Anrufgäste betreten nie das Ursprungsgespräch“ für chatfähige Einladungen: Ein Gast darf nun in einem Gesprächsraum sein, aber ohne früheren Verlauf.
5. **Eine Terminart.** Eine Einladung mit Datum ist derselbe Termin wie „Termin anlegen“ (Beginn und Ende), erstellt mit einer gemeinsamen Dialogkomponente.
6. **Gültigkeit** nach dem Terminende: standardmäßig 24 h, Bereich 0–48 h. Der Stepper zählt unter einer Stunde in Minuten und darüber in Stunden; ein Klick auf das Feld öffnet eine Liste.
7. **Abgelaufener Link:** Die eingeladene Person kann „Neuen Link anfragen“ drücken; die beratende Person erhält einen Hinweis mit „Neuen Link senden“. Die beratende Person kann auch von sich aus einen neuen Link aus dem Chat senden.
8. **Wer eintreten darf**, pro Einladung: nur Gäste, nur Konten oder beide (die Person wählt).
9. **Gäste** (Dolmetschende sind gewöhnliche Gäste) verlieren den Zugang, wenn die Einladung abläuft. Das Termingespräch wird dann **automatisch archiviert**.
10. **Zeitpunkt:** Der Chat ist sofort nutzbar; der Warteraum für den Anruf öffnet **15 Minuten vor** Beginn.
11. **Anklopfen:** ein Schalter, standardmäßig an, während des Anrufs änderbar (ADR-029 §2 bleibt der Standard).
12. **Kalenderdatei:** „.ics — In Kalender eintragen“ jetzt; Erinnerungen später mit [ORISO-Frontend#974](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/974).
13. **Dashboard:** eine Seite „Termine & Direkteinladungen“ mit zwei Abschnitten (mit Termin, nach Datum; ohne Termin, wie die heutigen Kacheln) und einem gestalteten Zustand für leer und wenige Einträge. Storybook kommt zuerst.

### Gäste in einem bestehenden Gespräch

Ein Gast ist ein temporäres Konto nach ADR-029. Bei einer Einladung in ein bestehendes Gespräch gilt:

- Der Gast tritt einfach bei und wählt „behalten“ oder „löschen“ für seine eigenen Nachrichten ([ORISO-Frontend#1869](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/1869), ADR-029 Änderung 2026-10-28 §6 und §8).
- Seine Einträge bleiben gemäß dem Aufbewahrungsmodus für Nachrichten der Plattform erhalten (ADR-029 §5).
- Das Gastkonto wird wie in ADR-029 gelöscht. Neu ist nur, dass der Gast **das Gespräch verlässt, wenn die Einladung abläuft**.

## Überarbeitung 2026-11-14 (nach dem Build)

Der erste Build schaltete die Verlaufssichtbarkeit des Raums auf „joined“, lehnte Räume mit Klartext-Ereignissen ab, sperrte Power-Levels und fügte eine Mitgliedsmarkierung hinzu. Das entfällt: Megolm plus der Freigabeschritt von `matrixRoomHistoryKeyTransfer.ts` liefern bereits „Verlauf ab Beitritt“ (verifiziert auf ORISO-Frontend `origin/dev`: Eine Schlüsselanfrage setzt voraus, dass die anfragende Person beigetretenes Mitglied ist, und eine Anfrage von einem Gerät ohne Cross-Signing des Eigentümers wartet darauf, dass eine Person sie freigibt). Der Satz aus ADR-002 „jedes beitretende Mitglied liest den vollständigen früheren Verlauf“ ist veraltet und wird dort geändert.

## Folgen

- Backend: Der Termin, sein Ablauf und der Schritt „bei Ablauf verlassen“ liegen in ORISO-UserService; das Frontend stellt sie nur dar.
- Ein Datenschutztest muss zeigen, dass ein eingeladener Gast keine Nachrichten lesen kann, die vor seinem Beitritt geschrieben wurden.
- Der Kalender aus ADR-032 listet diese Termine auf; er ist nicht für die Einladung zuständig.
- Die Glossarbegriffe sind Direkteinladung (Direct invitation), Termingespräch (Appointment conversation) und eingeladener Gast (Invited guest).

## Betrachtet und verworfen

Die Matrix-Verlaufssichtbarkeit vor dem Beitritt des Gastes auf „joined“ umzuschalten, mit einer Sperre der Power-Levels: nicht nötig, sobald Megolm und der Freigabeschritt berücksichtigt sind, und es würde Raumeinstellungen für ein bereits bestehendes Gespräch ändern.
