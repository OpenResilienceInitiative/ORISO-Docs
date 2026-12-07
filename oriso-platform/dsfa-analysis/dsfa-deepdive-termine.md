# Tiefenbohrung Termine und Kalender

Stand: 2026-12-04 · Quelle: ORISO-UserService und ORISO-Frontend, `origin/dev` (UserService `ecc14c113`, Frontend `cbe2286a1`); Terminfunktion auf `main` ausgeliefert · Entscheidung: [ADR-042](../decisions/ADR-042-appointment-data-retention-and-field-encryption.md)

Anlass war die Frage der Datenschutzbeauftragten, ob Termine Ende-zu-Ende-verschlüsselt sind. Sie sind es nicht. Diese Unterlage leitet den DSFA-Abschnitt 6.2.6 her. Der Abschnitt ersetzt die frühere Aussage, die Terminverwaltung sei nicht ausgeliefert.

## 1. Datenkategorien

| Tabelle (UserService) | Inhalt | Bezug zur ratsuchenden Person |
| --- | --- | --- |
| `session_appointment` | Beratungsgespräch, Beginn, Ende, Status (geplant, angefragt, abgesagt, abgelehnt), Art (vor Ort, Video, Telefon, Chat), Kennzeichen für automatisch abgelehnte Anfragen | über das Gespräch bestimmbar |
| `calendar_move_proposal` | alte und vorgeschlagene Zeit, vorschlagende und entscheidende Person | über den Termin |
| `calendar_colleague_appointment`, `calendar_attendee` | Termin zwischen Beratenden, Zeit, Art, Antworten | nur Mitarbeitende |
| `calendar_blocker` | Abwesenheit oder importierte Belegt-Zeit, optional mit Freitext-Notiz | nur Mitarbeitende; Freitext kann Beliebiges enthalten |
| `agency_invite_link.appointment_id` | Direkteinladung mit Termin | über den Termin |
| `chat`, `group_appointment_occurrence_state`, `group_appointment_mail_outbox` | Gruppentermine, verschobene Einzeltermine, Mail-Warteschlange | Gruppe, nicht Einzelfall |
| `event_notification` | In-App-Hinweis, z. B. Absage wegen Abwesenheit, mit Zeiten in den Parametern | ja; die Zeiten werden in gesonderter Arbeit entfernt |

Keine dieser Tabellen enthält Gesprächsinhalte. Die Werte liegen im Klartext in MariaDB. Sicherungen sind logische, mit age verschlüsselte Dumps je Schema (siehe „Configure backups“). Sie werden künftig 30 Tage aufbewahrt (beschlossen am 7. Dezember 2026).

## 2. Wozu der Server die Zeiten braucht

Zwölf der fünfzehn Abfragen auf `session_appointment` filtern, sortieren oder sperren nach Zeit. Die Zeiten werden gebraucht für:

- den Kalender (höchstens 62 Tage je Abruf), die Teamansicht und die Berechnung freier Zeiten;
- die Selbstbuchung mit Schutz vor Doppelbuchung (gesperrte Bereichsabfrage);
- die Regel „ein offener Termin je Gespräch“;
- das minütliche automatische Ablehnen unbeantworteter Anfragen;
- die stündliche Absage bei Abwesenheit;
- Verschiebe-Vorschläge und die Gültigkeit von Direkteinladungen;
- das Kalender-Abonnement (30 Tage zurück, 180 Tage voraus, nur „ORISO-Termin“);
- die Statistik der Beratenden (stattgefundene und abgesagte Termine je Art und Zeitraum).

Deshalb ist eine Ende-zu-Ende-Verschlüsselung der Termindaten ohne Verlust dieser Funktionen nicht möglich.

## 3. Wer was sieht

| Oberfläche | Rolle | Vergangenheit sichtbar |
| --- | --- | --- |
| Kalender (Tag, Woche, Monat, Liste, Suche) | Beratende; Ratsuchende mit zugewiesener Beratung | ja, unbegrenzt zurückblätterbar |
| Teamansicht | Beratende im vom Träger erlaubten Kreis | ja; nur „belegt“ und Art, Benutzername nur nach Trägereinstellung |
| Terminbereich im Gespräch, Zeitleiste, Übersicht, Selbstbuchung | beide | nein, nur kommende Termine |
| Terminhinweise im Chat mit .ics, Google, Outlook | beide | ja; Ende-zu-Ende-verschlüsselte Chat-Nachricht, Export entsteht im Browser |
| Statistik mit CSV | Beratende | Zahlen bis etwa 24 Monate zurück |
| Kalender-Abonnement | externes Kalenderprogramm der Beratenden | 30 Tage zurück |

Im Browser bleiben lokale Erinnerungen (`localStorage`, `oriso.appointmentReminder.*`) nach dem Termin liegen. Weitere dauerhafte Speicher für Termine gibt es im Frontend nicht.

## 4. Löschung heute

- Ein Termin wird mit seinem Beratungsgespräch gelöscht (Fremdschlüssel mit Kaskade).
- Wird eine beratende Person gelöscht, werden ihre Kalenderdaten gelöscht: Kolleg:innen-Termine, Blocker, Vorschläge, Sprechstunden, Abonnement. Ihre 1:1-Termine bleiben am Gespräch.
- Eine zeitliche Löschfrist für vergangene Termine gibt es nicht.

## 5. Beschlossene Maßnahmen (ADR-042, nicht umgesetzt)

1. **Löschfristen:** stattgefundene Termine 90 Tage nach Ende, abgesagte und abgelehnte Termine 30 Tage nach Ende. Weitere Fristen für Vorschläge, Blocker, Mail-Warteschlange und Gruppen-Einzeltermine stehen in ADR-042. Die Fristen sind Arbeitsannahmen und einstellbar. Braucht ein Träger nachweislich längere Fristen, werden sie per Nachtrag zu ADR-042 geändert.
2. **Statistik auf Tageszähler** je Beratende/Beratender, Tag und Art, vor dem ersten Löschlauf.
3. **Feldverschlüsselung** von Beginn, Ende und Art (AES-256-GCM, Schlüssel je Mandant, Hauptschlüssel außerhalb der Datenbank, Rotation). Gruppenserien sind ausgenommen und als Restrisiko geführt.
4. **Ersatz für die Nutzenden:** im Gespräch „letzter Termin am …“ und „x Termine“; im Kalender ein Hinweis statt leerer Wochen; lokale Erinnerungen werden nach dem Termin entfernt.

## 6. Restrisiken nach Umsetzung

- Ein kompromittierter Anwendungsdienst liest die Zeiten, denn der Schlüssel liegt im Arbeitsspeicher.
- Dass es zu einem Gespräch Termine gibt und wie viele, bleibt erkennbar.
- Kopien außerhalb von ORISO bleiben bestehen: versandte E-Mails, abonnierte Kalender der Beratenden, Terminhinweise im Chat.
- Bis zum Ablauf der Sicherungsfrist von 30 Tagen bestehen gelöschte Termine in den verschlüsselten Sicherungen fort.
