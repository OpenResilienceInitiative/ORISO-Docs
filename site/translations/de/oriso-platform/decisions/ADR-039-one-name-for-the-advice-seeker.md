# ADR-039: Ein Name für die ratsuchende Person

- **Status:** Vom Product Owner am 1. Dezember 2026 angenommen. Entscheidung 1 ist dort, wo sie sagt, dass es neben der User-ID keinen eigenen Namen gibt, durch [ADR-041](ADR-041-generated-display-name-and-user-id-for-every-advice-seeker.md) (angenommen am 2. Dezember 2026) ersetzt; ADR-041 behält die Entscheidungen 3–6 bei.
- **Entscheidungsverantwortlich:** Frank Gerhardt (Product Owner). Seine Worte vom 1. Dezember 2026: Benutzername und Tiername sollen zu ein und demselben zusammengeführt werden; der Generator erzeugt Benutzernamen, keine Tiernamen.
- **Erweitert:** [ADR-038](ADR-038-one-user-id-rule-for-all-advice-seekers.md) (eine User-ID-Regel; dieses ADR ergänzt, dass die User-ID auch der einzige Name ist und das Tier trägt).
- **Ersetzt:** die Regel „call design S1“ im Frontend-Code (`callIdentity.ts`), die eine ratsuchende Person im Anruf nach ihrem Tier benannte; [ORISO-Frontend#1025](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/1025), soweit es verlangt, dass das Würfeln des Bildes das Tier des Benutzernamens nie berührt.
- **Verwandt:** [ORISO-Frontend#1126](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/1126) (Registrierungs-Avatar wird nie gespeichert), [ORISO-Frontend#1216](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/1216), [ORISO-Frontend#2346](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2346), ADR-002 §2, ADR-037.

## Kontext

Eine ratsuchende Person registriert sich mit einer generierten User-ID wie `wolf_sandy_6095`. Der Generator setzt sie aus einem Tier und einem Vornamen zusammen und zeigt dieses Tier auf der Registrierungsseite als Avatar. Danach liefen beide auseinander:

- Die Registrierungsseite hatte einen eigenen Knopf „Avatar“, der ein **anderes** Tier würfelte und die User-ID behielt.
- Das Tier aus der Registrierung wurde nie gespeichert. Jede spätere Stelle (Chat, Sitzungsliste, Profil, Infos zur ratsuchenden Person, Suche, Anruf) zeichnete ein Tier, das aus einem **Hash der Benutzer-ID** abgeleitet war und mit der User-ID nichts zu tun hatte.
- Der Anruf benannte eine ratsuchende Person nach diesem Hash-Tier (zum Beispiel „Yak“), während der Chat dieselbe Person `wolf_sandy_6095` nannte. Eine beratende Person konnte nicht erkennen, dass es dieselbe Person war (Endabnahme auf Dev, 1. Dezember 2026, Befund V-W1).

Diese Entscheidung war schon mehrmals getroffen worden (Frontend#261, PR #553, #1216, #1311, #2346). Jeder Versuch behob eine Stelle oder Code, der nicht mehr eingebunden ist, und keiner schrieb die Regel auf. Deshalb machte die nächste Änderung (der „Rollen- oder Tiername“ im Anruf) sie wieder rückgängig.

## Entscheidung

1. **Ein Name.** Eine ratsuchende Person hat genau einen Namen: die User-ID (Benutzername). Sie wird auf jeder Oberfläche so angezeigt, wie sie geschrieben ist, Ziffern eingeschlossen. Es gibt keinen eigenen „Tiernamen“, keinen Spitznamen und kein Pseudonym-Etikett.
2. **Der Generator erzeugt Benutzernamen.** Der Vorschlag lautet `animal_name_1234`. Er erzeugt nichts anderes, was als Name angezeigt werden könnte.
3. **Das Tier wird aus dem Namen gelesen.** Das Avatar-Tier ist das Tier, mit dem der Benutzername beginnt (`wolf_…` → Wolf). Eine Funktion im Frontend (`src/utils/askerName.ts`) liest es, und jede Oberfläche für Ratsuchende fragt sie. Das aus der ID abgeleitete Tier bleibt nur für Altnamen, die kein Tier nennen.
4. **Vorschlagsknöpfe halten das Paar zusammen.** „User-ID“ würfelt einen neuen Namen zusammen mit dem Tier, das er nennt. „Avatar“ ändert nur die Farben. Eine eingetippte User-ID, die ein Tier nennt, zeigt dieses Tier.
5. **Die Anonymität bleibt unverändert.** Der Benutzername ist bereits ein Pseudonym. Kein echter Name, keine E-Mail-Adresse und keine Matrix-ID wird je an seiner Stelle angezeigt; diese Werte werden wie bisher gefiltert.
6. **Eine Auswahl im Profil ist ein Bild, kein Name.** Wer im Profil ein anderes Tier auswählt (#1240), behält dieses Bild. Der Name bleibt der Benutzername.

## Oberflächen, für die das gilt

| Oberfläche | Name | Tier |
| --- | --- | --- |
| Registrierung „Anmeldedaten erfassen“ und Anrufeinstieg (User-ID / Avatar / alle drei) | die vorgeschlagene User-ID | das Tier dieser User-ID |
| Sitzungsliste, Chat-Kopf, Nachrichtenblasen, Suchbereich, Infos zur ratsuchenden Person | Benutzername (oder der öffentliche Anzeigename, wo der Chat ihn bereits bevorzugt) | Auswahl im Profil, sonst das Tier des Benutzernamens |
| Videokachel im Anruf und der Element-Call-Name (`org.oriso.call.identity`) | derselbe Benutzername | dasselbe Tier |
| Standard der Avatar-Auswahl im Profil | — | das Tier des Benutzernamens |
| Admin, E-Mails, Statistik | der Benutzername, nie ein eigenes Tier-Etikett | — |

## Folgen

- Eine beratende Person sieht für eine Person im Chat und im Anruf denselben Namen und dasselbe Tier.
- Altkonten, deren Benutzername kein Tier nennt, behalten ihr aus der ID abgeleitetes Tier; es wird nichts migriert.
- Offener Folgepunkt: Die Kreisfarben werden nach der Registrierung weiterhin aus der Benutzer-ID abgeleitet. Die auf der Registrierungsseite gewürfelten Farben sind also nicht die, die andere später sehen (Frontend#1126 behandelt das Speichern der Auswahl).

## Wie wir es prüfen

- Unit-Tests im Frontend legen fest: Jeder vorgeschlagene Benutzername ergibt sein eigenes Tier; die Anruf-Identität von `wolf_sandy_6095` heißt `wolf_sandy_6095` und zeigt den Wolf; „Avatar“ ändert nie das Tier; eine eingetippte User-ID zeichnet ihr Tier.
- Auf Dev: Registrierungsvorschlag, Chat-Kopf und eine Anrufkachel zeigen denselben Namen und dasselbe Tier.
