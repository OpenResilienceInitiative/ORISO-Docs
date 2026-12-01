# ADR-019 — Medienprüfung über matrix-content-scanner: im Fehlerfall gesperrt, austauschbare KI-Prüfung

**Status:** Angenommen · **Datum:** 2026-07-18 · **Ergänzt:** 2026-12-01 (E2EE-Nachtrag, siehe Ende)

> **Am 2026-08-08 von ADR-014 umnummeriert (ORISO-Docs#73).** Zwei angenommene ADRs trugen beide die Nummer 014, weshalb jeder Querverweis auf „ADR-014“ mehrdeutig war. Der spätere der beiden — dieser, angenommen am 2026-07-18 — erhielt die neue Nummer. `ADR-014-shared-legal-text-objects-…` (angenommen am 2026-07-16) behält 014. Eingehende Verweise in `0 - Docs` wurden entsprechend angepasst.

**Kontextdokumente:** `PLAN-media-upload-security-2026-07-18.md`

## Kontext

ORISO ergänzt Bild-Uploads in beiden TipTap-Editoren und erlaubt bereits Anhänge in Chats. Dazu gehören **Live-Chats ohne Registrierung**, in denen anonyme Gäste im U25-Kontext, auch Minderjährige, Dateien an Berater senden können. Dateien dürfen erst nach einer Prüfung auf Viren und schädliche Inhalte wie Nacktheit oder Missbrauchsdarstellungen geöffnet werden. Anforderungen aus der Planungssitzung:

- Eine noch nicht erfolgreich geprüfte Datei muss liegen bleiben und darf nicht geöffnet werden. Die Durchsetzung darf nicht vom Verhalten des Clients abhängen.
- Bis zur Prüfung unscharfe Vorschaubilder, gesteuert durch einen abfragbaren Status (*ungeprüft / sicher / gesperrt*).
- Kurzfristig ein Machbarkeitsnachweis mit einer KI-API; langfristig muss der Austausch gegen ein selbst gehostetes Bildmodell möglich bleiben.
- Die gesamte Funktion muss über die ORISO-Einstellungskaskade schaltbar sein.

Die Matrix-Verschlüsselung ist derzeit aus, bei dauerhaft aktiver Fassade. Der Server kann daher Medieninhalte sehen; serverseitige Prüfung ist heute möglich.

## Optionen

**A — matrix-content-scanner (gewählt).** Das offizielle Element-Projekt leitet Mediendownloads als Proxy weiter: Der Client erhält eine Datei erst, nachdem der Scanner sie freigegeben hat. Die eigentliche Prüfung ist ein austauschbares Skript. Unser Skript verbindet ClamAV für Viren mit einer Mistral-Bildprüfung für Nacktheit und schädliche Inhalte. Die Sperre greift im Downloadpfad, sodass ungeprüfte oder durchgefallene Dateien unabhängig vom Clientverhalten serverseitig unzugänglich sind. Unterstützt verschlüsselte Medien durch Schlüsselweitergabe, falls die Verschlüsselung später aktiviert wird (Epic zum Chat-Neuaufbau).

**B — eigener Prüfservice.** Eigener Microservice mit Upload-Benachrichtigung, Statustabelle und Statusendpunkt. Jeder Client müsste den Status selbst beachten. Mehr Code und schwächere Durchsetzung: Wer die mxc-URL kennt, umgeht sie.

## Entscheidung

**matrix-content-scanner** als eigenen Service in ORISO-Helm bereitstellen, mit eigenem Prüfsystem: zuerst ClamAV, danach die KI-Prüfung. Für den Machbarkeitsnachweis wird die Mistral-API verwendet — EU-Anbieter, keine Aufbewahrung, als Unterauftragsverarbeiter in der KDG-/AVV-Dokumentation erfasst.

Zwei verbindliche Eigenschaften:

1. **Bei Fehler gesperrt.** Ist eine Prüfung nicht erreichbar, fehlerhaft oder unsicher, bleibt die Datei in Quarantäne. Im Zweifel wird nichts freigegeben.
2. **Das Prüfsystem ist die Austauschstelle.** Ein späterer Wechsel von Mistral zu einem selbst gehosteten Bildmodell ändert ausschließlich das Skript, keinen anderen Teil der Pipeline.

Die unscharfe Darstellung im Client folgt den Scannerergebnissen: *noch nicht geprüft* → unscharf, *sauber* → sichtbar, *durchgefallen* → gesperrte Kachel. Vor Bereitstellung der Pipeline sind Gastbilder unscharf; Berater können sie per Klick anzeigen. Es ist dasselbe Zustandsmodell mit menschlicher Bewertung.

## Folgen

- Serverseitig erzwungene Quarantäne ohne unterschiedliche Durchsetzung je Client.
- Prüfung beim Download verzögert das erste Öffnen; frühes Prüfen und zwischengespeicherte Ergebnisse verringern dies (Scannerverhalten).
- Mistral wird bis zur eigenen Bereitstellung ein in KDG/AVV dokumentierter Unterauftragsverarbeiter.
- ~~Wird Matrix-Ende-zu-Ende-Verschlüsselung später aktiviert, müssen die Clients die Unterstützung verschlüsselter Medien des Scanners durch Schlüsselweitergabe einbinden. Dies wird im Epic zum Chat-Neuaufbau verfolgt, nicht hier.~~ Überholt: E2EE ist dauerhaft aktiv, und die Schlüsselweitergabe ist gebaut. Siehe Nachtrag unten.

## Nachtrag 2026-12-01 — E2EE ist dauerhaft aktiv: verschlüsselte Medien über Schlüsselweitergabe

**Verfolgung:** ORISO-Frontend#1072 (Epic ORISO-Admin#366, Phase 2) · **Code:** ORISO-Frontend `src/services/mediaContentScanner.ts` (über ORISO-Frontend#1075 und Folgeänderungen auf `dev`).

### Geänderter Kontext

Die obige Entscheidung entstand, als die Matrix-Verschlüsselung aus war. Matrix-E2EE ist jetzt dauerhaft aktiv. Ein einfacher Proxy-Scanner sieht nur Chiffretext: Er kann ihn nicht prüfen und würde bei offener Fehlerbehandlung alles freigeben, während die Plattform sich als geschützt meldet. Die gewählte Durchsetzung im Downloadpfad braucht daher das Protokoll des Scanners für verschlüsselte Medien.

### Ablauf

1. Der Client lädt den öffentlichen Schlüssel des Scanners (`GET {scanner}/public_key`, ohne Weiterleitungen).
2. Er versiegelt die `EncryptedFile`-Metadaten des Anhangs (die Entschlüsselungsschlüssel der Datei) mit Olm-Public-Key-Verschlüsselung (`PkEncryption`, Curve25519) für diesen Schlüssel.
3. Er sendet `{"encrypted_body": …}` per POST an `{scanner}/download_encrypted`, mit dem Matrix-Zugriffstoken des Nutzers. Der Scanner holt den Chiffretext, entschlüsselt, führt das Prüfskript aus (ClamAV, danach die optionale Bildprüfung) und gibt die Datei nur zurück, wenn sie sauber ist.
4. Der Client entschlüsselt die zurückgegebenen Bytes lokal mit denselben Schlüsseln und zeigt sie an.
5. Unverschlüsselte Altmedien laufen über denselben Scanner via `{scanner}/download/{server}/{mediaId}`, damit keine Medienart einen ungeprüften Weg behält.

### Verbindliche Eigenschaften (durch Unit-Tests im Frontend abgesichert)

- **Schlüssel nie unversiegelt.** Das Protokoll akzeptiert auch einen offenen `file`-Body; ORISO nutzt ihn nie. Ist der öffentliche Schlüssel nicht abrufbar, bleibt der Anhang gesperrt.
- **Nur gleicher Ursprung.** Schlüssel und Zugriffstoken gehen nur an einen Scanner auf dem Ursprung des Homeservers.
- **Ohne Urteil gesperrt (fail-closed).** Scanner nicht erreichbar, Zeitüberschreitung, unlesbare Antwort, Medienspeicher nicht verfügbar oder eine Antwort, die sich nicht entschlüsseln lässt: Es wird kein Bild angezeigt und keine Datei verlinkt. Die Oberfläche unterscheidet *abgelehnt* (`MCS_MEDIA_NOT_CLEAN`, `MCS_MIME_TYPE_FORBIDDEN`) von *nicht beurteilt* (Fehler); beides hält die Datei zurück.
- **Das Scannerurteil hat Vorrang vor Ereignis-Metadaten.** Es ist das einzige Urteil über die tatsächlichen Bytes; ein Absender kann seine Datei nicht selbst als sichtbar markieren.
- **`download_encrypted`, nicht `scan_encrypted`.** Die ausgelieferten Bytes sind die geprüften; ein reiner Urteilsaufruf würde den Client danach andere Bytes laden lassen.

### Akzeptierter Zielkonflikt

Der Scanner hält den Klartext jedes geprüften Anhangs kurzzeitig. Das ist bei serverseitiger Prüfung Ende-zu-Ende-verschlüsselter Inhalte unvermeidlich und der Grund, warum der Scanner im Cluster auf dem Ursprung des Homeservers läuft und die KI-Prüfung gegen ein selbst gehostetes Modell austauschbar ist (siehe Entscheidung, Eigenschaft 2). Die KDG-/AVV-Dokumentation muss den Scanner als Komponente beschreiben, die Klartext von Anhängen verarbeitet.

### Noch offen (nicht Teil dieses Nachtrags)

- **Aktivierung zur Laufzeit.** Der Client-Code bleibt wirkungslos, bis eine Umgebung die Scanner-URL in der Frontend-Laufzeitkonfiguration setzt. Stand 2026-12-01 betreibt keine Umgebung den Scanner; das Dev-Overlay lässt ihn weg. Die Aktivierung braucht eine Entscheidung über die Umgebung und die Freigabe des Betriebs (ORISO-Helm#305 für Pre-Dev).
- **Abnahme zur Laufzeit** aus ORISO-Frontend#1072: Ein verschlüsseltes sauberes Bild erhält ein echtes ClamAV-Urteil, und EICAR in einem verschlüsselten Raum wird serverseitig gesperrt. Das lässt sich erst zeigen, wenn ein Scanner läuft.
