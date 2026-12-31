# ADR-019 — Medienprüfung über matrix-content-scanner: im Fehlerfall gesperrt, austauschbare KI-Prüfung

**Status:** Angenommen · **Datum:** 2026-07-18 · **Ergänzt:** 2026-12-01 (E2EE-Nachtrag), 2026-12-22 (KI-Prüfung pro Raum, siehe Ende), 2026-12-31 (KI-Prüfung nur mit Einwilligung der sendenden Person, gleicher Abschnitt)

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

## Nachtrag 2026-12-22 — die KI-Prüfung gilt pro Raum, und ungeklärte Bilder lassen sich auf eigenes Risiko öffnen

**Tracking:** ORISO-Frontend#2976 · **Entschieden vom Product Owner am 9. und 10. Dezember 2026; Einwilligungsregel (Entscheidung 5) am 30. Dezember 2026; weitergeleitete Bilder am 31. Dezember 2026.**

### Warum

In anonymen Live-Chats (oft mit Minderjährigen) und in Selbsthilfegruppen kann jemand ein Nackt- oder Gewaltbild schicken, und alle im Raum sehen es sofort. Dafür gibt es die KI-Prüfung dieses ADR. In ihrer ursprünglichen Form galt sie aber für alles oder nichts: Der Scanner kannte den Raum nicht, deshalb wirkten die Schalter pro Träger und Chat-Typ im Admin (`featureMediaAiScan*`) nicht. Eingeschaltet ginge jedes Bild an Mistral, auch aus der Supervision. Ausgeschaltet wäre keine Gruppe geschützt.

Zwei weitere Lücken: Eine Prüfung, die nicht laufen konnte (Anbieter nicht erreichbar oder Modell unsicher), sperrte das Bild ohne Ausweg. Und der Client konnte „abgelehnt“ nicht von „nicht beurteilt“ unterscheiden, weil matrix-content-scanner auf jeden Fehlercode des Prüfskripts mit `403 MCS_MEDIA_NOT_CLEAN` antwortet.

### Entscheidung

1. **Zwei Prüfpfade.** Der bestehende Scanner bleibt und prüft nur auf Viren. Eine zweite Instanz (`media-scanner-ai`, unter `/_media_ai/…`) prüft auf Viren und danach mit der KI. Beide bleiben im Sinne dieses ADR im Fehlerfall gesperrt: Keine gibt eine Datei frei, die sie nicht freigegeben hat.
2. **Der Client des Empfängers wählt den Pfad nach der Einstellung des Raums.** Das Frontend liest `featureMediaAiScan<ChatType>Enabled` über die Kaskade der Gesprächsfunktionen. Ist der Schalter an, aber kein KI-Pfad konfiguriert, bleibt ein Bild mit Einwilligung der sendenden Person gesperrt; es wird nicht über den reinen Virenpfad gezeigt. Ein Bild ohne Einwilligung braucht den KI-Pfad nie und folgt Entscheidung 5.
3. **Ein Ergebnis-Endpunkt nennt den Grund.** Das Prüfskript der KI-Instanz hält pro Medien-ID ein Wort fest (`clean`, `virus`, `unsafe`, `uncertain`, `unavailable`). Ein Begleitdienst liefert es lesend unter `/_media_ai/verdict/<server>/<mediaId>` aus. Das Modell antwortet jetzt `SAFE`, `UNSAFE` oder `UNSURE`. `UNSURE` ist Exit-Code 3 (wird gecacht, sperrt).
4. **Download auf eigenes Risiko, die bewusste Ausnahme von Eigenschaft 1.** Bei `uncertain`, `unavailable` oder wenn der KI-Pfad nicht antwortet, darf jede Person im Raum das Bild nach ausdrücklicher Bestätigung über den reinen Virenpfad herunterladen. Inline angezeigt wird es nie. Bei `unsafe` und `virus` gibt es diesen Weg nicht: Niemand kann diese Bilder öffnen, auch Beraterinnen und Berater nicht.
5. **Nur mit Einwilligung der sendenden Person.** Ein Bild geht nur dann an den KI-Anbieter, wenn die sendende Person beim Senden eingewilligt hatte und seitdem nicht widerrufen hat.
   - **Abfrage.** Vor dem ersten Bild in einem Raum mit eingeschalteter Prüfung bestätigt die sendende Person einen Hinweis. Ohne Bestätigung sendet die App kein Bild. Der UserService speichert die Einwilligung pro Person und Raum; widerrufen lässt sie sich im Menüpunkt „Einwilligungen“ der Sitzung. Ist der Schalter aus, gibt es keinen Hinweis, und nichts geht an Mistral.
   - **Anwendung.** Bevor der Client des Empfängers ein Bild holt, fragt er beim UserService, ob dieses Bild gedeckt ist. Der Dienst liest Absender und Zeit der Nachricht vom Homeserver. Die sendende Person braucht für den Raum eine aktive Einwilligung, die nicht jünger ist als die Nachricht. Bilder von vor der Einwilligung, etwa aus der Zeit mit ausgeschaltetem Schalter, sind nicht gedeckt. Eine erneute Einwilligung beginnt mit neuer Zeit; Bilder von vor dem Widerruf bleiben deshalb ohne Einwilligung.
   - **Weitergeleitete Bilder.** Gedeckt sein muss die Person, die weiterleitet, und ebenso die Person, die das Bild zuerst gesendet hat: für Raum und Zeit der ursprünglichen Nachricht und seitdem nicht widerrufen. Eine Kopie nennt ihre ursprüngliche Nachricht; wer eine Kopie weiterleitet, behält diese Angabe. Der UserService vergleicht außerdem, ob Absender und hochladende Person dieselbe sind. Eine Kopie, die ihre Herkunft verschweigt, fällt deshalb auf. Lässt sich die Herkunft nicht feststellen, ist das Bild nicht gedeckt. Das gilt auch für Kopien aus der Zeit vor dieser Regel und für Originale, die der Homeserver nicht mehr hat.
   - **Ohne Einwilligung.** Das Bild nimmt den reinen Virenpfad. Gibt dieser es frei, wird es angezeigt und mit „Nicht KI-geprüft“ gekennzeichnet. Das manuelle Aufdecken in Live-Chats bleibt.
   - **Im Zweifel nicht an den Anbieter.** Solange die Antwort aussteht, wird nichts geholt. Eine fehlende, verspätete oder unlesbare Antwort zählt als „keine Einwilligung“. Lässt sich der Schalter des Raums nicht lesen, bleibt das Bild gesperrt.
