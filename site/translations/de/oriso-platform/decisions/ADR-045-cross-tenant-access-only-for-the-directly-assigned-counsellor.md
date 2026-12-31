# ADR-045: Über Mandanten hinweg erreicht nur die direkt zugewiesene beratende Person einen anonymen Live-Chat

- **Status:** Vorgeschlagen — 2026-12-04. Hält Entscheidungen fest, die auf `dev` geliefert sind (Beenden, Liste); das Archivieren über Mandanten hinweg ist im offenen PR [ORISO-UserService#1879](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/1879). Die Annahme dieses Textes durch den Product Owner steht aus.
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
2. **Eine enge Ausnahme.** Wenn das mandantenbezogene Laden nichts findet und die aufrufende Person eine beratende Person ist, sucht UserService die Sitzung über Mandanten hinweg und lässt sie nur zu, wenn die aufrufende Person die **direkt zugewiesene** beratende Person ist. Liste und Archiv nehmen nur **anonyme** Sitzungen (`RegistrationType.ANONYMOUS`). Das Beenden prüft die Registrierung stattdessen in seiner Berechtigungsprüfung, die auch die älteren, anonymen Registrierungen ähnlichen Fälle mit der Postleitzahl `00000` zulässt; eine solche Sitzung kann über Mandanten hinweg beendet werden, wird aber nie aufgeführt.
3. **Sie gilt für Liste, Beenden und Archivieren.** Die Sitzungsliste der beratenden Person ergänzt solche Chats; Beenden und Archivieren führen die ganze Operation im technischen Mandanten aus, wie das Annehmen, und stellen danach den Mandanten der aufrufenden Person wieder her. Das Archivieren über Mandanten hinweg ist in ORISO-UserService#1879 (offen).
4. **Alles andere wird abgelehnt, ohne die Existenz zu verraten.** Eine andere beratende Person und eine fehlende Sitzung erhalten 404, nicht 403, sodass die Antwort nicht verrät, dass eine Sitzung eines anderen Mandanten existiert. Eine registrierte (nicht anonyme) Sitzung eines anderen Mandanten läuft weiter und wird je Operation abgelehnt: Das Beenden antwortet mit 403 (nur ihre zugewiesene beratende Person erreicht diese Prüfung), das Archivieren mit 404 (ORISO-UserService#1879). Eine ratsuchende Person löst nie eine Suche über Mandanten hinweg aus.

## Erwogene Optionen

- **Die Sitzung beim Annehmen in den Mandanten der beratenden Person verschieben.** Für die beratende Person sauber, schneidet aber den Gast von seinem eigenen Chat ab. Verworfen.
- **Den Mandantenfilter für Live-Chats allgemein aufheben.** Würde jeden Live-Chat jedes Trägers für jede beratende Person sichtbar machen. Verworfen; es widerspricht der Grenze, die ADR-008 für Supervision zieht.
- **Themen-Live-Chats im technischen Mandanten führen.** Eine größere Änderung an der Gasterstellung (ADR-038) und am Themen-Routing. Derzeit nicht gewählt.

## Folgen

- Jede weitere Operation auf einem solchen Chat braucht dieselbe Prüfung, eine nach der anderen. Den Pfad zum Öffnen nach ID auf anonyme Sitzungen einzuschränken ist eine eigene Entscheidung. Bekannte Lücken am 4. Dezember 2026: `fetchSessionForConsultant` (404 auf Dev für einen solchen Chat gesehen), die Sync-Registrierung (es werden keine Nachrichtenbenachrichtigungen registriert), Supervisoren, Fallübergabe, Termine und `getTeamSessionsForConsultant` antworten noch mit 404 oder wurden nicht geprüft.
- Jeder neue Endpunkt, der eine Sitzung nach ID lädt, muss entscheiden, ob er zu dieser Ausnahme gehört. Der Standard ist nein.

## Wie wir es prüfen

- UserService: `AcceptedLiveChatOfAnotherTenantListIT`, `FinishAcceptedLiveChatOfAnotherTenantIT` (die zugewiesene beratende Person beendet ihn; eine andere beratende Person 404; registrierte Sitzung 403; fehlend 404) und `ArchiveAcceptedLiveChatOfAnotherTenantIT` (ORISO-UserService#1879).
- Auf Dev: Ein Gast kommt über Mandant A herein, eine beratende Person von Mandant B nimmt an, sieht den Chat unter „Live-Chat“ und beendet ihn; eine zweite beratende Person von Mandant B erhält für dieselbe ID 404.

## Nachtrag 2026-12-24 — Ratsuchende sehen ihre eigenen Gespräche bei allen Mandanten

- **Status:** Angenommene Produktentscheidung — Frank, 2026-12-24 ([ORISO-Frontend#3066](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/3066)). Die technische Prüfung steht aus; beschrieben ist die für UserService und AgencyService vorgeschlagene Änderung, noch nicht das Verhalten von `dev`. Umsetzungsstand am 24. Dezember 2026: Die Punkte 1 bis 5 sind in [ORISO-UserService#2031](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/2031) und [ORISO-AgencyService#427](https://github.com/OpenResilienceInitiative/ORISO-AgencyService/pull/427) vorgeschlagen, Punkt 6 im Folge-PR [ORISO-UserService#2046](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/2046). Nichts davon ist gemergt. Bis #2046 gemergt ist, löscht das Löschen von Mandant A noch das ganze Konto.
- **Ändert:** den letzten Satz von Entscheidung 4, „Eine ratsuchende Person löst nie eine Suche über Mandanten hinweg aus“. Alles andere in diesem Dokument bleibt, wie es ist.

Eine ratsuchende Person, die bereits bei Mandant A beraten wird, darf eine weitere Anfrage an eine Beratungsstelle von Mandant B stellen.

1. **Das neue Gespräch gehört Mandant B**, dem Mandanten der gewählten Beratungsstelle. Das Konto bleibt bei Mandant A registriert.
2. **Die ratsuchende Person sieht ihre eigenen Gespräche bei allen Mandanten**, und nur die eigenen. Der Mandantenfilter lässt eine Zeile zu, die der aufrufenden Person gehört, und nur solange diese keine andere Plattformrolle als `user` hat. Ein Konto, das auch beratend oder administrativ tätig ist, sieht nicht mehr als bisher. Das gilt auch, wenn eine ratsuchende Person eine solche Rolle erst später bekommt: Solange sie die Rolle hat, kann sie ihre bestehenden Gespräche bei anderen Mandanten nicht mehr sehen und nicht mehr darin schreiben. Die Gespräche werden nicht gelöscht. Eine weitere Anfrage eines solchen Kontos an eine Beratungsstelle eines anderen Mandanten wird mit 403 abgelehnt, bevor etwas gespeichert wird, denn das Konto könnte dieses Gespräch weder finden noch darin schreiben (Produktentscheidung — Frank, 2026-12-31). Anfragen an Beratungsstellen des eigenen Mandanten bleiben möglich. Kein Ablauf im UserService gibt dem Konto einer ratsuchenden Person eine zweite Rolle; sie müsste direkt im Identitätsanbieter vergeben werden.
3. **Beratende und Admins sehen nicht mehr als bisher.** Mandant A sieht das Gespräch bei Mandant B nicht, und Mandant B sieht das bei Mandant A nicht. Eine beratende Person von Mandant B erreicht die ratsuchende Person nur über das Gespräch bei Mandant B.
4. **Das Gespräch folgt den Regeln seines eigenen Mandanten**: Vertrag zur Auftragsverarbeitung, pausierter Mandant, Erscheinungsbild und Absender seiner E-Mails.
5. **Das Löschen einer Beratungsstelle von Mandant B löscht kein Konto, das bei Mandant A registriert ist.** Entfernt werden nur die Gespräche bei dieser Beratungsstelle.
6. **Wird Mandant A gelöscht, gehen nur die Gespräche bei Mandant A.** Solange ein anderer Mandant die ratsuchende Person noch berät, bleiben ihr Konto und alles bei diesem Mandanten bestehen, und das Konto ist von da an dort registriert: beim Mandanten ihres neuesten verbliebenen Gesprächs. Auch wer anderswo kein Gespräch hat, aber zu einer Beratungsstelle eines anderen Mandanten gehört oder an einem Gruppenchat eines anderen Mandanten teilnimmt, etwa einer Selbsthilfegruppe, behält das Konto; es ist dann bei diesem Mandanten registriert (dass der Gruppenchat zählt: Produktentscheidung — Frank, 2026-12-31). Nur wer nichts davon hat, geht mit Mandant A.

**Reihenfolge der Auslieferung.** Es gibt keine Einstellung, die Anfragen über Mandanten hinweg einschaltet: UserService nimmt sie an, sobald ORISO-UserService#2031 ausgeliefert ist, und die Suche bietet Beratungsstellen anderer Mandanten an, sobald ORISO-AgencyService#427 ausgeliefert ist. Ohne ORISO-UserService#2046 würde das Löschen von Mandant A noch das ganze Konto löschen, samt den Gesprächen, Gruppenchats und Zugehörigkeiten zu Beratungsstellen bei Mandant B. Deshalb gilt in jeder Umgebung:

1. ORISO-UserService#2031 und #2046 werden zusammen ausgeliefert. #2046 wird direkt nach #2031 gemergt, und keine UserService-Version mit #2031, aber ohne #2046 wird ausgeliefert.
2. ORISO-AgencyService#427 wird erst danach gemergt und ausgeliefert.
3. Ein Zurückrollen geht umgekehrt: zuerst ORISO-AgencyService#427. Solange UserService ohne #2046 läuft, wird ein Mandant nicht gelöscht, wenn auch nur eine dort registrierte ratsuchende Person etwas hat, das Punkt 6 schützt: ein Gespräch, einen Gruppenchat oder die Zugehörigkeit zu einer Beratungsstelle bei einem anderen Mandanten.
