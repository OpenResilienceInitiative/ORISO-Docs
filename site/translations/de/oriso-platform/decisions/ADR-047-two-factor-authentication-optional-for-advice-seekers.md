# ADR-047: Die Zwei-Faktor-Anmeldung bleibt für Ratsuchende freiwillig (akzeptiertes Risiko)

- **Status:** Angenommen durch den Product Owner — 2026-12-10 (Frank, Option B in [ORISO-Frontend#2926](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2926#issuecomment-7580388570); Zeitpunkt-Option C am selben Tag, [Kommentar](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2926#issuecomment-7583230249))
- **Datum:** 2026-12-10
- **Entscheidungsverantwortlich:** Frank Gerhardt (Product Owner)
- **Bezug:** ADR-013 (2FA über das mitgelieferte OTP-Config-SPI), ADR-018 (Erstantwort; ihre Entscheidung 9 hält E-Mail, 2FA und das Speichern von Zugangsdaten freiwillig), ADR-035 (verpflichtende 2FA für den Statistik-Leser)
- **Issue:** [ORISO-Docs#322](https://github.com/OpenResilienceInitiative/ORISO-Docs/issues/322) (Sicherheitsbefund 3)

## In einfachen Worten

Ratsuchende können bei der Anmeldung einen zweiten Faktor einrichten, müssen es aber nicht, und das bleibt bewusst so. Viele Ratsuchende kommen nur wenige Male, oft anonym und ohne E-Mail-Adresse. Ein verpflichtender zweiter Schritt an der Tür würde einige von ihnen abweisen. Der Preis: Wer das Passwort einer ratsuchenden Person kennt, kann ihr Gespräch lesen. Um dieses Risiko ohne zusätzliche Hürde zu senken, empfiehlt ORISO die 2FA in der App, und zwar ab dem Besuch nach der ersten Anfrage der Person.

## Kontext

- Keycloaks Direct-Grant-Ablauf `direct-grant-2fa` fragt nur dann nach einem zweiten Faktor, wenn für das Konto einer eingerichtet ist. Seine Teilabläufe für TOTP und E-Mail hängen an der Bedingung `conditional-user-configured` (`ORISO-Keycloak/realm.json`, Ablauf `direct-grant-2fa`).
- Wer heute 2FA haben muss (UserService auf `dev`):
  - Berater:innen, die seit dem 2026-09-19 über eine Einladung oder einen Import angelegt wurden, müssen einen zweiten Faktor einrichten, bevor sie das Konto nutzen können. Ein Admin kann darauf verzichten und muss dafür einen Grund festhalten.
  - Berater:innen, die vor diesem Datum angelegt wurden, haben `two_factor_required = 0` (Migration `20260919_consultant_two_factor_required`). Sie werden nicht gezwungen.
  - Mandanten-, Beratungsstellen- und Statistikadministratoren werden als „verpflichtend“ gemeldet (`ManagedAccountStatusService`). Für den Statistik-Leser wird es auf dem Server durchgesetzt (ADR-035).
  - Plattformadministratoren erhalten nur einen Hinweis, den sie aufschieben können (DSFA Kapitel 6.5).
  - Ratsuchende haben überhaupt kein solches Flag.
- Helm erlaubt Ratsuchenden auf Dev und Prod, 2FA einzurichten (`otpAllowedForUsers: "true"`). Ohne Helm ist der Standardwert im UserService `false`.
- Verfahren: eine TOTP-App (6 Ziffern, 30 s) und ein E-Mail-Code (6 Ziffern, 15 Minuten, höchstens drei Fehlversuche).
- Die DSFA nennt die Regel („Für Ratsuchende ist die Einrichtung optional“, Kapitel 6.5), aber keinen Grund. ADR-018 Entscheidung 9 hält 2FA für Ratsuchende bereits freiwillig, enthält aber keine Risikoanalyse; dieser ADR ergänzt sie.
- Es gibt keinen Schalter pro Träger oder pro Thema, um 2FA verpflichtend zu machen.
- Der versionierte Realm setzt `passwordPolicy: length(16)`. Die DSFA vermerkt, dass die Realm-Datei nur beim ersten Start importiert wird; diese Richtlinie ist auf den Live-Systemen also nicht nachgewiesen. Eine Richtlinie gilt außerdem nicht für Passwörter, die vor ihr gesetzt wurden.

## Entscheidung

1. **2FA bleibt für Ratsuchende freiwillig.** Diese Entscheidung ändert nichts an den oben genannten Regeln für Konten von Mitarbeitenden.
2. **ORISO empfiehlt sie, ab dem nächsten Besuch.** Eine ratsuchende Person, die mindestens eine Anfrage hat (laut der Gesprächsliste des Servers) und keinen zweiten Faktor, sieht eine schließbare Empfehlung, aufgebaut auf dem bestehenden `TwoFactorNag`:
   - einmal pro Browsersitzung, ab der nächsten Anmeldung;
   - nie in der Sitzung, in der die Anfrage gesendet wurde; diese bleibt frei von der Einladung zur 2FA (Product Owner, 14. Okt. 2026);
   - „Später“ gilt pro Konto für den Rest der Browsersitzung;
   - „Jetzt schützen“ führt zur Einrichtung der 2FA und danach zum Schritt mit dem Wiederherstellungsschlüssel.

   Sie blockiert die Person nie. Sie erscheint nicht bei anonymen oder temporären Konten und nicht dort, wo die Einrichtung von 2FA für Ratsuchende nicht erlaubt ist.
3. **Das ist ein akzeptiertes Risiko**, hier festgehalten und in der DSFA zu zitieren.

## Akzeptiertes Risiko

Wer das Passwort einer ratsuchenden Person kennt, kann sich als diese Person anmelden und das Gespräch lesen.

- *Beispiel, in dem das Risiko eintritt:* Jemand im selben Haushalt, zum Beispiel ein gewalttätiger Partner, kennt das Passwort oder findet es im Browser gespeichert, meldet sich an und liest die Beratung. Mit 2FA bräuchte er zusätzlich das Telefon oder das Postfach der Person.
- *Beispiel, in dem es nicht eintritt:* Ein Passwort aus dem Datenleck eines anderen Dienstes wird bei ORISO ausprobiert. Wo das Minimum von 16 Zeichen gilt, erfüllen die meisten wiederverwendeten Passwörter es nicht, und Raten über das Netz ist langsam.

Ebenfalls akzeptiert: Bis die Passwortrichtlinie auf den Live-Systemen geprüft ist, kann es ältere oder kürzere Passwörter geben, und sie machen beide Beispiele oben wahrscheinlicher.

## Erwogene Optionen

| Option | Aufwand | Warum nicht (jetzt) |
|---|---|---|
| A. Freiwillig lassen, nur dokumentieren | ½ Tag | Die Menschen würden nicht erfahren, dass es die Möglichkeit gibt |
| **B. A plus eine Empfehlung in der App** | 1–2 Tage | **Gewählt**. Zeitpunkt: bei einem späteren Besuch (Option C der Zeitpunktfrage), nicht direkt nach der Anfrage und nicht als eingebetteter Block in der Erstantwort |
| C. Verpflichtend pro Träger oder Thema | 1–2 Wochen (Mandanteneinstellung, Admin, UserService, Frontend) | Kann genau die Menschen abschrecken, für die der Dienst da ist. Neu prüfen, wenn ein Träger danach fragt, zum Beispiel im Gewaltschutz |
| D. Verpflichtend für alle | — | Jede ratsuchende Person, auch anonyme, bräuchte vor dem ersten Gespräch eine Authenticator-App oder ein Postfach. Damit endet der niedrigschwellige Zugang |

## Folgen

- DSFA Kapitel 6.5 sollte diesen ADR beim Satz zur freiwilligen 2FA zitieren.
- Fragt ein Träger mit hohem Schutzbedarf nach verpflichtender 2FA, wird Option C eine neue Entscheidung, die diesen ADR ändert.
- Diese Entscheidung wird überprüft, wenn sich die Passwortrichtlinie ändert.

## Folgeaufgaben

- [ ] Empfehlung ab dem nächsten Besuch (Entscheidung 2): [ORISO-Frontend#2942](https://github.com/OpenResilienceInitiative/ORISO-Frontend/pull/2942).
- [ ] Die Passwortrichtlinie des Live-Realms auf Dev, Pre-Dev und Prod prüfen (Betrieb).
- [ ] Nicht Teil dieser Entscheidung, aber beim Schreiben gefunden: Berater:innen, die vor dem 2026-09-19 angelegt wurden, und Plattformadministratoren können sich weiterhin ohne zweiten Faktor anmelden. Das braucht eine eigene Entscheidung.