6. **Standardmäßig aus.** Das Chart stellt den KI-Pfad nur bereit, wenn der Betrieb ihn einschaltet, den unterschriebenen AVV mit dem Unterauftragsverarbeiter bestätigt und den API-Schlüssel hinterlegt. Die Admin-Schalter, einer pro Chat-Typ, stehen auf jeder Ebene von Haus aus auf aus: Plattform, Träger und Beratungsstelle. Der TenantService liefert sie als aus, bis ein Admin einen einschaltet. Ein „an“, das nur gespeichert ist, weil der frühere Standard an war, zählt nicht als Entscheidung. Schaltet ein Admin die Prüfung ein und ist kein KI-Pfad eingerichtet, werden Bilder zurückgehalten, die geprüft werden müssten. Eine Ausnahme ist in Kauf genommen (Produktentscheidung vom 31.12.2026): Hat nur die Beratungsstelle die Prüfung eingeschaltet, ist kein KI-Pfad eingerichtet und laden ihre Einstellungen noch oder ließen sie sich nicht laden, wird das Bild nach der Virenprüfung angezeigt. An den KI-Anbieter geht nichts. Würde es auch hier zurückgehalten, träfe das jede Installation ohne KI-Prüfung, sobald diese Abfrage langsam ist oder scheitert.

### Beispiel

In der Selbsthilfegruppe „Trauer“ ist der Schalter an, in der Supervision aus. Ein Mitglied, das eingewilligt hat, schickt ein Nacktbild. Die Clients der anderen holen es über den KI-Pfad, das Modell antwortet `UNSAFE`, und alle sehen eine graue Kachel, die sich nicht öffnen lässt. Die Gruppe sieht trotzdem, dass etwas geschickt wurde. Das ist oft ein Hinweis auf eine Krise. Ein unscharfes Foto eines Briefes bekommt `UNSURE`: Die Kachel sagt, dass die Prüfung unsicher war, und bietet „Auf eigenes Risiko herunterladen“ an. In der Supervision durchlaufen dieselben Bilder nur die Virenprüfung, ohne Verzögerung und ohne dass Daten an Mistral gehen.

Ein Mitglied willigt am Montag ein, schickt ein Bild und widerruft am Dienstag. Wer die Gruppe am Mittwoch öffnet, bekommt das Bild über den reinen Virenpfad, gekennzeichnet mit „Nicht KI-geprüft“. Hat ein anderer Client es schon am Montag prüfen lassen, hat Mistral es erhalten; der Widerruf holt es nicht zurück.

Anna willigt in der Gruppe „Trauer“ ein und sendet ein Bild. Ben hat in der Teamgruppe eingewilligt und leitet es dorthin weiter: Beide sind gedeckt, das Bild geht an die KI-Prüfung. Hätte Anna nicht eingewilligt oder widerruft sie später, nimmt die Kopie in der Teamgruppe den reinen Virenpfad und trägt „Nicht KI-geprüft“, egal was Ben gewählt hat.

