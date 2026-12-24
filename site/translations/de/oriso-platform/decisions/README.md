# Plattform-ADRs

Dieses Verzeichnis enthält die Architekturentscheidungsprotokolle (ADRs) auf Plattformebene, importiert aus einem zuvor nicht von Git erfassten lokalen Ordner (`/Users/frankgerhardt/ORISO/0 - Docs/`, ausschließlich `ADR-*.md`-Dateien, ohne den Unterordner `_artifacts/`). Die Reihe wurde am 2026-08-17 erneut aus demselben lokalen Ordner synchronisiert (23 Dateien, ADR-001 bis ADR-023, eine je Nummer), damit die veröffentlichte Dokumentationswebsite den aktuellen Text anzeigt.

## Ein ADR schreiben

Eine Datei in diesem Ordner ist die einzige Quelle: GitHub, Obsidian und die Dokumentationsseite lesen sie.

- Name `ADR-NNN-slug.md`, erste Überschrift `# ADR-NNN: Titel` und eine Zeile `**Status:**`.
- Nur einfaches Markdown. Keine `[[Wikilinks]]` und keine `> [!note]`-Hinweisblöcke: Die funktionieren nur in Obsidian.
  Auf ein anderes ADR verweist der Dateiname, zum Beispiel `[ADR-005](ADR-005-matrix-federation-off-dns-server-name.md)`.
- Für Obsidian den Repository-Ordner als Vault öffnen und unter „Dateien und Links“ die Option
  „`[[Wikilinks]]` verwenden“ ausschalten. Die Vault-Einstellungen in `.obsidian/` bleiben lokal.

Die ersten beiden Regeln prüft die CI (`tools/docs-publication/test/adr-dialect.test.mjs`).

## Nach dem Import verfasste Entscheidungen

- `ADR-020-scheduled-calls-secure-invitations-and-unified-contact-calendar.md` — angenommen am 2026-08-12; regelt sichere Anrufeinladungen, geplante Audio-/Videokontakte, Verfügbarkeit, den gemeinsamen Kontaktkalender und die Zukunftszeitleiste.
- `ADR-021`, `ADR-022`, `ADR-023` — angenommen am 2026-08-16 (Hierarchie und Versionierung von Rechtstexten, Einwilligungsschranken und erneute Einwilligung, Plattformdienstleistungsvertrag und Träger-Governance).
- `ADR-024`, `ADR-025`, `ADR-026` — angenommen am 2026-09-15, am 2026-09-22 in diese Reihe aufgenommen; die Entscheidungen zu Transaktions-E-Mails aus EPIC `ORISO-Frontend#828` (Benachrichtigungsmatrix als zwei Listen, UserService rendert Benachrichtigungs-E-Mails statt des Upstream-MailService, Vertrag für Mandantenbranding in E-Mails). Jede enthält eine Tabelle zum Implementierungsstand, gemessen auf `dev` am 2026-09-22; ADR-025 ist auf `dev` nicht implementiert, ADR-024 und ADR-026 teilweise.

  Hinweis für Leser des ausgelieferten Codes: Dort werden diese drei Entscheidungen als `ADR-019`, `ADR-020` und `ADR-021` zitiert. In dieser Reihe stehen diese Nummern für Medienprüfung, geplante Anrufe und Rechtstexthierarchie. Die E-Mail-Entscheidungen haben die Nummern 024–026; die Codeverweise müssen noch korrigiert werden (in jedem ADR aufgeführt).

