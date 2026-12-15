# ADR-042: Termindaten: Aufbewahrung und Verschlüsselung auf Feldebene

- **Status:** Angenommen
- **Datum:** 2026-12-04
- **Verantwortlich:** Frank Gerhardt (Product Owner)
- **Geltungsbereich:** ORISO-UserService, ORISO-Frontend
- **Ersetzt:** keine
- **Ersetzt durch:** keine
- **Geändert:** 2026-12-15: Freitexte und Gruppentermine werden ebenfalls verschlüsselt, siehe [Nachtrag 2026-12-15](#nachtrag-2026-12-15--freitexte-und-gruppentermine-werden-ebenfalls-verschlüsselt) am Ende (ORISO-UserService#1947).
- **Gate:** Kein Löschlauf in einer Umgebung mit Daten echter Menschen, bevor die datenschutzbeauftragte Person und die Caritas die unten beschriebene Aufbewahrungsfrage beantwortet haben (Entscheidung 6).
- **Bezug:** [ADR-020](ADR-020-scheduled-calls-secure-invitations-and-unified-contact-calendar.md) (Termine, Kontaktkalender), [ADR-032](ADR-032-counsellor-calendar-module-and-external-calendar-sync.md) (Kalendermodul, ICS-Feed, Import belegter Zeiten), [ADR-033](ADR-033-direkteinladung-direct-invitation-with-optional-appointment.md) (Direkteinladung mit Termin), DSFA §6.2.6 (`oriso-platform/dsfa-text/kap-06-verfahren-und-technik.md`), Analyse `oriso-platform/dsfa-analysis/dsfa-deepdive-termine.md`.

## Kontext

Eine datenschutzbeauftragte Person hat gefragt, ob ORISO-Termine Ende-zu-Ende-verschlüsselt sind. Das sind sie nicht. Beratungsnachrichten sind in Matrix Ende-zu-Ende-verschlüsselt, Termine dagegen speichert ORISO-UserService im Klartext in MariaDB:

- `session_appointment`: Gespräch (`session_id`), Beginn, Ende, Status, Art (vor Ort, Video, Telefon, Chat), Flags für automatisches Ablehnen;
- Kopien der Terminzeiten in `calendar_move_proposal`, `calendar_colleague_appointment`, `calendar_blocker` (mit einer Freitextnotiz), in den Parametern von `event_notification`, in `group_appointment_mail_outbox` und `group_appointment_occurrence_state`.

Wer die Datenbank oder ein Backup lesen kann, sieht zum Beispiel „Gespräch 4711 hat am 9. Dezember von 10:00 bis 10:30 einen Videotermin“ und gelangt über das Gespräch zur ratsuchenden Person. ADR-020 beschrieb den Termin als „nur Zeiten und Referenzen“. Das stimmt, aber Zeiten und Referenzen einer Beratungsbeziehung sind für sich genommen personenbezogene Daten.

Der Server braucht die Zeiten selbst. Zwölf der fünfzehn Abfragen in `SessionAppointmentRepository` filtern, sortieren oder sperren nach Zeit:

- die Kalenderfenster (höchstens 62 Tage), die Kollegenansicht und die Berechnung freier Zeiten;
- die gegen Race Conditions abgesicherte Prüfung bei der Selbstbuchung, die die Termine der beratenden Person in einem Zeitfenster sperrt;
- „ein bevorstehender Termin pro Gespräch“;
- den Job für den Ablauf von Anfragen (jede Minute, ein `UPDATE … WHERE start_time <= now`);
- den Abwesenheitsdurchlauf (stündlich), Verschiebungsvorschläge, die Gültigkeit von Direkteinladungen;
- den neutralen ICS-Feed (30 Tage zurück, 180 voraus);
- die Statistik für Berater:innen (stattgefundene und abgesagte Termine je Art und Zeitraum, CSV nach Tag, Woche oder Monat).

Nichts löscht vergangene Termine. Eine Zeile verschwindet nur, wenn ihr Gespräch gelöscht wird (`ON DELETE CASCADE`). Im Frontend kann eine beratende Person unbegrenzt im Kalender zurückblättern, und die Statistik liest bis zu etwa 24 Monate.

## Entscheidung

### 1. Keine Ende-zu-Ende-Verschlüsselung für Termindaten

Termine bleiben für ORISO-UserService lesbar. Eine Ende-zu-Ende-Verschlüsselung würde Selbstbuchung, Schutz vor Doppelbuchungen, Erinnerungen, den Ablauf von Anfragen, Absagen wegen Abwesenheit, den ICS-Feed, die Kollegenansicht und die Statistik unmöglich machen. Die DSFA und die Antwort an die datenschutzbeauftragte Person sagen das deutlich. Terminhinweiskarten innerhalb eines Gesprächs bleiben wie bisher Ende-zu-Ende-verschlüsselte Matrix-Nachrichten.

### 2. Aufbewahrung: vergangene Termindaten werden gelöscht

| Daten | Gelöscht |
| --- | --- |
| Stattgefundene 1:1-Termine (`SCHEDULED`) | 90 Tage nach ihrem Ende |
| Abgesagte und abgelehnte Termine, abgelehnte Anfragen | 30 Tage nach ihrem Ende |
| Verschiebungsvorschläge | mit ihrem Termin oder 30 Tage nach der Entscheidung |
| Kollegentermine und ihre Teilnehmenden | 90 Tage nach ihrem Ende |
| Blocker und importierte belegte Zeiten, einschließlich der Notiz | 30 Tage nach ihrem Ende |
| Zeilen im Mail-Postausgang für Gruppentermine | 30 Tage nach dem Versand oder dem endgültigen Fehlschlag |
| Zeilen zum Zustand einzelner Gruppentermine | 90 Tage nach dem Termin; die Serie bleibt bestehen |

- Eine Zeile, deren Hinweis zum automatischen Ablehnen noch aussteht (`notice_pending`), bleibt erhalten, bis der Hinweis abgeholt wurde, höchstens 30 Tage.
- Die Fristen gelten plattformweit. Eine Einstellung pro Träger kommt nur hinzu, wenn ein Träger einen Bedarf dafür dokumentiert.
- Die Löschung ist ein täglicher, idempotenter, replikasicherer Job mit einem Probelaufmodus, der Anzahlen pro Tabelle protokolliert, nie Inhalte.
- Nach einer Datenbankwiederherstellung läuft der Job, bevor der Dienst Anfragen annimmt. MariaDB-Backups sind logische Dumps pro Schema, mit age verschlüsselt ([Backups konfigurieren](../backup-configuration.mdx), `ORISO-Helm/scripts/backup_mariadb.py`, Runbook für die isolierte Wiederherstellung). Ihre Aufbewahrungsfrist ist noch nicht dokumentiert. Der Betrieb legt sie fest, und gelöschte Termine sind erst nach ihrem Ablauf endgültig weg.

### 3. Die Statistik wird zuerst auf Zähler umgestellt

Vor dem ersten Löschlauf hört die Statistik für Berater:innen auf, Zeilen in `session_appointment` zu zählen. Eine neue Tabelle hält einen Zähler pro beratender Person, Tag (Europe/Berlin) und Art, aufgeteilt in stattgefunden und abgesagt. Der Zähler wird geschrieben, wenn ein Termin endet oder abgesagt wird. Bestehende Zeilen werden einmalig nachgetragen. Statistik-API und CSV bleiben unverändert. Fördermittelgeber und Berichte brauchen Zahlen, keine einzelnen Termine.

### 4. Verschlüsselung von Beginn, Ende und Art auf Feldebene

Beginn, Ende und Art werden verschlüsselt gespeichert in `session_appointment`, `calendar_move_proposal` (alle vier Zeiten), `calendar_colleague_appointment` und `calendar_blocker` (Zeiten und Notiz).

- **Verfahren:** AES-256-GCM mit einer zufälligen Nonce pro Wert. Zeilen-ID und Spaltenname werden als zugehörige Daten (Associated Data) gebunden, sodass ein Wert nicht in eine andere Zeile kopiert werden kann. Der gespeicherte Wert ist `key version ‖ nonce ‖ ciphertext`.
- **Schlüssel:** ein Datenschlüssel pro Mandant, umhüllt von einem Hauptschlüssel. Der Hauptschlüssel liegt außerhalb der Datenbank: ein Kubernetes-Secret, im Ruhezustand verschlüsselt und nie im Klartext in Git, oder ein Schlüsseldienst mit Transit-Engine. Nur der UserService-Pod liest ihn. Jede Umgebung hat eigene Schlüssel. Der Hauptschlüssel wird getrennt von der Datenbank gesichert. Geht er verloren, sind alle Termine verloren.
- **Rotation:** Neue Schreibvorgänge verwenden die neueste Schlüsselversion. Ein Hintergrundjob verschlüsselt ältere Zeilen neu. Eine alte Version wird erst entfernt, wenn keine Zeile sie mehr verwendet. Die Rotation ist jährlich geplant und erfolgt bei Verdacht sofort.
- **Abfragen:** Die Datenbank vergleicht und sortiert keine Zeiten mehr.
  - Lesevorgänge wählen über Spalten ohne Zeitbezug aus (beratende Person, Gespräch, ratsuchende Person, Status) und filtern im Speicher nach Zeit. Die Aufbewahrungsregeln (Entscheidung 2) halten diese Mengen klein.
  - Die Prüfung bei der Selbstbuchung nimmt statt einer Bereichssperre eine Sperre pro beratender Person (die Zeile der beratenden Person), lädt dann, entschlüsselt und prüft.
  - Der Job für den Ablauf von Anfragen lädt die offenen Anfragen, die wenige sind, und lehnt sie einzeln ab.
  - Die Idempotenzprüfung beim Anlegen („gleiches Gespräch, gleicher Beginn und gleiches Ende“) verwendet einen schlüsselbasierten HMAC-Blindindex über Beginn und Ende.
  - Keine ordnungserhaltende Verschlüsselung und keine Tages-Buckets im Klartext. Ein schlüsselbasierter Tages-Bucket darf später nur hinzukommen, wenn das Filtern im Speicher messbar zu langsam ist.
- **API:** unverändert. Das Frontend braucht für diese Entscheidung keine Änderung.
- **Betrieb:** Der Support liest Terminzeiten nur über ein auditiertes Admin-Werkzeug, nicht über SQL.

Die Zeiten von Gruppenserien in `chat` (`start_date`, Dauer, Wiederholung) werden in dieser Entscheidung **nicht** verschlüsselt. Die Deaktivierung von Gruppen, Erinnerungen und die Projektion einzelner Termine fragen sie ab, und eine Serie gehört zu einer Gruppe, nicht zu einer einzelnen ratsuchenden Person. Ihre Aufbewahrung folgt dem Lebenszyklus der Gruppe. Die DSFA führt das als Restrisiko auf.

Zeiten in `event_notification` werden durch separate Arbeit am Benachrichtigungsfeed und an den E-Mails aus den gespeicherten Parametern entfernt. Sie werden hier nicht verschlüsselt.

### 5. Was Nutzende statt des gelöschten Verlaufs sehen

- **Gespräch:** Das 1:1-Gespräch zeigt „letzter Termin am <Datum>“ und „<n> Termine“. Der Wert ist nur das Datum, ohne Uhrzeit und ohne Art, und er wird mit derselben Feldverschlüsselung gespeichert.
- **Kalender:** Für Tage, die älter als die Aufbewahrungsfrist sind, zeigt der Kalender statt einer leeren Woche einen kurzen Hinweis, dass ältere Termine aus Datenschutzgründen gelöscht werden. „Im Kalender öffnen“ auf einer alten Terminkarte in einem Gespräch führt zum selben Hinweis.
- **Lokale Erinnerungen:** Das Frontend entfernt eine lokale Terminerinnerung (`oriso.appointmentReminder.*` in `localStorage`), sobald der Termin beendet ist.

### 6. Rechtliche Prüfung vor dem Löschen

Vor dem ersten Löschlauf mit echten Daten bestätigen die datenschutzbeauftragte Person und die Caritas, dass kein Beratungsfeld und keine Förderbedingung verlangt, dass ORISO selbst einzelne Terminaufzeichnungen aufbewahrt. Eine Dokumentationspflicht für die Fallakte des Trägers erstreckt sich nicht auf die Terminzeilen von ORISO. Braucht ein Feld eine längere Aufbewahrung, werden die Fristen für dieses Feld hier per Änderung angepasst, bevor die Löschung beginnt. Zähler (Entscheidung 3) und Verschlüsselung (Entscheidung 4) warten nicht auf diese Antwort.

## Wovor das schützt und wovor nicht

| Schützt vor | Schützt **nicht** vor |
| --- | --- |
| einem Datenbank-Dump oder Backup, der die Plattform verlässt | einem Angreifer innerhalb des laufenden UserService (der Schlüssel liegt im Speicher) |
| Zugriff allein auf die Datenbank (SQL-Konto, Datenbank-Oberfläche, Replikat) | einer Person mit Cluster-Administrationsrechten, die Secrets lesen kann |
| der Offenlegung alter Termindaten überhaupt (Aufbewahrung) | Missbrauch über die normale API mit gültiger Anmeldung |
| beiläufiger Offenlegung bei Supportarbeit | der Tatsache, dass ein Gespräch Termine hat, und wie viele: Zeilenanzahl und Status bleiben sichtbar |
| | Kopien außerhalb von ORISO: bereits versendete E-Mails, die abonnierte Kalender-App der beratenden Person, Terminkarten im Chat |

## Erwogene Optionen (verworfen)

- **Ende-zu-Ende-Verschlüsselung der Termine.** Sie entfernt die in Entscheidung 1 genannten Funktionen.
- **Nur Dokumentation, dazu Festplatten- und Backup-Verschlüsselung.** Backups sind bereits mit age verschlüsselt. Festplattenverschlüsselung schützt nur vor gestohlenen Festplatten. Wer die Backup-Identität besitzt oder SQL-Zugriff hat, liest weiterhin jeden Termin im Klartext. Die Feldverschlüsselung hält ihren Schlüssel von beidem getrennt. Festplatten- und Backup-Verschlüsselung bleiben als Betriebsmaßnahmen, die diese Entscheidung ergänzen.
- **Aufbewahrung ohne Verschlüsselung, Verschlüsselung später.** Die Produktverantwortung hat am 2026-12-04 entschieden, beides in einem Paket zu liefern.
- **Gröbere API-Daten statt Verschlüsselung.** Der eigene Kalender der beratenden Person, das Verschieben, das Bestätigen von Anfragen und der Sprung ins Gespräch brauchen genaue Zeiten, Art und Gespräch. Die Kollegenansicht ist bereits grob („belegt“).
- **Ordnungserhaltende Verschlüsselung oder Tages-Buckets im Klartext.** Sie verraten die Reihenfolge oder das Datum selbst, was den Zweck verfehlt.

## Folgen

**Positiv:**
- Alte Termindaten existieren nicht mehr.
- Verbleibende Terminzeiten sind ohne den Schlüssel außerhalb der Datenbank unlesbar.
- Die Statistik hängt nicht mehr von gespeicherten Einzelterminen ab.
- Die DSFA kann Termine wahrheitsgemäß beschreiben.

**Kosten und Risiko:**
- Etwa 15 Abfragen und zwei Jobs werden neu geschrieben.
- Die Sperre bei der Selbstbuchung wechselt von einer Bereichssperre zu einer Sperre pro beratender Person. Mit den bestehenden Nebenläufigkeitstests muss erneut nachgewiesen werden, dass sie gegen Race Conditions sicher ist.
- Schlüsselverlust bedeutet Datenverlust.
- Der Support verliert die Sicht über SQL.
- Ein Fehler beim Löschen ist nicht umkehrbar. Zuerst kommen Probeläufe auf Dev, bei denen die Anzahlen protokolliert werden.
- Ohne Aufbewahrungsregeln würde das Filtern im Speicher jedes Jahr langsamer. Die Entscheidungen 2 und 4 hängen voneinander ab.

## Umsetzungsschritte

1. **Statistikzähler:** Tabelle, Schreiblogik, einmaliges Nachtragen, Statistik liest aus den Zählern. Gleiche API, gleiche CSV.
2. **Löschjob:** Fristen wie in Entscheidung 2, Probelaufmodus, Schutz für `notice_pending`, Eintrag im Wiederherstellungs-Runbook. Deaktiviert, bis Entscheidung 6 beantwortet ist.
3. **Schlüsselverwaltung:** Secret oder Schlüsseldienst, Datenschlüssel pro Mandant, Schlüsselversionen, Rotationsjob, separate Schlüsselsicherung, Schlüssel pro Umgebung.
4. **Verschlüsselte Spalten und Nachtragen:** neue Spalten, Verschlüsselung bestehender Zeilen im Hintergrund, Lesepfad umgestellt, Klartextspalten in einem späteren Release entfernt.
5. **Umschreiben der Abfragen:** Filtern im Speicher, Buchungssperre pro beratender Person, Jobs für Ablauf von Anfragen und Abwesenheit, Blindindex für idempotentes Anlegen. Die Nebenläufigkeitstests für Doppelbuchungen bleiben grün.
6. **Frontend:** Kalenderhinweis zum gelöschten Verlauf, „letzter Termin am / n Termine“ im Gespräch, Aufräumen lokaler Erinnerungen.
7. **DSFA und Verzeichnisse:** §6.2.6, das Löschkonzept (Anlage 2) und das Verzeichnis von Verarbeitungstätigkeiten werden aktualisiert, sobald die Schritte 1–5 live sind.

## Nachtrag 2026-12-15 — Freitexte und Gruppentermine werden ebenfalls verschlüsselt

Entscheidung 4 wird durch ORISO-UserService#1947 erweitert, ausgeliefert mit UserService v2.0.21. Diese Freitexte geben Menschen selbst ein, sie können also Namen oder Gründe enthalten. Sie werden jetzt mit demselben Verfahren, denselben zugeordneten Daten, demselben Datenschlüssel des Mandanten und derselben Schlüsselversion verschlüsselt gespeichert wie die Zeiten:

- `calendar_move_proposal.reason`;
- `agency_invite_link.name` und `agency_invite_link.notes` (Direkteinladungen, ADR-033);
- `calendar_group_appointment.title` sowie Beginn, Ende und Art. Gruppentermine im Kalender kamen nach Entscheidung 4 hinzu und waren nicht erfasst. Ihre Abfragen wählen jetzt nach Eigentümer aus und filtern die Zeiten im Speicher, wie die Abfragen für 1:1-Termine.

- **Zugeordnete Daten bei Direkteinladungen.** Die Datenbank vergibt `agency_invite_link.id` erst beim Einfügen, beim Verschlüsseln gibt es sie also noch nicht. Jeder Link erhält stattdessen eine zufällige `crypto_row_id`, die als zugeordnete Daten gebunden wird.
- **Klartextspalten.** Der Hintergrundjob verschlüsselt bestehende Zeilen und leert deren Klartextspalten; gelesen wird aus den verschlüsselten Spalten. Die Klartextspalten selbst entfallen in einem späteren Release.
- **Aufbewahrung.** Verschiebe-Vorschläge folgen Entscheidung 2. Für Name und Notiz einer Direkteinladung und für Gruppentermine gibt es noch keine Frist: Sie bleiben gespeichert, solange der Link oder der Gruppentermin besteht. Die Frist wird gesondert entschieden (ORISO-UserService#1947).

1:1-Termine haben keinen gespeicherten Titel (das Frontend bildet ihn), daher ändert sich sonst nichts. Die Zeiten von Gruppenserien in `chat` bleiben unverschlüsselt, wie in Entscheidung 4 festgelegt.
