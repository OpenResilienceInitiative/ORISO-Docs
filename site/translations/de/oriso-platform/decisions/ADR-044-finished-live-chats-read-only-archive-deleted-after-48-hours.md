# ADR-044: Beendete Live-Chats liegen in einem schreibgeschützten Archiv und werden 48 Stunden nach dem Ende gelöscht

- **Status:** Angenommen von Frank (Product Owner) — 2026-12-22. Vorgeschlagen am 2026-12-04; die Entscheidungen sind auf `dev` (die Entscheidungen 4–8 mit [ORISO-UserService#1879](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/1879) und [ORISO-Frontend#2857](https://github.com/OpenResilienceInitiative/ORISO-Frontend/pull/2857)). Der Product Owner hat die beiden früheren offenen Fragen am 2026-12-09 entschieden (Entscheidungen 7 und 8). Zwei Lücken sind offen: Andere Änderungen verschieben das Löschdatum noch (Entscheidungen 2 und 8, [ORISO-UserService#2011](https://github.com/OpenResilienceInitiative/ORISO-UserService/issues/2011)), und das Archivieren eines laufenden Chats fragt nicht nach (Entscheidung 7, [ORISO-Frontend#3099](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/3099)).
- **Datum:** 2026-12-04
- **Entscheidungsverantwortlich:** Frank Gerhardt (Product Owner)
- **Bezug:** [ADR-043](ADR-043-live-chat-queue-presence-and-one-running-chat-per-counsellor.md) (wie ein Live-Chat endet), [ADR-045](ADR-045-cross-tenant-access-only-for-the-directly-assigned-counsellor.md) (Archiv über Mandanten hinweg), [ADR-029 §4](ADR-029-direct-links-knock-first-admission-and-temporary-accounts.md#4-lifetimes-are-platform-settings) (Lebensdauer temporärer Konten aus Links), [ADR-007](ADR-007-live-chat-availability-and-liveness.md)
- **Issues und PRs:** [ORISO-Frontend#2856](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2856), [ORISO-UserService#1879](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/1879), [ORISO-Frontend#2857](https://github.com/OpenResilienceInitiative/ORISO-Frontend/pull/2857); [ORISO-Frontend#2788](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2788); [ORISO-UserService#1862](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/1862), [ORISO-Frontend#2789](https://github.com/OpenResilienceInitiative/ORISO-Frontend/pull/2789); Folgearbeit [ORISO-Frontend#2798](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2798)

## In einfachen Worten

Wenn ein Live-Chat endet, verlässt er die laufenden Gespräche der beratenden Person und wandert in den Tab **Archiv**. Dort kann die beratende Person ihn noch lesen, aber niemand kann schreiben. Der Chat und das Konto des Gastes werden spätestens **48 Stunden** nach dem Ende gelöscht. Die Karte sagt, wann („Wird spätestens am … gelöscht“). Dieselbe Regel gilt, wenn die beratende Person den Chat von Hand archiviert. Das Archivieren eines noch laufenden Chats beendet ihn zuerst für den Gast. Wird ein Chat wieder aus dem Archiv geholt, öffnet ihn das nie erneut: Er bleibt beendet und schreibgeschützt, und das Löschdatum verschiebt sich nicht.

## Kontext

Ein Live-Chat ist anonym und kurz. Der Gast hat ein temporäres Konto (ADR-038) und meist keinen Weg zurück. Vor diesem Eintrag stapelten sich beendete Live-Chats auf der ersten Seite der Liste der beratenden Person, und archivierte Live-Chats wurden nie gelöscht: Die anonyme Bereinigung erfasste nur Sitzungen im Status DONE. Der Löschhinweis las ein Datum, das der Server als 0 schickte, und erschien deshalb selten.

Berater:innen brauchen nach einem Chat trotzdem einen kurzen Rückblick, zum Beispiel um eine Notiz zu schreiben oder einen Fall weiterzugeben. Alles für immer aufzubewahren ist für anonyme Gäste nicht akzeptabel.

## Entscheidung

1. **Das Ende verschiebt den Chat ins Archiv.** Ein beendeter (DONE) Live-Chat verlässt „Meine Gespräche“ und wird im Tab „Archiv“ aufgeführt, die neueste Änderung zuerst. Er ist für alle schreibgeschützt.
2. **48 Stunden, dann weg.** Die anonyme Bereinigung löscht das Gastkonto und seine Sitzungen 2.820 Minuten (47 Stunden) nach der letzten Aktualisierung jeder Sitzung (`updateDate`, gesetzt beim Statuswechsel); alle Sitzungen des Gastes müssen den Endzustand erreicht haben. Der Job läuft stündlich, sodass der Chat spätestens 48 Stunden nach dem Ende weg ist. Das Fenster ist die bestehende Einstellung `user.anonymous.deleteworkflow.periodMinutes`. Die 48 Stunden sind eine Zusage an den Gast und zählen immer ab dem Ende des Chats. Lücke am 23. Dezember 2026: `updateDate` verschiebt sich bei jeder Änderung der Sitzungszeile, zum Beispiel bei einer Fallübergabe; die Bereinigung braucht deshalb einen festen Endzeitpunkt ([ORISO-UserService#2011](https://github.com/OpenResilienceInitiative/ORISO-UserService/issues/2011)).
3. **Der Gast wird einmal und deutlich informiert.** Wenn der Chat endet, wird das Eingabefeld des Gastes gesperrt, und ein Dialog sagt, dass das Konto gelöscht wird, nach 48 Stunden endgültig entfernt wird und bei der beratenden Person archiviert ist. Die einzige Aktion ist „Abmelden“. Einen beendeten Gastchat in ein dauerhaftes Konto umzuwandeln wird nicht angeboten (Product Owner, 3. Dezember 2026); dies umschaltbar zu machen ist [ORISO-Frontend#2798](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2798).
4. **Archivieren von Hand folgt derselben Uhr.** Ein Live-Chat im Status IN_ARCHIVE wird von derselben Bereinigung und mit demselben Fenster gelöscht wie einer im Status DONE. Ausnahme: Live-Chats, die beim Ausliefern dieser Bereinigung schon archiviert waren, bleiben erhalten und zeigen kein Löschdatum (Product Owner, 2026-12-09); siehe Folgen. (ORISO-UserService#1879.)
5. **Der Server nennt das Löschdatum.** Die Sitzungsliste enthält `liveChatDeletionDate`; das Frontend zeigt es für beendete und archivierte Live-Chats an, statt es aus der letzten Nachricht zu berechnen. (ORISO-UserService#1879 und ORISO-Frontend#2857.)
6. **Das Archivieren eines beendeten Live-Chats ist harmlos.** Das Archivieren eines Live-Chats, der bereits DONE ist, antwortet mit Erfolg und ändert nichts, sodass eine veraltete Seite der beratenden Person keinen Fehler zeigt. (ORISO-UserService#1879.)
7. **Ein laufender Live-Chat darf archiviert werden; das beendet ihn für den Gast.** Eine beratende Person darf einen Live-Chat archivieren, der noch läuft. Das Archivieren beendet den Chat zuerst für den Gast, mit denselben Regeln wie „Chat beenden“ ([ADR-043](ADR-043-live-chat-queue-presence-and-one-running-chat-per-counsellor.md) Entscheidung 8: ein 409 gilt als beendet, ein 404 bleibt sichtbar), und archiviert ihn dann. Das ist der zweite Weg der beratenden Person, einen laufenden Chat zu beenden. Das Frontend warnt, bevor die beratende Person bestätigt („Der Live-Chat wird auch für den Gast beendet“). Lücke am 23. Dezember 2026: Die Menüs archivieren beim ersten Klick, und ein 409 zeigt einen Fehler (ORISO-Frontend#3099). Danach liegt der Chat wie jeder beendete Live-Chat im Tab Archiv (Entscheidung 1), der Gast sieht den Enddialog (Entscheidung 3), und die Löschung nach 48 Stunden gilt (Entscheidungen 2 und 4). Entscheidung 6 betrifft nur einen Chat, der bereits beendet war. (Product Owner, 2026-12-09; ORISO-UserService#1879 und ORISO-Frontend#2857.)
8. **Dearchivieren öffnet einen Live-Chat nie erneut.** Eine beratende Person darf einen Live-Chat wieder aus dem Archiv holen. Er wird beendet (DONE), bleibt schreibgeschützt und bleibt wie jeder beendete Live-Chat im Tab Archiv aufgeführt (Entscheidung 1). Dearchivieren darf die Löschung nicht hinausschieben: Der Chat wird weiterhin spätestens 48 Stunden nach seinem Ende gelöscht. Lücke am 23. Dezember 2026: Auf `dev` verschiebt der Statuswechsel `updateDate`, sodass die 48 Stunden neu beginnen. Der Product Owner hat am 2026-12-23 bestätigt, dass die Zusage an den Gast gilt und der Code geändert werden muss (ORISO-UserService#2011). (Product Owner, 2026-12-09; ORISO-UserService#1879.)

## Erwogene Optionen

- **Beendete Live-Chats in der laufenden Liste lassen, bis die beratende Person sie archiviert.** Das war das alte Verhalten; die Liste lief voll, und laufende Chats rutschten auf Seite zwei. Aufgegeben.
- **Sofort löschen, wenn der Chat endet.** Am datenschutzfreundlichsten, aber die beratende Person verliert den kurzen Rückblick. Verworfen.
- **Eine Plattformeinstellung pro Gesprächsart, wie für Link-Gäste in ADR-029 §4.** Später möglich; vorerst regelt eine bestehende Einstellung alle anonymen Gäste. Noch nicht gewählt.

## Folgen

- Das Archivieren eines Live-Chats bewahrt ihn nicht auf. Berater:innen, die etwas behalten wollen, müssen es innerhalb von 48 Stunden an anderer Stelle festhalten.
- Live-Chats, die archiviert wurden, bevor Entscheidung 4 ausgeliefert war, bleiben erhalten, weil Archivieren damals Aufbewahren hieß (Product Owner, 2026-12-09). Die Bereinigung behält das Gastkonto und alle Chats dieses Gastes. Wird ein solcher Chat dearchiviert, endet die Ausnahme: Er wird DONE, und seine 48 Stunden beginnen dann, weil sein Ende nicht gespeichert wurde.
- Eine beratende Person, deren Gast verstummt ist, kann den einen Platz für einen laufenden Chat (ADR-043) sofort durch Archivieren freigeben, ohne auf den Gast zu warten.
- Das Dearchivieren eines Live-Chats ändert keine sichtbare Liste und kann das Gespräch weder neu starten noch die Löschung verzögern. Ein Gast, der wieder sprechen möchte, startet einen neuen Live-Chat.
- Archivieren ist neben „Chat beenden“ (ADR-043 Entscheidung 8) ein zweiter Weg für die beratende Person, einen laufenden Chat zu beenden; beide folgen denselben Regeln für 409 und 404.

## Frühere offene Fragen

Der Product Owner hat beide am 2026-12-09 entschieden, nach dem ersten Entwurf dieses Eintrags:

1. **Archivieren eines laufenden Live-Chats** — erlaubt; es beendet den Chat für den Gast (Entscheidung 7).
2. **Dearchivieren** — erlaubt; der Chat kehrt als DONE und schreibgeschützt zurück, und das Löschdatum verschiebt sich nicht (Entscheidung 8).

## Wie wir es prüfen

- UserService: Tests, dass anonyme Sitzungen in DONE und IN_ARCHIVE nach dem Fenster Löschkandidaten sind und eine registrierte Sitzung nicht; dass das Archivieren eines laufenden Live-Chats ihn zuerst beendet; dass das Dearchivieren eines Live-Chats DONE setzt; und dass vor der Auslieferung archivierte Live-Chats erhalten bleiben. Mit ORISO-UserService#2011: dass Dearchivieren und eine Fallübergabe weder `liveChatDeletionDate` noch den Bereinigungszeitpunkt verschieben.
- Frontend: Stories zu `LiveChatDeletionNote` auf `dev`; die Stories `LiveChatInTheArchive` und `LiveChatInTheArchiveOnThePhone` kamen mit ORISO-Frontend#2857.
- Auf Dev: einen Live-Chat beenden, ihn unter „Archiv“ mit einem Datum höchstens 48 Stunden in der Zukunft finden und prüfen, dass er nach diesem Datum weg ist.
- Auf Dev: einen laufenden Live-Chat archivieren und prüfen, dass der Gast den Enddialog sieht; einen archivierten Live-Chat dearchivieren und prüfen, dass er schreibgeschützt in „Archiv“ bleibt, mit demselben Löschdatum.