- `ADR-014-amendment-2026-09-25-one-topic-per-agency-policy.md` — am 2026-09-26 vom Produktverantwortlichen angenommen (ORISO-UserService#1264): ein globaler, standardmäßig ausgeschalteter Plattformschalter, der jede Beratungsstelle auf ein Thema beschränkt; das Datenmodell bleibt mehrthemig.

- `ADR-028-capability-map-stays-in-hub-health-in-viewer-node-panel.md` — vorgeschlagen am 2026-10-24 (Docs#224): Die Fähigkeitskarte bleibt im Hub; ein Gesundheitsabschnitt kommt über einen begrenzten Patch in das Knotenpanel des Viewers, sobald das Schema für Laufprotokolle existiert; ein Fork ist vorerst verworfen.

- `ADR-029-direct-links-knock-first-admission-and-temporary-accounts.md` — am 2026-10-27 vom Produktverantwortlichen angenommen (Epic ORISO-Frontend#974): dauerhafte Direktlinks im Modell AgencyInviteLink, Einlass nach Anklopfen bei Anrufen, temporäre Konten immer mit Benutzername und Passwort, von der Plattform festgelegte Lebensdauern und Nachrichtenaufbewahrung. Ändert ADR-020 §2, §3, §7. Geändert am 2026-10-28 (ORISO-Docs#231): Die Berechtigung „Direkteinladung erlauben“ ersetzt die Anrufrichtlinie des Trägers, und ein Einlass gilt pro Gespräch. ADR-020 bekam am selben Tag eine passende Änderung: zuerst anklopfen, und ein Anrufgast tritt nur dem Anrufraum bei (der Beitrittsweg des Gasts steht dort).

- `ADR-030-activity-timeline-read-state-filters-and-preview.md` — vorgeschlagen am 2026-09-05 (ORISO-Frontend#1200), nummeriert und aktualisiert am 2026-10-28: Massenhaftes Als-gelesen-Markieren betrifft nur Aktivitätsereignisse, datengetriebene Familien-Chips ohne „Alle“-Chip und eine funktionierende Timeline-Vorschau, die nie eine aktive Ansicht registriert (Produktentscheidung 2026-10-21, ORISO-Frontend#1824). Bestätigt am 2026-12-19; Nachtrag vom 2026-12-09, angenommen am 2026-12-04: eine Karte pro Anruf, Chat im Detailbereich, 1:1-Termin- und Betriebsereignisse, eigene Symbole, Renderstabilität (D1–D7, R).

- `ADR-031-production-telemetry-boundary-for-signoz.md` — vorgeschlagen am 2026-11-07 für E2E #99 F.4.
  Beschreibt die Anforderungen an Telemetrie, Zugriff, Aufbewahrung und Wiederherstellung vor dem Produktionseinsatz von SigNoz.
- `ADR-032-counsellor-calendar-module-and-external-calendar-sync.md` — angenommen am 2026-11-13.
  Kalender für Beratende auf dem MIT-Kern von FullCalendar, eigene Team-Ansicht, neutraler ICS-Abo-Link nach außen, Import belegter Zeiten nach innen; cal.com wird entfernt. Erweitert ADR-020.
- `ADR-034-addons-optional-services-with-their-own-ui.md` — vorgeschlagen am 2026-11-12 (BITS GmbH, DigiSucht).
  Add-ons: optionale Dienste mit eigener Oberfläche, von der Plattform erkannt, pro Träger freigeschaltet und über ein Gateway im AddonService erreichbar.

- `ADR-033-direkteinladung-direct-invitation-with-optional-appointment.md` — angenommen am 2026-11-14 (ORISO-Frontend#2252): Ein Direktlink kann einen Termin tragen; ändert ADR-029; ADR-002 ist um den Verlauf beim späten Beitritt ergänzt. ADR-032 liegt in seinem offenen PR.
- `ADR-035-read-only-statistics-reader-role.md` — vom Product Owner angenommen am 2026-11-17 (ORISO-UserService#1666): Statistik-Leser als eigene Rolle, nur von Plattform-Admins angelegt, liest nur das Plattform-Statistik-Panel und den CSV-Export; serverseitige Freigabeliste und verpflichtende 2FA. ADR-034 liegt in seinem offenen PR.
- `ADR-036-configurable-conversation-modules-and-one-question-model.md` — vom Product Owner angenommen am 2026-11-17: Die Erstantwort wird ein konfigurierbares Modul pro Gesprächstyp, bearbeitet im Admin und im Frontend mit einem gemeinsamen Konfigurator; ein Fragemodell dient Registrierung, erster Antwort und Nachbefragung. Ändert ADR-018.
- `ADR-038-one-user-id-rule-for-all-advice-seekers.md` — vorgeschlagen am 2026-11-21 (ORISO-UserService#1697, ORISO-Frontend#2347): Eine User-ID-Regel für alle Ratsuchenden, Gäste eingeschlossen: Namen aus dem Gast-Identitätskatalog, Gäste werden am Registrierungstyp erkannt statt am Präfix `anon_`/`Anonymous-`, ein Anlageweg, bestehende Namen bleiben, ein CI-Wächter gegen neue Präfixprüfungen. Erweitert ADR-029 §3.
- `ADR-039-one-name-for-the-advice-seeker.md` — vom Product Owner angenommen am 2026-12-01 (Befund V-W1 aus der Dev-Abnahme): Eine ratsuchende Person hat genau einen Namen, den generierten Benutzernamen; das Avatar-Tier wird daraus gelesen (`wolf_…` → Wolf), auf jeder Oberfläche einschließlich Anrufen; der Generator erzeugt nur Benutzernamen; „Avatar“ ändert nur die Farben. Erweitert ADR-038; ersetzt die Anrufregel, nach der eine ratsuchende Person mit ihrem Tier angesprochen wurde. Entscheidung 1 (kein eigener Name neben der User-ID) ist durch ADR-041 ersetzt.
- `ADR-041-generated-display-name-and-user-id-for-every-advice-seeker.md` — vom Product Owner am 2026-12-02 angenommen (ORISO-Frontend#2346, ORISO-Admin#1527 Checkpoint 8): Ein Würfelwurf ergibt einen lesbaren Anzeigenamen (mit Leerzeichen, ohne Zahl, nicht eindeutig — „Blaue Raute“) und darunter eine eindeutige User-ID, beide nach Anlage des Kontos nur lesbar; nur das Frontend würfelt, der UserService lehnt einen fehlenden Namen ab; nirgends `anon_`/„Anonymous“; freies Eintippen bleibt eine standardmäßig ausgeschaltete Träger-Option. Erweitert ADR-038; ersetzt Entscheidung 1 von ADR-039.
- `ADR-042-appointment-data-retention-and-field-encryption.md` — vom Product Owner am 2026-12-04 angenommen. Termindaten sind nicht Ende-zu-Ende-verschlüsselt; vergangene Termine werden nach einer Aufbewahrungsfrist gelöscht, Beginn, Ende und Art werden feldweise verschlüsselt (Schlüssel außerhalb der Datenbank).
- `ADR-043-live-chat-queue-presence-and-one-running-chat-per-counsellor.md` — vorgeschlagen am 2026-12-04 (ORISO-Frontend#2788): wache und schlafende Gäste, 15 Minuten reservierter Platz, FIFO unter den Wachen, abgelaufene Gäste werden gelöscht, ein laufender Live-Chat pro beratender Person. Ändert ADR-007 Entscheidung 4.
- `ADR-044-finished-live-chats-read-only-archive-deleted-after-48-hours.md` — vorgeschlagen am 2026-12-04: Ein beendeter oder archivierter Live-Chat liegt schreibgeschützt im Archiv und wird spätestens 48 Stunden nach dem Ende gelöscht. Ein laufender Chat darf archiviert werden und endet dabei auch für den Gast; ein aus dem Archiv geholter Chat ist beendet (DONE) und schreibgeschützt (Produktverantwortlicher, 2026-12-09).
- `ADR-045-cross-tenant-access-only-for-the-directly-assigned-counsellor.md` — vorgeschlagen am 2026-12-04 (ORISO-UserService#1870): Über Träger hinweg darf nur die direkt zugewiesene beratende Person einen anonymen Live-Chat sehen, beenden und archivieren.
- `ADR-046-practice-area-real-screens-in-memory-backend-default-deny-network.md` — vorgeschlagen am 2026-12-04 (ORISO-Frontend#2545): Übungen laufen auf den echten Seiten mit einem Backend im Speicher hinter einem Netzwerkwächter, der standardmäßig alles sperrt.
- `ADR-047-two-factor-authentication-optional-for-advice-seekers.md` — vom Product Owner am 2026-12-10 angenommen (ORISO-Docs#322, Befund 3): Die Zwei-Faktor-Anmeldung bleibt für Ratsuchende freiwillig, als akzeptiertes Risiko; die App empfiehlt sie künftig ab dem nächsten Besuch nach der ersten Anfrage.
- `ADR-048-password-sealed-recovery-key-copy-accepted-risk.md` — vom Product Owner am 2026-12-10 angenommen (ORISO-Docs#322, Befund 5): Die mit dem Passwort versiegelte Kopie des Wiederherstellungsschlüssels bleibt; ein Server, der Passwörter bei der Anmeldung mitliest, ist ein akzeptiertes Risiko; Träger mit hohem Schutzbedarf wählen für neue Konten den Wiederherstellungsschlüssel. Baut auf Frontend-ADR-019 auf, nicht auf ADR-019 dieser Reihe.
- `ADR-049-one-archive-pipeline-configurable-deletion-and-one-log-pattern.md` — vom Product Owner am 2026-12-11 angenommen und am 2026-12-12 ergänzt (ORISO-Frontend#2926). Noch nicht alles ist gebaut; siehe den Umsetzungsstand im ADR. Jede Löschung läuft über das nur lesbare Archiv; die Lesefrist nach einer Löschung durch Ratsuchende ist je Gesprächsart einstellbar (Voreinstellung 14 Tage); eine Karte „Löschen“ mit den Voreinstellungen „DSGVO-konform“ und „KDG-konform“ (Werte vor rechtlicher Prüfung); Änderungen für Beratende gelten sofort, für Ratsuchende nur für das, was danach beginnt; eine gemeinsame Filterleiste und Spaltenfolge für alle Protokolle. Macht die 48 Stunden aus ADR-044 zur Voreinstellung für den Live-Chat.
- Nachträge 2026-12-04: ADR-007 (Verfügbarkeitsschalter in der Menüleiste), ADR-024 (keine Terminzeiten im Feed und in E-Mails).

- Änderungen vom 2026-11-17 (ORISO-UserService#1662, ORISO-Frontend#2287): **ADR-029** — Gastkontomodus je Link (nach der Sitzung löschen, Gäste wählen, dauerhaft) mit Begrenzung durch Plattform und Träger, Konto behalten je nach Eintrittsmodus, keine E-Mail-Adresse für temporäre Konten, Gastlinks für Gruppenanrufe. **ADR-020** — nur Berater starten Anrufe (in der Anrufrichtlinie durchgesetzt, der Beitritt braucht einen anwesenden Berater), und die Selbstbuchung in Sprechstunden ersetzt den Vorlauf für automatische Bestätigung. **ADR-032** — Einstellungen für Sprechstunden und Buchungsanfragen im Kalender.

Neue Entscheidungen in diesem Abschnitt gehören zum Repository und sind kein Teil des oben beschriebenen unveränderten Imports von 19 Dateien.

## Bekannte Probleme

- **Doppelte Nummer ADR-014 — am 2026-08-08 behoben (ORISO-Docs#73):** Die Entscheidung zur Medienprüfung (angenommen am 2026-07-18) wurde in `ADR-019` umnummeriert. `ADR-014` steht jetzt eindeutig für gemeinsame Rechtstextobjekte und Themenwahl vor der Einwilligung. Beide Dateien enthalten einen Hinweis zur Änderung.
- **Die in Gesprächen verwendeten Nummern stimmen nicht immer mit diesen Nummern überein (geprüft am 2026-09-05, nicht korrigiert — Umnummerierung würde bestehende Zitate brechen):** Die Zuordnung „ADR-003 = AVV/Legal, ADR-014/015 = Virenscanner, ADR-019 = stille Schlüsselsicherung“ aus Chats und Notizen stimmt **nicht** mit den Dateien hier überein (014 = Rechtstextobjekte, 015 = Medienflags je Chattyp, 019 = Medienprüfung). Im Zweifel sind der Dateiname und der H1-Titel der Datei in diesem Verzeichnis maßgeblich; sie stimmen bei allen 26 Einträgen überein. Siehe auch `../dsfa-analysis/dsfa-alt-neu-vergleich.md` §3.
- **Die Entscheidung zur stillen Schlüsselsicherung / Schlüsselwiederherstellung steht im Frontend-Repository** als Frontend-ADR-019 (`ORISO-Frontend/docs/architecture/adr-019-silent-key-backup-setup.md`, vorgeschlagen), nicht in dieser Reihe. ADR-048 akzeptiert ihr Risiko der Passwort-Kopie und führt als Folgeaufgabe, sie unter der nächsten freien Nummer (nicht 019) hierher zu übernehmen.
- **`ADR-SECURITY-02-unified-crypto-boundary.md` liegt in `ORISO-UserService/documentation/`** und gehört nicht zu dieser Nummerierung. Es gehört in die maßgebliche Reihe, wurde aber noch nicht hierher verschoben.

## Andere lokale ADR-Sammlungen, die NICHT hier importiert wurden

Zwei weitere lokale ADR-Sammlungen wurden bewusst ausgeschlossen, weil sie zuerst manuell abgeglichen werden müssen:

- `0 - Docs M4_Frank/ADR-001..004.md` — eine ältere, möglicherweise ersetzte Kopie von ADR-001–004.
- `0 - Docs M4_Frank/1 Analysis/ADR/ADR-001..011.md` — eine vollständig andere, unabhängige ADR-Reihe, die dieselben Nummern verwendet.

Beide müssen von einem Menschen mit der hier importierten Reihe abgeglichen werden, bevor sie aufgenommen werden können.

- `ADR-027-restricted-task-identities-and-keycloak-commands.md` — vorgeschlagen am 2026-10-07 im Rahmen von ORISO-Helm#367; zusätzlicher begrenzter Provider für Konto- und SMTP-Befehle sowie getrennte Zugangsdaten je technischer Aufgabe. Die technische Freigabe durch einen Menschen steht noch aus. Gemeinsamer Vertrag: `../contracts/technical-task-identities.md`.
