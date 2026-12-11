# ADR-028 — Fähigkeitenkarte: bleibt im Hub, Health kommt über den Patch-Mechanismus in das Knotenpanel des Viewers

**Status:** Vorgeschlagen. **Datum:** 2026-10-24.
**Entscheidungsverantwortlich:** Frank Gerhardt. **Technische Prüfung:** Nikunj (Frontend), Hassan Saeed (Hosting).
**Geltungsbereich:** `tools/understand-anything` (Hub-Karte, Patches für den gehosteten Viewer), Epic [Docs#213](https://github.com/OpenResilienceInitiative/ORISO-Docs/issues/213), Ticket [Docs#224](https://github.com/OpenResilienceInitiative/ORISO-Docs/issues/224).
**Bezug:** Docs#197 (Planungskarte), Docs#199 (Deep Links), Spec-Story 41.

## Frage

Die Fähigkeitenkarte (`site/hub/map`) und der Understand-Anything-Viewer (UA) dokumentieren beide denselben Code. Epic #213 ergänzt die Karte um eine Health-Ansicht. Wie vermeiden wir zwei Dokumentationsoberflächen, die dieselbe Arbeit doppelt brauchen (Spec-Story 41)?

## Wo wir heute stehen (gemessen auf `feat/213-health-jobs`)

- **Hub-Karte:** statische Seite ohne Inline-Script oder -Style, `fetch` von JSON aus `map/data/` vom selben Ursprung, in den Playwright-Tests unter der CSP `default-src 'self'; script-src 'self'; connect-src 'self'` ausgeführt. Optionale Dateien wie `board.json` kommen unter `MEAS.<file>` an. Health-Datensätze werden auf dieselbe Weise ankommen.
- **Viewer:** Das Upstream-UA-Dashboard wird von `install.py` auf einem festgelegten Commit installiert (`toolchain.lock.json`, Upstream 2.9.4), fünf ORISO-Patches werden mit `git apply --check` angewendet, jeder Patch trägt einen sha256 in der Lock-Datei, und Core und Dashboard werden zu einem unveränderlichen Release gebaut. Die Patches fügen insgesamt etwa 2.500 Zeilen hinzu. `NodeInfo.tsx` wird von drei der fünf Patches berührt und `App.tsx` von zweien. Es gibt kein automatisches Upstream-Update; ein Upgrade ist ein manuelles Neufestlegen plus Patch-Rebase.
- **Brücke (#199):** `oriso-deep-link-v1.patch` (122 Zeilen, 3 Dateien, plus `deep-link.mjs` und dessen Test) bringt jeden Viewer dazu, `?node=<id>` zu akzeptieren, und ergänzt jedes Knotenpanel um „Auf der Karte zeigen“, verlinkt auf `/map/#node=<id>`. Die Knoten-IDs sind auf beiden Seiten gleich (`capability:<slug>`, `<repo>::folder:<dir>`, `<repo>::file:<path>`).
- **Viewer-CI** (`ua-tooling.yml`) installiert bereits den festgelegten Upstream und führt vitest und Playwright gegen das gepatchte Dashboard aus, sodass ein Patch eine echte Test-Umgebung hat.
- **Noch nicht gebaut:** der Health-Laufdatensatz (#218) und die Kriteriendateien (#217). Ihr Schema ist offen.

## Optionen

### A. Karte bleibt im Hub, Verknüpfung über Deep Links (Status quo)

Health bleibt eine Kartenansicht. Der Viewer verlinkt auf die Karte (vorhanden) und die Karte auf den Viewer (vorhanden). Im Viewer ändert sich nichts.

- Upstream-Kosten: keine.
- Duplizierung: Die Person sieht Health auf der Karte und Code-Fakten im Viewer, an zwei Orten. Pro Knoten ist der Text nicht dupliziert (Graph-Zusammenfassungen liegen im Graphen, Health in Laufdateien), aber man muss zwischen zwei Apps wechseln, um beides zu lesen.
- CSP und Sicherheit: keine Änderung.
- Tests: keine neuen Tests.
- Aufwand: 0 Tage über die bereits in #214–#220 geplante Health-Ansicht hinaus.

### B. Health-Abschnitt im Knotenpanel des Viewers über den bestehenden Patch-Mechanismus

`oriso-health-section-v1.patch` hinzufügen: eine kleine schreibgeschützte Komponente im Knotenpanel, die den neuesten Health-Datensatz für die ausgewählte Knoten-ID vom selben Ursprung abruft und Score, Datum, Modell, Lauf-Link und „Auf der Karte zeigen“ anzeigt. Die Karte bleibt der Ort für Überblick, Trends und Vergleich. Der Viewer zeigt denselben Datensatz für einen Knoten.

- Upstream-Kosten: ein weiterer Hunk in `NodeInfo.tsx` (bereits die am stärksten gepatchte Datei) und eine neue Datei. Geschätzt 150–250 Patch-Zeilen. Bei jedem Upstream-Update muss dieser Hunk erneut geprüft werden; ein Konflikt lässt `git apply --check` laut fehlschlagen, nie stillschweigend. Schätzung: etwa ein halber Tag pro Upstream-Update zusätzlich zu den bestehenden Patches.
- Duplizierung: keine bei den Daten. Beide Oberflächen lesen dieselbe exportierte Laufdatei; eine gemeinsame Hilfsfunktion entscheidet über den „neuesten Datensatz für einen Knoten“. Die Darstellung existiert zweimal (eine kleine React-Komponente und der DOM-Code der Karte); das sind die Kosten zweier Oberflächen.
- CSP und Sicherheit: Der Abschnitt liest nur JSON per `GET` vom selben Ursprung, daher genügt `connect-src 'self'`. Es muss geprüft werden, ob die nginx-Routen des gehosteten Viewers den Datenpfad durchlassen (die Viewer-Routen sind eine Freigabeliste in `viewer-routes.json`, und die tatsächlichen Antwort-Header des Viewers liegen nicht in diesem Repository; das ist also nicht verifiziert). Vom Modell geschriebene Begründungen für Bewertungen sind nicht vertrauenswürdiger Text: Sie werden nur als Textknoten dargestellt, nie als HTML. Private Repositories exportieren nur Zählwerte, daher muss der Abschnitt dort „keine Daten“ anzeigen, keinen leeren oder geratenen Wert. Die Zugriffstokens des Viewers pro Dienst dürfen nicht an den Datenpfad gesendet werden.
- Tests: reine Tests der Hilfsfunktion mit `node --test` (wie `deep-link.test.mjs`), ein vitest für die Komponente und ein Playwright-Lauf im bestehenden Job `ua-tooling`. Die Regel „keine erfundenen Daten“ wird gebraucht: Die angezeigten Zahlen entsprechen den exportierten Feldern.
- Aufwandsschätzung: 3 bis 4 Tage, sobald das Schema des Laufdatensatzes (#218) stabil ist, einschließlich Hashes in der Lock-Datei, nginx-Route und CI.

### C. Dashboard forken und die Karte zu einer nativen Ansicht machen

Upstream forken und die Karte als Ansicht in das Dashboard integrieren (dieselbe React-App, derselbe Store).

- Upstream-Kosten: am höchsten. Wir wären Eigentümer eines abweichenden Dashboards unbekannter Größe (ich konnte Upstream aus dieser Sitzung nicht untersuchen, daher sind Größe und Release-Takt nicht gemessen). Jedes Upstream-Update wird zu einem Merge unserer ganzen App, nicht von fünf begrenzten Patches. Der Patch-Ansatz existiert genau dafür, dass wir Upstream neu festlegen können.
- Duplizierung: beseitigt die zweite Oberfläche, aber erst, nachdem die Karte (Tokens, Drilldown, Board-Balken, Planungsverschiebungen, Epic-Panel, Drag and Drop, zweisprachige Oberfläche, 320-px-Layout) in React neu geschrieben und ihre Playwright-Suite portiert ist.
- CSP und Sicherheit: Das Dashboard wird von Vite mit anderen Annahmen gebaut (Inline-Styles über Bibliotheken sind in Apps im Stil von React Flow üblich). Der strikte Vertrag der Karte „kein style-Attribut“ müsste auf einer neuen Laufzeit erneut nachgewiesen werden. Der schreibende Planungspfad (`plan.mjs`-Intents) läge in einer größeren Angriffsfläche.
- Tests: Die Suites der Karte (`map-render`, `board-agg`, `plan-move`, Veröffentlichung) müssen portiert oder gegen die neue Ansicht ausgeführt werden.
- Aufwandsschätzung: 25 bis 40 Arbeitstage für die Portierung plus eine dauerhafte Merge-Last von Tagen pro Upstream-Release. Das ist eine Schätzung der Größenordnung, keine Messung.

## Vergleich

| | A. Hub + Deep Links | B. Knotenpanel-Abschnitt per Patch | C. Fork, native Ansicht |
| --- | --- | --- | --- |
| Upstream-Pflege | keine | ein weiterer Hunk in `NodeInfo.tsx`, etwa 0,5 Tage pro Update | vollständiger Fork-Merge, Tage pro Update |
| Doppelte Dokumentation | zwei Apps, ein Wechsel | keine bei den Daten, kleine doppelte Darstellung | keine nach der Portierung |
| CSP / Sicherheit | unverändert | Lesen vom selben Ursprung, reine Textdarstellung, Prüfung der Routen-Freigabeliste | strikter Kartenvertrag muss erneut nachgewiesen werden |
| Tests | keine neuen | Hilfsfunktion + vitest + Playwright im bestehenden Job | alle Karten-Suites portieren |
| Aufwand | 0 | etwa 3 bis 4 Tage (nach #218) | etwa 25 bis 40 Tage |
| Umkehrbar | ja | ja, Patch und Lock-Eintrag entfernen | schwer |

## Entscheidung

**Empfohlen: B, in zwei Schritten gebaut.**

1. Jetzt: A. Die Health-Ansicht wie geplant in der Hub-Karte ausliefern (#214–#220). Dafür ist keine Änderung am Viewer nötig.
2. Nachdem #218 das Schema des Laufdatensatzes festgelegt hat: den Health-Abschnitt im Knotenpanel als `oriso-health-section-v1.patch` hinzufügen. Er nutzt den Mechanismus aus #199, fügt einen begrenzten Patch hinzu, läuft in der bestehenden Viewer-CI und lässt den Viewer denselben Datensatz zeigen wie die Karte. Das beantwortet Story 41, ohne die Karte zu verschieben.

C wird vorerst abgelehnt.

Warum nicht bei A aufhören: Im Viewer lesen Menschen Code-Fakten, daher fehlt Lesenden Health direkt daneben am meisten. Warum nicht C: Es kostet Wochen und bringt eine unbegrenzte Merge-Last für einen Gewinn (eine Oberfläche), den B in wenigen Tagen erreicht, und die Ablehnung folgt der Projektregel, erst dann Aufwand zu investieren, wenn es Belege gibt. Wir haben noch keine Belege dafür, dass Nutzende die Karte im Viewer brauchen.

## Stand des Prototyps

Bewusst nicht prototypisiert. Option B ist im Prinzip günstig, lässt sich heute aber nicht ehrlich bauen:

- Das Schema des Health-Datensatzes (#218) existiert nicht, eine Komponente würde also an eine erfundene Form gebunden.
- Ein Patch muss auf den festgelegten Upstream angewendet, neu gebaut und in `toolchain.lock.json` neu gehasht werden, und er braucht den installierten Upstream-Baum für vitest und Playwright. Dieser Baum ist in dieser Arbeitsumgebung nicht verfügbar.

Die Form der Arbeit ist oben beschrieben. Der erste Tracer-Slice ist die reine Hilfsfunktion (`latestRecordForNode(records, nodeId)`) mit `node --test`, danach die Komponente.

## Auslöser für einen Wechsel

Von B zu C nur wechseln, wenn **mindestens zwei** dieser Bedingungen ein ganzes Quartal lang gelten:

1. Mehr als die Hälfte der Kartensitzungen beginnt mit einem Deep Link aus dem Viewer (die beiden Apps sind also ein Arbeitsablauf), gemessen an den bestehenden Einstiegspunkten `?node=` und `#node=`.
2. Wir brauchen Kartenfunktionen in der Graph-Zeichenfläche des Viewers selbst (zum Beispiel Health-Einfärbung im Graphen oder Planungsverschiebungen aus dem Graphen), die ein Abschnitt im Knotenpanel nicht bieten kann.
3. Die Pflege der Viewer-Patches kostet mehr als etwa zwei Tage pro Upstream-Update, oder ein Upstream-Update ist bei zwei Updates hintereinander an `git apply --check` gescheitert.
4. Upstream übernimmt keinen unserer Patches, und wir pflegen das Dashboard de facto bereits selbst.

Früher von A zu B wechseln, wenn Health-Läufe existieren (#218 zusammengeführt) und Prüfende beim Lesen eines Knotens nach Scores fragen.

## Folgen

- #224 ist mit diesem ADR erfüllt. Ein Folgeticket für den B-Patch soll nach #218 eröffnet werden, blockiert durch #218.
- Der Viewer-Abschnitt darf nur exportierte Laufdateien lesen und muss „keine Daten“ anzeigen, wenn keine existieren.
- Diesen ADR überprüfen, wenn sich der festgelegte Upstream-Stand ändert oder #218 umgesetzt ist.
