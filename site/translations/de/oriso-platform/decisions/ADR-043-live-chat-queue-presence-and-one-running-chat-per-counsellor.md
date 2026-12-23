# ADR-043: Präsenz in der Live-Chat-Warteschlange, ein gehaltener Platz und ein laufender Chat pro beratender Person

- **Status:** Angenommen von Frank (Product Owner) — 2026-12-22. Vorgeschlagen am 2026-12-04; die Entscheidungen sind auf `dev` geliefert.
- **Datum:** 2026-12-04 (Produktentscheidungen bei und nach der Staging-Demo am 3. Dezember 2026)
- **Entscheidungsverantwortlich:** Frank Gerhardt (Product Owner)
- **Ändert:** [ADR-007](ADR-007-live-chat-availability-and-liveness.md) Entscheidung 4 (strenges FIFO)
- **Bezug:** [ADR-038](ADR-038-one-user-id-rule-for-all-advice-seekers.md) (wie ein Gast angelegt wird), [ADR-044](ADR-044-finished-live-chats-read-only-archive-deleted-after-48-hours.md) (was nach dem Ende geschieht)
- **Issues und PRs:** [ORISO-Frontend#2788](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2788), [ORISO-Frontend#2807](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2807); [ORISO-UserService#1862](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/1862), [ORISO-Frontend#2789](https://github.com/OpenResilienceInitiative/ORISO-Frontend/pull/2789), [ORISO-Frontend#2808](https://github.com/OpenResilienceInitiative/ORISO-Frontend/pull/2808)

## In einfachen Worten

Ein Gast, der auf einen Live-Chat wartet und weggeht, blockiert nicht mehr alle hinter ihm. Der Gast gilt als **schlafend**: Er behält seinen Platz 15 Minuten lang, aber die beratende Person bedient zuerst die nächste **wache** Person. Ein Gast, der 15 Minuten weg ist, verliert den Platz, und sein temporäres Konto wird gelöscht. Eine beratende Person führt **einen** Live-Chat zur Zeit; wer nach einer Rückfrage die nächste Person annimmt, beendet damit den laufenden Chat.

## Kontext

ADR-007 machte die Warteschlange zu strengem FIFO: Die erste Person in der Reihe muss zuerst bedient werden. Bei der Staging-Demo am 3. Dezember 2026 scheiterte das in der Praxis. Ein Gast, der den Tab geschlossen hatte, blockierte die Warteschlange noch fünf Minuten lang und verschwand dann ohne ein Wort. Ein Gast, der eine sichtbare Seite unberührt ließ, galt für immer als anwesend. Berater:innen konnten einen zweiten Live-Chat starten, während einer lief, und „Chat beenden“ beendete nicht immer etwas. Der Gast erfuhr nur zufällig, was geschehen war.

Über die Präsenz muss an irgendeiner Stelle entschieden werden. Der Browser weiß, ob die Seite sichtbar ist und berührt wird; nur der Server kann die Warteschlange für alle ordnen.

## Entscheidung

1. **Die Abfrage des Gastes ist das Lebenszeichen.** Die Warteseite fragt alle 4 Sekunden ab, solange sie sichtbar ist, und pausiert, solange sie verborgen ist. Der Server speichert die letzte Abfrage. Wenn die sichtbare Seite 3 Minuten lang nicht berührt wurde, meldet die Seite ihre Leerlaufzeit, und der Server datiert das letzte Lebenszeichen um diesen Betrag zurück (nie weiter zurück als das Haltefenster).
2. **Wach oder schlafend.** Ein Gast, dessen letztes Lebenszeichen älter als 15 Sekunden ist, ist **schlafend**. „Personen vor mir“ zählt nur wache Gäste. Die Warteschlangenkarte der beratenden Person zeigt einen schlafenden Gast mit einem Mond und den Minuten, bis der Platz verloren ist.
3. **FIFO unter den Wachen.** Das Annehmen bleibt First-in-first-out, aber nur wache frühere Gäste blockieren einen späteren. Ein schlafender Gast kann nicht angenommen werden, solange in derselben Warteschlange jemand Waches wartet; ist niemand wach, geht es (Product Owner, 2026-12-09). Das ersetzt „strenges FIFO“ in ADR-007 Entscheidung 4.
4. **Der Platz wird 15 Minuten lang gehalten.** Ein Gast, der innerhalb von 15 Minuten nach der letzten Aktivität zurückkommt, auch nach dem Schließen des Browsers, erhält seinen Platz zurück. Nach 15 Minuten ist der Platz weg und wird durch eine späte Abfrage nicht wiederbelebt.
5. **Abgelaufene Gäste werden gelöscht.** Jede Minute löscht ein Replikat Gäste, die anonym sind, nur NEW- und nicht zugewiesene Sitzungen haben und seit mehr als 15 Minuten still sind. Die Prüfung wird unter der Zeilensperre wiederholt, sodass ein Gast, der inzwischen angenommen wurde oder zurückgekommen ist, bleibt.
6. **Der Gast wird informiert.** Die Seite warnt, bevor der Gast inaktiv wird (30 Sekunden vorher, mit Ton und Sprachausgabe in der App-Sprache, wo der Browser eine Stimme hat), sagt ihm, wie lange der Platz gehalten wird, warnt eine Minute vor dem Ende und schickt ihn zum ersten Bildschirm des Einladungslinks zurück, wenn der Platz weg ist.
7. **Ein laufender Live-Chat pro beratender Person.** Wird ein neuer Gast angenommen, während ein Chat läuft, wird zuerst nachgefragt; dann wird der neue Gast angenommen und der alte Chat beendet. Beim Verlassen eines laufenden Chats gibt es die Auswahl: beenden und die nächste wache Person annehmen, beenden oder weiterlaufen lassen.
8. **Ein Weg zum Beenden.** Im Menü der beratenden Person steht „Chat beenden“; im Menü des Gastes steht „Konto löschen“ für denselben Schritt. Beide laufen über denselben Beendigungspfad. Ein Beenden, das der Server mit 409 (bereits beendet) beantwortet, gilt als beendet. Ein 404 nicht: Der Fehler bleibt sichtbar, weil er nicht belegt, dass der Chat beendet ist. Er bedeutet, dass es den Chat nicht gibt oder dass diese beratende Person ihm nicht zugewiesen ist (ADR-045 Entscheidung 4).

Die Zahlen sind Konfiguration (`live.chat.queue.activePeriodMinutes=15`, `asleepAfterSeconds=15`, `idleAfterSeconds=180`, `heartbeatThrottleSeconds=3`, `expiredGuestCleanup.cron`), keine Konstanten.

## Erwogene Optionen

- **Strenges FIFO wie in ADR-007.** Auf dem Papier fair, aber ein abwesender Gast hält die ganze Warteschlange an. Aufgegeben.
- **Einen Gast entfernen, sobald der Tab verborgen ist.** Einfach, aber ein Gast, der auf dem Telefon kurz in eine andere App wechselt, verliert den Platz. Zugunsten des 15-minütigen Haltens verworfen.
- **Matrix- oder Browser-Präsenz als Signal.** Für Gäste unzuverlässig, aus demselben Grund, aus dem ADR-007 sie für Berater:innen verworfen hat. Verworfen.
- **Mehrere Live-Chats pro beratender Person.** Früher erlaubt, führte aber zu vergessenen Chats und zu Gästen, die nie eine Antwort bekamen. Verworfen.

## Folgen

- Das Löschen eines abgelaufenen Gastes ist eine Einbahntür: Keycloak-, Matrix- und Datenbankeinträge verschwinden. Die Schutzprüfung in Entscheidung 5 beschränkt es auf Gäste, die sonst nichts in ORISO haben.
- Ein altes Frontend ohne die Leerlaufmeldung hält einen Gast in einem Hintergrund-Tab abfragend und anwesend; ein Gast, der den Browser geschlossen hat, wird trotzdem nach 15 Minuten gelöscht, ohne den Hinweis bei der Rückkehr. Frontend und UserService zusammen ausliefern.
- Dieser Eintrag berührt nicht die 10-Minuten-Frist bis DONE aus ADR-007 für verlassene laufende Chats. Diese Regel ist noch nicht gebaut (ADR-007 führt sie als zurückgestellt); `dev` hat nur die 360-Minuten-Deaktivierung anonymer Konten (`user.anonymous.deactivateworkflow.periodMinutes`).

## Wie wir es prüfen

- UserService: `LiveChatQueuePresenceIT`, `SessionRepositoryQueueHeartbeatIT`, `ExpiredLiveChatQueueCleanupTest` (wach und schlafend, Personen davor, FIFO unter den Wachen, keine Wiederbelebung nach Ablauf, Schutzprüfung beim Löschen).
- Frontend: Unit- und Storybook-Tests für die Leerlaufwarnung, das Schlafend-Badge, den Dialog zum Annehmen während eines laufenden Chats und den gemeinsamen Beendigungspfad.
- Auf Dev: Ein Gast verbirgt den Tab; die beratende Person sieht den Mond und nimmt den nächsten Gast an; der erste Gast kommt innerhalb von 15 Minuten zurück und ist noch in der Reihe.
