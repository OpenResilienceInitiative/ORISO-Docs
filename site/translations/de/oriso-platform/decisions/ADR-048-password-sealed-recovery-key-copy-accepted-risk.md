# ADR-048: Mit dem Passwort versiegelte Kopie des Wiederherstellungsschlüssels auf dem Server (akzeptiertes Risiko)

- **Status:** Angenommen durch den Product Owner — 2026-12-10 (Frank, Optionen A und D in [ORISO-Frontend#2926](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2926#issuecomment-7580388570))
- **Datum:** 2026-12-10
- **Entscheidungsverantwortlich:** Frank Gerhardt (Product Owner)
- **Bezug:** Frontend-ADR-019 „silent key-backup setup“, Abschnitt „Password recovery extension (2026-09-10)“, Status *Vorgeschlagen* (`ORISO-Frontend/docs/architecture/adr-019-silent-key-backup-setup.md`). Dieser Eintrag liegt im Frontend-Repository. ADR-019 dieser Reihe ist das Scannen von Medien, eine andere Entscheidung. Ebenfalls Bezug: ADR-004 (Matrix-SDK und Megolm).
- **Issue:** [ORISO-Docs#322](https://github.com/OpenResilienceInitiative/ORISO-Docs/issues/322) (Sicherheitsbefund 5)

## In einfachen Worten

Um verschlüsselte Gespräche auf einem neuen Gerät wieder zu lesen, braucht eine Person ihren Wiederherstellungsschlüssel. Jeder Träger entscheidet, getrennt für Ratsuchende und für Berater:innen, wie neue Konten ihren Verlauf entsperren:

- **Anmeldepasswort:** ORISO bewahrt eine Kopie des Wiederherstellungsschlüssels auf dem Server auf, verschlossen mit dem Passwort der Person, sodass sie nichts zusätzlich aufbewahren muss.
- **Wiederherstellungsschlüssel:** Die Person bewahrt einen eigenen Schlüssel auf, und das Passwort allein öffnet nichts.

Die Passwort-Kopie ist sicher gegen eine gestohlene Datenbank, solange das Passwort stark ist; kurze, alte oder schwache Passwörter lassen sich offline erraten (akzeptiertes Risiko 2). Sie ist nicht sicher gegen jemanden, der die Serversoftware von ORISO kontrolliert und Passwörter bei der Anmeldung mitliest. Dieses Risiko akzeptieren wir. Ohne die Kopie würden Ratsuchende, die nur wenige Male kommen, bei jedem Gerätewechsel ihren Verlauf verlieren. Träger mit hohem Schutzbedarf wählen für neue Konten „Wiederherstellungsschlüssel“. Das ist eine bestehende Einstellung und braucht keine Entwicklung, ändert aber nichts an bereits bestehenden Konten.

## Kontext

- Die Richtlinie wird pro Träger und Rolle festgelegt (`tenantAdminControls.chatRecoverySettings`, aufgelöst in `ORISO-UserService/.../ChatRecoveryEnrollmentPolicyService.java`) und beim Anlegen eines Kontos für dieses festgeschrieben (`chat_recovery_mode`, nicht änderbar). Anonyme Konten verwenden immer den Wiederherstellungsschlüssel.
- Im Modus LOGIN_PASSWORD leitet der Browser einen Schlüssel aus dem Passwort ab: PBKDF2-SHA512 mit 500.000 Iterationen und einem zufälligen Salt (matrix-js-sdk `createRecoveryKeyFromPassphrase`). Damit verschlüsselt der Browser den Wiederherstellungsschlüssel im Matrix Secret Storage und speichert das Ergebnis als Matrix-Kontodaten der Person auf Synapse (`ORISO-Frontend/src/services/matrixPasswordRecoveryService.ts`). Der aus dem Passwort abgeleitete Schlüssel ist nie die Standardwurzel des Secret Storage.
- Die Anmeldung verwendet Keycloaks Direct Grant (ROPC; `getKeycloakAccessToken.ts`), daher sehen Browser und Keycloak das Passwort im Klartext.
- Frontend-ADR-019 hält fest, dass Raten offline nach einem Datenleck möglich bleibt, ist aber noch *Vorgeschlagen*. Einen Server, der Passwörter mitliest, behandelt es nicht. Dieser Eintrag akzeptiert beide Risiken.
- Der versionierte Realm setzt `passwordPolicy: length(16)`. Diese Richtlinie ist auf den Live-Systemen nicht nachgewiesen, und sie gilt nicht für Passwörter, die vor ihr gesetzt wurden (siehe ADR-047).

## Entscheidung

1. **Die mit dem Passwort versiegelte Kopie bleibt** für jeden Träger und jede Rolle, die LOGIN_PASSWORD wählen.
2. **Die unten genannten Restrisiken werden akzeptiert** und in der DSFA zitiert.
3. **Träger mit hohem Schutzbedarf wechseln für die betroffenen Rollen zu RECOVERY_KEY**, mindestens für Berater:innen. Das nutzt die bestehende Einstellung `chatRecoverySettings` und gilt für Konten, die nach der Änderung angelegt werden. Bestehende Konten behalten ihren Modus und ihre versiegelte Kopie. Das wird vorerst ebenfalls akzeptiert (siehe Folgeaufgaben).
4. **Vorerst keine Änderung an der Schlüsselableitung:** kein Argon2id, kein OPAQUE/SRP.

## Akzeptierte Risiken

**1. Ein Server, der Passwörter mitliest.** Ein Angreifer kontrolliert das Frontend, das ORISO ausliefert, oder Keycloak und zeichnet Passwörter bei der Anmeldung auf. Mit einem mitgelesenen Passwort und Lesezugriff auf die Synapse-Kontodaten kann er die versiegelte Kopie öffnen und den Verlauf dieses Kontos von jedem Gerät aus entschlüsseln.

- *Beispiel, in dem das Risiko eintritt:* Ein Angreifer mit Serverzugriff spielt ein verändertes Frontend-Bundle oder ein verändertes Keycloak ein, das eine Woche lang Passwörter protokolliert. Danach liest er die Kontodaten aus der Synapse-Datenbank und entschlüsselt die Verläufe aller LOGIN_PASSWORD-Konten, die sich in dieser Woche angemeldet haben. Das schließt Menschen ein, die sich nie wieder anmelden: Der Angreifer nutzt sein eigenes Gerät und braucht das des Opfers nicht.
- *Beispiel, in dem es nicht eintritt:* Ein Synapse-Backup oder ein Datenbank-Dump wird für sich allein gestohlen. Raten offline müsste PBKDF2 mit 500.000 Iterationen pro geratenem Passwort brechen. Für ein starkes Passwort mit 16 oder mehr Zeichen ist das nicht praktikabel; für ein kürzeres, vor der Richtlinie gesetztes oder schwaches Passwort schon (akzeptiertes Risiko 2).

Wie sich die beiden Modi genau unterscheiden: Ein verändertes Frontend, das auf dem eigenen Gerät einer Person läuft, kann in **beiden** Modi die auf diesem Gerät gespeicherten Schlüssel lesen und damit den Verlauf, der auf diesem Gerät liegt. Was LOGIN_PASSWORD hinzufügt, ist der Zugriff von überall. Das Passwort allein öffnet die vollständige Schlüsselsicherung, sodass der Angreifer das Gerät der Person nicht braucht und die Person sich nach dem Angriff nicht erneut anmelden muss. RECOVERY_KEY beseitigt diesen Zusatz. Es schützt nicht allgemein vor einem veränderten Frontend.

**2. Raten schwacher Passwörter offline.** Bei Konten, deren Passwort kürzer ist, als die Live-Richtlinie verlangt, oder älter als diese, kann ein gestohlener Synapse-Dump durch Raten offline angegriffen werden.

**3. Bestehende Konten, nachdem ein Träger gewechselt hat.** Ein Träger, der zu RECOVERY_KEY wechselt, schützt nur Konten, die danach angelegt werden. Seine bestehenden LOGIN_PASSWORD-Konten bleiben Risiko 1 ausgesetzt, bis es eine Migration gibt.

## Erwogene Optionen

| Option | Aufwand | Warum nicht (jetzt) |
|---|---|---|
| **A. Beibehalten, als akzeptiertes Risiko festhalten** | ½ Tag | **Gewählt** |
| B. Argon2id statt PBKDF2 | etwa 1 Woche (WASM-Bibliothek, Migration bestehender Kopien) | Hilft nur gegen Raten offline (Risiko 2) |
| C. OPAQUE/SRP, sodass der Server das Passwort nie sieht | mehrere Wochen, Umbau der Keycloak-Anmeldung | Ein verändertes Frontend könnte das Passwort trotzdem abgreifen, bevor es geschützt ist |
| **D. RECOVERY_KEY für Träger mit hohem Schutzbedarf** | keiner für neue Konten (bestehende Einstellung) | **Gewählt, pro Träger** |
| E. LOGIN_PASSWORD für alle abschaffen | keiner im Code; die Kosten tragen die Nutzenden | Ratsuchende, die den Schlüssel verlieren, verlieren ihren Verlauf |

## Folgen

- Die DSFA muss festhalten, dass die Anwendung das Passwort bei der Anmeldung im Klartext sieht (ROPC). Kapitel 6.5 sagt derzeit, dass sie das nie tut, und muss korrigiert werden.
- Zum Onboarding eines Trägers mit hohem Schutzbedarf gehört die Frage, welchen Wiederherstellungsmodus jede Rolle verwendet, bevor Konten angelegt werden.
- Diese Entscheidung wird überprüft, wenn die Passwortrichtlinie gelockert wird oder die Anmeldung vom Direct Grant weggeht.

## Folgeaufgaben

- [ ] Frontend-ADR-019 unter der nächsten freien Nummer in diese Reihe übernehmen oder dort spiegeln, sodass beide Entscheidungen zum Wiederherstellungsschlüssel zusammen liegen.
- [ ] Entscheiden, ob ein Träger, der zu RECOVERY_KEY wechselt, eine Migration braucht, die die versiegelten Kopien seiner bestehenden Konten entfernt. Bis dahin gilt Risiko 3.
- [ ] Die Passwortrichtlinie des Live-Realms prüfen (Betrieb; siehe ADR-047).
