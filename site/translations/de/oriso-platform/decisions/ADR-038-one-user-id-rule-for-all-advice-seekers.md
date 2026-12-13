# ADR-038: Eine User-ID-Regel für alle Ratsuchenden

- **Status:** Zur Prüfung durch Produkt und Engineering vorgeschlagen, 21. November 2026.
- **Entscheidungsverantwortlich:** Frank Gerhardt (Product Owner).
- **Erweitert durch:** [ADR-041](ADR-041-generated-display-name-and-user-id-for-every-advice-seeker.md) (Anzeigename und User-ID aus einem Wurf; der Server würfelt nie einen Namen).
- **Erweitert:** [ADR-029 §3](ADR-029-direct-links-knock-first-admission-and-temporary-accounts.md#3-temporary-accounts-always-have-a-username-and-a-password) (temporäre Konten haben immer einen eindeutigen Benutzernamen und ein Passwort).
- **Issues:** Epic [ORISO-Frontend#2346](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2346), [ORISO-UserService#1696](https://github.com/OpenResilienceInitiative/ORISO-UserService/issues/1696), [ORISO-UserService#1697](https://github.com/OpenResilienceInitiative/ORISO-UserService/issues/1697), [ORISO-Frontend#2347](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2347), [ORISO-UserService#1745](https://github.com/OpenResilienceInitiative/ORISO-UserService/issues/1745), [ORISO-UserService#1183](https://github.com/OpenResilienceInitiative/ORISO-UserService/issues/1183).

## Kontext

Eine ratsuchende Person kann ORISO auf mehreren Wegen erreichen: durch Registrierung für die Mailberatung, über einen Einladungslink oder als Gast in einem Live-Chat. ADR-029 §3 sagt bereits, dass jedes temporäre Konto einen eindeutigen Benutzernamen und ein Passwort hat. Er legt nicht fest, wie der Benutzername aussieht oder wie ORISO einen Gast von einer registrierten ratsuchenden Person unterscheidet.

In der Praxis sind auf der Plattform zwei Regeln gewachsen. Registrierte Ratsuchende wählen oder würfeln eine User-ID. Live-Chat-Gäste erhielten lange einen generierten Login `anon_N` oder `Anonymous-…`, und viele Stellen in UserService und im Frontend erkennen einen Gast an diesem **Namenspräfix**. Jeder Versuch, Gästen einen freundlichen gewürfelten Namen zu geben, hat an einer dieser Stellen Fehler verursacht und wurde rückgängig gemacht (UserService#42, #440, #444, #460). Seit UserService#1701/#1702 und Frontend#2350 erhalten neue Gäste einen gewürfelten Tiernamen, aber die Präfixprüfungen bleiben bestehen, sodass ein Gast mit gewürfeltem Namen nicht immer als Gast behandelt wird.

## Entscheidung

1. **Eine User-ID-Regel.** Jede ratsuchende Person, Gäste eingeschlossen, erhält eine User-ID aus demselben Katalog für Gastidentitäten (die Würfel-Engine des Frontends, gespiegelt durch UserService#1696). Die User-ID ist der Login. ORISO erzeugt keine neuen Namen `anon_N` oder `Anonymous-…`.
2. **Ein Gast ist eine Tatsache, kein Name.** Ob jemand ein anonymer Gast ist, entscheidet der gespeicherte Registrierungstyp (`ANONYMOUS`) oder das anonyme Gespräch, nie die Form des Benutzernamens. Kein Produktionscode darf das mit `startsWith`, `LIKE` oder einem regulären Ausdruck auf dem Namen entscheiden.
3. **Ein Erstellungspfad.** Gäste werden über denselben Registrierungseinstieg erstellt wie bei der Registrierung für die Mailberatung, mit dem Registrierungstyp `ANONYMOUS` als Unterschied (UserService#1745). Der ausdrückliche Gast-Join (UserService#1183) verwendet ebenfalls diesen Einstieg.
4. **Bestehende Konten funktionieren weiter.** Konten, die bereits einen Namen `anon_N` oder `Anonymous-…` tragen, werden nicht umbenannt. Sie werden wie jeder andere Gast an ihrem Registrierungstyp erkannt. Code, der einen solchen Namen weiterhin lesen muss (zum Beispiel um eine alte Beschriftung anzuzeigen), wird mit seiner Begründung in einer ausdrücklichen Freigabeliste geführt.
5. **Ein CI-Wächter sorgt dafür, dass es so bleibt.** UserService und das Frontend führen jeweils eine Prüfung aus, die fehlschlägt, wenn Nicht-Test-Code außerhalb der Freigabeliste eine neue präfixbasierte Gasterkennung hinzufügt.

## Folgen

- Ein Gast mit gewürfeltem Namen wird genauso in die Warteschlange gestellt, eingelassen, deaktiviert und gelöscht wie ein früherer Gast `anon_N`.
- Eine spätere Änderung des Benennungsschemas betrifft einen Katalog, nicht ein Dutzend Stringprüfungen.
- Der tote Endpunkt `/conversations/askers/anonymous/new` und die nicht eingebundene Seite `AnonymousChat` werden entfernt; sie dienten nur der alten Benennung.
- Eine Datenmigration ist nicht nötig: Bestehende Gäste behalten ihre Namen; nur die Art, wie sie erkannt werden, ändert sich.

## Wie wir es prüfen

- Regressionstests: Ein Gast mit gewürfeltem Namen und ein Gast mit altem Namen `anon_N` verhalten sich in Warteschlange, Deaktivierung und Löschung gleich; ein registrierter Benutzer, dessen Name zufällig mit „anon“ beginnt, ist kein Gast.
- Der Präfix-Wächter läuft bei jedem Pull Request in UserService und im Frontend.
- Auf Dev: Das Profil eines neuen Live-Chat-Gastes zeigt den gewürfelten Namen als User-ID, und die beratende Person sieht den Gast in der anonymen Warteschlange.
