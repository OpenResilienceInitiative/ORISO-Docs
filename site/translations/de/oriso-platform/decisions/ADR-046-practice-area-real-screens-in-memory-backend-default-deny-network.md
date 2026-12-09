# ADR-046: Der Übungsbereich nutzt die echten Bildschirme auf einem Backend im Arbeitsspeicher hinter einem Netzwerkschutz, der standardmäßig sperrt

- **Status:** Vorgeschlagen — 2026-12-04. Hält Entscheidungen fest, die auf `dev` geliefert sind (ORISO-Frontend#2824 am 7. Dezember 2026 gemergt); die Annahme dieses Textes durch den Product Owner steht aus.
- **Datum:** 2026-12-04 (Ausnahme für den Heartbeat vom Product Owner am 2026-11-25 entschieden)
- **Entscheidungsverantwortlich:** Frank Gerhardt (Product Owner)
- **Bezug:** [ADR-007](ADR-007-live-chat-availability-and-liveness.md) (Heartbeat für die Live-Chat-Verfügbarkeit), [ADR-043](ADR-043-live-chat-queue-presence-and-one-running-chat-per-counsellor.md)
- **Issues und PRs:** [ORISO-Frontend#1622](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/1622) (Übungsbereich), [ORISO-Frontend#2545](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2545) (Übungsabläufe durchgängig); [ORISO-Frontend#2548](https://github.com/OpenResilienceInitiative/ORISO-Frontend/pull/2548), [ORISO-Frontend#2634](https://github.com/OpenResilienceInitiative/ORISO-Frontend/pull/2634), [ORISO-Frontend#2824](https://github.com/OpenResilienceInitiative/ORISO-Frontend/pull/2824)

## In einfachen Worten

Berater:innen lernen ORISO durch Tun, nicht durch das Lesen von Pfeilen. Unter Hilfe → Rundgänge starten sie eine Übung: Die **echten Bildschirme** füllen sich mit fiktiven Personen, und die beratende Person nimmt mit den echten Schaltflächen einen Live-Chat an, schreibt eine Antwort, bucht einen Termin oder übergibt einen Fall. Nichts erreicht das echte System, und nichts wird gespeichert. Wenn die Übung endet, ist alles weg.

## Kontext

Ein Rundgang, der nur auf Schaltflächen zeigt, vermittelt keinen Arbeitsablauf: Auf einem normalen Konto kommt kein Live-Chat und keine Anfrage auf Stichwort an, und niemand darf zum Training durch echte Fälle klicken. Ein eigener Demo-Mandant oder eine Kopie der Bildschirme würde sich vom Produkt entfernen und eigene Daten und Konten brauchen.

## Entscheidung

1. **Echte Bildschirme, fiktive Welt.** Eine Übung läuft im normalen Frontend. Eine Übungswelt liefert fiktive Ratsuchende, Sitzungen und Matrix-Ereignisse aus dem Arbeitsspeicher (`src/practice/fakeRest`, `src/practice/fakeMatrix`). Geskriptete Personen antworten.
2. **Standardmäßig gesperrtes Netzwerk.** Während eine Übung läuft, umhüllt ein Schutz `fetch`, `XMLHttpRequest` und `navigator.sendBeacon`. Nur GET, HEAD und OPTIONS kommen durch. Jeder Schreibvorgang wird blockiert, sofern er nicht auf einer kurzen Freigabeliste steht; XHR und Beacons erhalten keine Ausnahme. Das Backend im Arbeitsspeicher sitzt über dem Schutz und beantwortet Übungsendpunkte zuerst.
3. **Die Freigabeliste hat drei Einträge.** Das Speichern des Fortschritts des laufenden Rundgangs (nur für die ID dieses Rundgangs), die Token-Erneuerung des Identitätsanbieters (sonst würde die Anmeldung der beratenden Person während der Übung ablaufen) und der Heartbeat für die Live-Chat-Verfügbarkeit der beratenden Person (Product Owner, 2026-11-25): Eine beratende Person, die wirklich verfügbar ist, darf nicht aus der echten Warteschlange fallen, weil sie übt. Der Verfügbarkeitsschalter innerhalb der Übung ändert nur den Übungszustand.
4. **Bewusster Start, nur auf dem Desktop.** Eine Übung startet nur durch einen Klick in der Hilfe, für Berater:innen, auf einem ausreichend großen Bildschirm; sie startet nie bei der Anmeldung.
5. **Übungs- und echte Erinnerungen werden getrennt gehalten.** Die echten Erinnerungen der Live-Chat-Warteschlange sind vom Übungsgast getrennt, sodass eine Übung nie wie eine echte Anfrage klingelt.

## Erwogene Optionen

- **Nur Erklär-Rundgänge.** Günstig, aber Berater:innen sehen nie, wie ein Live-Chat ankommt. Für die Übungsabläufe aufgegeben; weiterhin dort genutzt, wo keine Übung verfügbar ist.
- **Ein Demo-Mandant mit vorbefüllten Daten auf dem echten Backend.** Echt, aber geteilt, braucht Konten und Bereinigung, und Fehler werden gespeichert. Verworfen.
- **Eine eigene Übungs-App.** Entfernt sich vom Produkt. Verworfen.

## Folgen

- Jeder neue Übungsablauf muss seine Endpunkte zum Backend im Arbeitsspeicher hinzufügen; alles, was er vergisst, fällt zum Schutz durch und wird blockiert, nicht gesendet.
- Bewusst nicht vom Schutz abgedeckt: Formularübermittlungen und Link-Navigationen, GET-Ladevorgänge von Bildern und Styles, Code, der eine Referenz auf `fetch` aus der Zeit vor der Installation des Schutzes behalten hat. WebSocket wird nicht umhüllt, weil die App von ihren Sockets nur liest.
- Die Freigabeliste ist eine Produktentscheidung. Ein neuer Eintrag braucht dieselbe ausdrückliche Zustimmung wie der Heartbeat.

## Wie wir es prüfen

- Frontend-Unit-Tests für den Schutz und die Anfragerichtlinie (`networkGuard.test.ts`, der auch `requestPolicy.ts` abdeckt), die Backends im Arbeitsspeicher und die Übungswelt; Integrationsläufe, die jede Anfrage eines Ablaufs aufzeichnen.
- Storybook `Organisms/PracticeFlow` in Chromium.
- Noch nicht ausgeführt: die Playwright-Prüfung gegen Dev, die sicherstellt, dass keine Übungsschreibvorgänge stattfinden (`assertNoPracticeWrites`).