Ohne diesen Nachtrag gäbe es nur die KI-Prüfung für alle Räume (Supervisionsbilder gehen an Mistral, die Admin-Schalter wirken nicht) oder für keinen (kein Schutz für die Gruppen, die ihn brauchen).

### Folgen

- Welcher Pfad genutzt wird, setzt der Client des Empfängers durch. Ein veränderter Client könnte in einem Raum mit eingeschaltetem Schalter den Virenpfad abfragen. Das ist akzeptiert: Die KI-Prüfung schützt Menschen davor, belastende Bilder versehentlich zu sehen. Sie ist keine Zugriffskontrolle. Virenprüfung und die gesperrte direkte Medienroute bleiben für jeden Client serverseitig durchgesetzt.
- Der Ergebnis-Endpunkt verrät das Ergebnis zu einer Medien-ID allen, die die ID kennen. Medien-IDs sind zufällig und geben Mitgliedern ohnehin die Datei selbst. Das Ergebnis ist weniger als das.
- Bei unveränderten Clients sieht Mistral nur Bilder aus Räumen mit eingeschaltetem Schalter, die von der Einwilligung der sendenden Person und bei weitergeleiteten Bildern auch der ersten sendenden Person gedeckt sind. Übermittelt werden nur die Bildpunkte, ohne EXIF-Daten wie die GPS-Position.
- **Ein Bild ohne Einwilligung ist vom Schutz nicht erfasst.** Ein Nacktbild von jemandem, der widerrufen hat, wird allein nach der Virenprüfung angezeigt. Das ist die zweite bewusste Ausnahme von Eigenschaft 1: Die Einwilligung der sendenden Person geht der KI-Prüfung vor.
- Code: ORISO-Helm (zweite Scanner-Instanz, Ergebnis-Begleitdienst), ORISO-UserService (Einwilligungs-API), ORISO-Frontend (Pfadwahl, Zustände, Einwilligungsdialog). Die Aktivierung in einer Umgebung braucht weiterhin den unterschriebenen AVV mit dem Unterauftragsverarbeiter (ORISO-Admin#734) und eine ausdrückliche Entscheidung des Betreibers.

### Bekannte Grenzen der Einwilligungsregel

- **Der Client des Empfängers wendet die Regel an, nicht der Server.** Der KI-Scanner prüft die Einwilligung nicht. Ein veränderter Client im Raum könnte ein Bild an den KI-Pfad geben, obwohl die sendende Person nicht zugestimmt hat.
- **Was ein veränderter Client beim Weiterleiten kann.** Die Herkunft wegzulassen oder die Nachricht einer anderen Person zu nennen, hilft nicht: Absender, hochladende Person und Herkunft passen dann nicht zusammen. Zwei Wege bleiben. Er kann eine andere Nachricht derselben ersten Person aus einem Raum nennen, in dem sie eingewilligt hat, denn der Homeserver sieht nicht, welche Datei zu einer verschlüsselten Nachricht gehört. Und er kann das geöffnete Bild neu hochladen; dann ist es ein neues Bild der weiterleitenden Person.
- **Nach jedem Bild wird neu gefragt.** Ein „Nein“ für den Raum darf bis zu 5 Sekunden geteilt werden, ein „Ja“ gilt nie für einen weiteren Abruf. Ein Widerruf zählt deshalb für jede Prüfung, die danach beginnt. Eine bereits laufende Prüfung wird nicht abgebrochen.
- **Mitglieder des Raums können sehen, wer eingewilligt hat.** Der UserService nennt aktuellen Mitgliedern die Matrix-ID und den Zeitpunkt der Einwilligung aller Personen mit aktiver Einwilligung in diesem Raum. Wer nicht Mitglied ist, erhält nichts.
- **Der Anbieter speichert 30 Tage, sofern „Zero Data Retention“ nicht genehmigt ist.** Mistral bewahrt Ein- und Ausgaben 30 Tage rollierend auf, um Missbrauch zu erkennen. Dieser Verzicht auf Speicherung muss für das Konto beantragt und genehmigt werden. „Keine Aufbewahrung“ in der ursprünglichen Entscheidung ist daher eine zu erfüllende Bedingung, keine gegebene Tatsache; das Chart kann sie weder einschalten noch nachweisen.
- **Modell.** Voreingestellt ist `ministral-14b-2512`. Den Vorgänger `pixtral-12b-2409` hat Mistral abgeschaltet. Wird ein Modell abgeschaltet, antwortet jede Prüfung, die es braucht, mit `unavailable`.

