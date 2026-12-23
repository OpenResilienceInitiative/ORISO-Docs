# ADR-045: Über Mandanten hinweg erreicht nur die direkt zugewiesene beratende Person einen anonymen Live-Chat

- **Status:** Angenommen von Frank (Product Owner) — 2026-12-22. Vorgeschlagen am 2026-12-04; Liste, Beenden und Archivieren sind auf `dev`. Eine Lücke ist offen: Das Beenden lässt noch einige registrierte Sitzungen zu (Entscheidung 2, [ORISO-UserService#1986](https://github.com/OpenResilienceInitiative/ORISO-UserService/issues/1986)).
- **Datum:** 2026-12-04
- **Entscheidungsverantwortlich:** Frank Gerhardt (Product Owner)
- **Bezug:** [ADR-008](ADR-008-supervision-role-and-side-channel-confidentiality.md) Entscheidung 1 (kein trägerübergreifender Zugriff für Supervision), [ADR-009](ADR-009-global-topic-category-ownership-and-ai-assisted-translation.md) (Themen auf Plattformebene, technischer Mandant 0), [ADR-043](ADR-043-live-chat-queue-presence-and-one-running-chat-per-counsellor.md), [ADR-044](ADR-044-finished-live-chats-read-only-archive-deleted-after-48-hours.md)
- **Issues und PRs:** [ORISO-UserService#1870](https://github.com/OpenResilienceInitiative/ORISO-UserService/issues/1870); [ORISO-UserService#1869](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/1869), [ORISO-UserService#1871](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/1871); Annehmen über Mandanten hinweg seit [ORISO-Frontend#774](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/774); Archivieren [ORISO-UserService#1879](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/1879)

## In einfachen Worten

Jeder Träger (Mandant) sieht nur seine eigenen Gespräche. Ein Themen-Live-Chat durchbricht dieses Muster: Der Gast startet ihn in einem Mandanten, und eine beratende Person eines anderen Trägers, die das Thema bedient, darf ihn annehmen. Dieser Eintrag legt die Regel für Live-Chats fest: **Die beratende Person, die diesem anonymen Chat direkt zugewiesen ist,** darf ihn in ihrer Liste sehen, beenden und archivieren. Niemand sonst von diesem Träger erreicht ihn. Gespräche nur für Mitglieder haben ihre eigene, ältere Ausnahme für ihre Teilnehmenden (siehe Kontext).

## Kontext

Themen liegen auf Plattformebene. Ein Gast, der einen Themen-Live-Chat öffnet, erhält eine Sitzung im Mandanten des Gastes. Wenn eine beratende Person eines anderen Trägers sie annimmt, wird die Beratungsstelle der Sitzung zu deren Beratungsstelle, aber `tenant_id` bleibt beim Gast. UserService filtert jedes Laden nach ID und jede Liste nach dem Mandanten der aufrufenden Person (`TenantScopedLoadByIdListener`). Deshalb stand der angenommene Chat in keiner Liste, und „Chat beenden“ antwortete mit 404, während der Chat des Gastes weiterlief (Dev, 4. Dezember 2026). Das Annehmen funktionierte bereits über Mandanten hinweg. Vor diesem Eintrag gab es zwei mandantenübergreifende Pfade, die weiter reichen als er: Das Öffnen nach ID (`getDirectlyAssignedSessionsByIdsCrossTenant`) lässt jede Sitzung zu, die die beratende Person berät oder an der sie als Teilnehmende eines Gesprächs nur für Mitglieder beteiligt ist, nicht nur anonyme; und `participantSessionAcrossTenants` öffnet Chats nur für Mitglieder für Teilnehmende eines anderen Trägers.

## Entscheidung

1. **Die Sitzung bleibt im Mandanten des Gastes.** Sie wird beim Annehmen nicht in den Mandanten der beratenden Person verschoben, weil das Konto des Gastes und sein Anspruch auf das Beenden dort liegen und der Gast sonst den Zugang zu seinem eigenen Chat verlieren würde.
2. **Eine enge Ausnahme.** Wenn das mandantenbezogene Laden nichts findet und die aufrufende Person eine beratende Person ist, sucht UserService die Sitzung über Mandanten hinweg und lässt sie nur zu, wenn die aufrufende Person die **direkt zugewiesene** beratende Person ist. Liste, Beenden und Archivieren nehmen nur **anonyme** Sitzungen (`RegistrationType.ANONYMOUS`). Dieser Typ kennzeichnet die Sitzung eines Live-Chat-Gastes; er ist keine zweite Art von Konto (ADR-038). Lücke am 22. Dezember 2026: Das Beenden auf `dev` lässt auch registrierte Sitzungen mit der Postleitzahl `00000` zu, zum Beispiel Gäste eines Einladungslinks, und sperrt dabei deren Konto. Der Product Owner hat am 2026-12-22 entschieden, dass das Beenden sie über Mandanten hinweg mit 403 ablehnen muss; im eigenen Mandanten bleibt das Beenden, wie es ist ([ORISO-UserService#1986](https://github.com/OpenResilienceInitiative/ORISO-UserService/issues/1986)).
3. **Sie gilt für Liste, Beenden und Archivieren.** Die Sitzungsliste der beratenden Person ergänzt solche Chats; Beenden und Archivieren führen die ganze Operation im technischen Mandanten aus, wie das Annehmen, und stellen danach den Mandanten der aufrufenden Person wieder her. Das Archivieren über Mandanten hinweg kam mit ORISO-UserService#1879.
4. **Alles andere wird abgelehnt, ohne die Existenz zu verraten.** Eine andere beratende Person und eine fehlende Sitzung erhalten 404, nicht 403, sodass die Antwort nicht verrät, dass eine Sitzung eines anderen Mandanten existiert. Eine registrierte (nicht anonyme) Sitzung eines anderen Mandanten läuft weiter und wird je Operation abgelehnt: Das Beenden antwortet mit 403 (nur ihre zugewiesene beratende Person erreicht diese Prüfung), das Archivieren mit 404 (ORISO-UserService#1879). Eine ratsuchende Person löst nie eine Suche über Mandanten hinweg aus.

## Erwogene Optionen

- **Die Sitzung beim Annehmen in den Mandanten der beratenden Person verschieben.** Für die beratende Person sauber, schneidet aber den Gast von seinem eigenen Chat ab. Verworfen.
- **Den Mandantenfilter für Live-Chats allgemein aufheben.** Würde jeden Live-Chat jedes Trägers für jede beratende Person sichtbar machen. Verworfen; es widerspricht der Grenze, die ADR-008 für Supervision zieht.
- **Themen-Live-Chats im technischen Mandanten führen.** Eine größere Änderung an der Gasterstellung (ADR-038) und am Themen-Routing. Derzeit nicht gewählt.

## Folgen

- Jede weitere Operation auf einem solchen Chat braucht dieselbe Prüfung, eine nach der anderen. Den Pfad zum Öffnen nach ID auf anonyme Sitzungen einzuschränken ist eine eigene Entscheidung. Bekannte Lücken am 4. Dezember 2026: `fetchSessionForConsultant` (404 auf Dev für einen solchen Chat gesehen), die Sync-Registrierung (es werden keine Nachrichtenbenachrichtigungen registriert), Supervisoren, Fallübergabe, Termine und `getTeamSessionsForConsultant` antworten noch mit 404 oder wurden nicht geprüft.
- Jeder neue Endpunkt, der eine Sitzung nach ID lädt, muss entscheiden, ob er zu dieser Ausnahme gehört. Der Standard ist nein.

## Wie wir es prüfen

- UserService: `AcceptedLiveChatOfAnotherTenantListIT`, `FinishAcceptedLiveChatOfAnotherTenantIT` (die zugewiesene beratende Person beendet ihn; eine andere beratende Person 404; registrierte Sitzung 403; fehlend 404; der Fall einer registrierten Sitzung mit der Postleitzahl `00000` kommt mit ORISO-UserService#1986) und `ArchiveAcceptedLiveChatOfAnotherTenantIT` (ORISO-UserService#1879).
- Auf Dev: Ein Gast kommt über Mandant A herein, eine beratende Person von Mandant B nimmt an, sieht den Chat unter „Live-Chat“ und beendet ihn; eine zweite beratende Person von Mandant B erhält für dieselbe ID 404.
