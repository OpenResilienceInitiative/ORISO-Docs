# ADR-050: Nachrichten werden nur zwischen internen Gruppenchats weitergeleitet

- **Status:** Angenommen durch den Product Owner — 2026-12-11, Supervisionsregel ergänzt am 2026-12-12 (Frank, Antworten in [ORISO-Frontend#2926](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2926)). Hier festgehalten am 2026-12-22.
- **Datum:** 2026-12-11
- **Entscheidungsverantwortlich:** Frank Gerhardt (Product Owner)
- **Bezug:** [ADR-002](ADR-002-silent-room-membership-and-access-control-curtain.md) (wer ein Gespräch liest), [ADR-006](ADR-006-conversation-type-as-persisted-modality.md) (Gesprächstyp), [ADR-008](ADR-008-supervision-role-and-side-channel-confidentiality.md) (Supervisionsräume), [ADR-019](ADR-019-media-scanning-via-matrix-content-scanner-fail-closed.md) (verschlüsselte Medien)
- **Issues:** [ORISO-Frontend#3001](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/3001) (Funktion), [ORISO-Frontend#3071](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/3071) (Weiterleiten fehlte in echten internen Chats)

## In einfachen Worten

Beratende können eine Nachricht aus einem internen Chat in einen anderen weitergeben, zum Beispiel aus dem Teamchat in einen Kollegenchat. Die Kopie trägt den Hinweis „Weitergeleitet“ mit ursprünglichem Absender und Uhrzeit.

Eine Nachricht aus einem Gespräch mit einer ratsuchenden Person verlässt ihren Fall nie. Diese Chats bieten kein Weiterleiten an.

- *Mit Weiterleiten:* Eine beratende Person liest im Teamchat einen Hinweis zum Dienstplan, wählt „Nachricht weiterleiten“ und dann den Kollegenchat. Der Hinweis kommt dort mit Name und Uhrzeit an.
- *Ohne Weiterleiten:* Die beratende Person tippt den Hinweis neu ab. Absender und Uhrzeit gehen verloren, und Fehler schleichen sich ein.

## Kontext

Das Nachrichtenmenü bot „Nachricht weiterleiten“ lange an, ohne dass etwas dahinterlag. Beratende erwarten ein Verhalten wie bei WhatsApp. In der Beratung ist Weiterleiten aber nicht neutral: Was eine ratsuchende Person schreibt, gehört zu ihrem Fall. Eine Kopie in einem anderen Gespräch zeigt es Personen außerhalb des Falls und lässt sich nicht zurückholen.

## Entscheidung

1. **Eine Nachricht aus einem Gespräch mit einer ratsuchenden Person verlässt ihren Fall nie.** Einzelberatung, Live-Chat, Selbsthilfe- und Veranstaltungsgruppen sowie die Team- und Supervisionsräume eines Falls bieten kein Weiterleiten an: keinen Menüeintrag und keine Auswahl.
2. **Weitergeleitet wird nur von einem internen Gruppenchat in einen anderen** (Gesprächstyp `INTERNAL_GROUP`, ADR-006: Kollegenchats und Teamräume), und nur durch Beratende. Das Ziel muss aktiv sein, und die beratende Person muss ihm bereits beigetreten sein.
3. **Ein Supervisionsraum ist nie ein Ziel.** Er gehört immer zu genau einem Fall.
4. **Im Zweifel ist es ein Fall.** Ein Gespräch, das nicht eindeutig ein interner Gruppenchat ist, bietet kein Weiterleiten an. Das gilt bei unbekanntem oder fehlendem Typ, bei alten Teamsitzungen und bei Einträgen, die eine ratsuchende Person nennen.
5. **Die technische Sitzung eines internen Chats ist kein Fall.** Siehe „Woran ein interner Chat erkannt wird“.
6. **Mehrere Nachrichten auf einmal.** Bis zu 30 Nachrichten lassen sich ankreuzen und an einen oder mehrere interne Chats senden. Die Kopie zeigt „Weitergeleitet“ mit ursprünglichem Absender und Uhrzeit. Wird eine weitergeleitete Nachricht erneut weitergeleitet, bleibt der erste Ursprung erhalten.
7. **Die Verschlüsselung bleibt.** Die Kopie ist eine neue Nachricht, Ende-zu-Ende-verschlüsselt für den Zielraum. Ein Anhang wird nicht erneut hochgeladen; sein Schlüssel reist verschlüsselt mit der Kopie.
8. **Weiterleiten erweitert nie den Kreis derer, die etwas sehen.** Nicht weitergeleitet werden Nachrichten mit einer Schwärzung durch die Moderation, Nachrichten, die nur für einzelne Personen sichtbar sind, Supervisionsrückmeldungen, Plattformhinweise, Anrufe sowie gelöschte oder nicht lesbare Nachrichten.
9. **Kein Zustimmungsschritt und kein Serverprotokoll in dieser Version.** Regel 1 hält Nachrichten von Ratsuchenden aus dem Weiterleiten heraus, und interne Nachrichten sind eigenes Arbeitsmaterial der Beratenden.

## Woran ein interner Chat erkannt wird

Der UserService legt hinter jedem Gruppenchat eine technische Sitzung an (`CreateChatFacade`). Sie gehört dem Konto `group-chat-system-<tenant>`. Die Liste der beratenden Person kann den Chat zusammen mit dieser Sitzung, diesem Konto als `user` und einer leeren Supervisionsmarkierung liefern. Nichts davon weist auf eine ratsuchende Person hin.

Die erste Fassung der Regel wertete jede Sitzung und jeden Benutzernamen als Zeichen für einen Fall. Deshalb fehlte das Weiterleiten in jedem internen Chat, der so geliefert wurde (ORISO-Frontend#3071). Jetzt gilt:

| Was der Eintrag enthält | Behandelt als |
|---|---|
| Chattyp `INTERNAL_GROUP`, keine Sitzung, kein Benutzer | Interner Chat |
| Chattyp `INTERNAL_GROUP` und eine Sitzung, die ebenfalls `INTERNAL_GROUP` ist, denselben Raum hat, `group-chat-system…` gehört und keine aktive Supervision hat | Interner Chat |
| Dasselbe, aber die Sitzung hat einen anderen Typ, einen anderen Raum, einen anderen Besitzer oder eine aktive Supervision | Fall, nie ein Ziel |
| Jeder andere oder ein fehlender Chattyp | Fall |

Selbsthilfegruppen haben denselben technischen Besitzer. Der Besitzer allein reicht deshalb nie; entscheidend ist der gespeicherte Gesprächstyp.

## Folgen

- Das Frontend setzt die Regel im Menü, in der Auswahl und in der Zielliste durch. Der Sendeweg prüft Schwärzung, Sichtbarkeit und Hinweise noch einmal.
- Es gibt keinen Serverweg für das Weiterleiten. Eine weitergeleitete Nachricht ist eine gewöhnliche verschlüsselte Matrix-Nachricht, der Server kann sie nicht von einer getippten unterscheiden. Eine Sperre auf dem Server bräuchte eine eigene Entscheidung.
- Ändert sich, wie der UserService interne Chats liefert oder wie das technische Konto heißt, muss das gegen diese Regel geprüft werden. Passt beides nicht mehr zusammen, verschwindet das Weiterleiten; es öffnet sich nicht.

## Wie wir es prüfen

- `forwardRules.test.ts`: Jedes Gespräch mit einer ratsuchenden Person lehnt ab, und interne Chats in der Form, in der der UserService sie liefert, gelten als Quelle und Ziel.
- `internalChatForwarding.integration.test.tsx`: Das Nachrichtenmenü bekommt das Weiterleiten in einem solchen Chat und bekommt es nicht in einem Gespräch mit einer ratsuchenden Person.
- `forwardMessages.test.ts`: Geschwärzte, eingeschränkte und nicht lesbare Nachrichten werden nie gesendet.
- Auf Dev: „Nachricht weiterleiten“ erscheint in einem internen Chat, und die Kopie kommt im anderen internen Chat mit „Weitergeleitet“, Name und Uhrzeit an. In einem Einzelchat mit einer ratsuchenden Person fehlt der Eintrag.
