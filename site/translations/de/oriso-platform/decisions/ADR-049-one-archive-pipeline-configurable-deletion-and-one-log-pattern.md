# ADR-049: Eine Archiv-Pipeline, einstellbare Löschregeln und ein einheitliches Protokollmuster

- **Status:** Angenommen durch den Product Owner. Entscheidungen D1–D4 am 2026-12-11 ([Runde 1](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2926#issuecomment-7620835592)); Entscheidungen D5–D8 am selben Tag ([Runde 2](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2926#issuecomment-7621869972)), übermittelt durch die koordinierende Sitzung. Am 2026-12-12 vom Product Owner entschieden: die fünf [offenen Punkte](https://github.com/OpenResilienceInitiative/ORISO-Docs/pull/329#issuecomment-7627619019) (Löschung wegen Inaktivität oder Aufbewahrungsfrist, Konten mit Chats verschiedener Art, vor der Umstellung beantragte Löschungen, Einsicht der Admins in den Einstellungsverlauf, Obergrenze beim Live Chat). Sie stehen jetzt in D1, D2, D4, D7 und im Archivprinzip. Am 2026-12-22 vom Product Owner entschieden: Jede Aufbewahrungsfrist gehört in die globalen Einstellungen, ab „sofort“ oder einer halben Minute ([ORISO-UserService#1115](https://github.com/OpenResilienceInitiative/ORISO-UserService/issues/1115), [ORISO-Frontend#2730](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2730)); es steht in D1, D7 und D9. Am 2026-12-23 vom Product Owner entschieden: Das Löschen eines Beratendenkontos wirkt sofort, mit einer Entscheidung zu jedem Gesprächskreis ([ORISO-Frontend#2974](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2974)); es steht in D10. Die Werte der Voreinstellungen (D7) sind Vorschläge und warten auf die rechtliche Prüfung.
- **Datum:** 2026-12-11 (Entscheidungen D1–D8); ergänzt am 2026-12-12 (die fünf Folgepunkte), am 2026-12-22 (jede Frist in den Einstellungen, D9) und am 2026-12-23 (Löschen eines Beratendenkontos, D10)
- **Entscheidungsverantwortlich:** Frank Gerhardt (Product Owner)
- **Ändert:** [ADR-044](ADR-044-finished-live-chats-read-only-archive-deleted-after-48-hours.md) Entscheidungen 2 und 3 (die festen 48 Stunden werden zum Live-Chat-Wert aus D7, Voreinstellung 48 h; der Dialog für Gäste zeigt den eingestellten Wert). ADR-044 Entscheidung 8 bleibt bestehen.
- **Bezug:** [ADR-044](ADR-044-finished-live-chats-read-only-archive-deleted-after-48-hours.md) (Live-Chat 48 h), [ADR-016](ADR-016-team-besprechung-side-room-hard-close-at-accept.md) (Archiv der Teambesprechung), [ADR-029 §4](ADR-029-direct-links-knock-first-admission-and-temporary-accounts.md) (Lebensdauer temporärer Konten), [ADR-042](ADR-042-appointment-data-retention-and-field-encryption.md) (Aufbewahrung von Terminen), DSFA §6.18
- **Issues und PRs:** [ORISO-Frontend#2974](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2974) (Sicherheitsfenster, Kundenanforderung vom 10. Dez.), [ORISO-Admin#1368](https://github.com/OpenResilienceInitiative/ORISO-Admin/issues/1368) (Protokoll-Tabs), [ORISO-Admin#1367](https://github.com/OpenResilienceInitiative/ORISO-Admin/issues/1367) (Änderungsverlauf), [ORISO-Frontend#2469](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2469) und [ORISO-Admin#1754](https://github.com/OpenResilienceInitiative/ORISO-Admin/issues/1754) (Anmeldung), Plan in [ORISO-Frontend#2926](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/2926#issuecomment-7623290669)

## Umsetzungsstand (23.12.2026)

Diese ADR hält Entscheidungen fest. Nicht alle sind umgesetzt. Punkte mit **(geplant / noch nicht umgesetzt)** beschreiben das Ziel, nicht das heutige Verhalten.

- In Prüfung, nicht gemergt: das Lesefenster und das Rückgängigmachen, wenn eine ratsuchende Person einen einzelnen Chat löscht ([ORISO-UserService#1936](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/1936)); die gespeicherten Löscheinstellungen mit ihrem Änderungsprotokoll ([ORISO-UserService#1941](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/1941)). Von den Werten je Chat-Art wirkt dort nur das Lesefenster der Mail Beratung.
- In Prüfung, nicht gemergt, darauf aufbauend: Sekunden, „sofort“ und „aus“ für die gespeicherten Fristen sowie die Aufbewahrung der Fallübergaben als gespeicherte Einstellung ([ORISO-UserService#1115](https://github.com/OpenResilienceInitiative/ORISO-UserService/issues/1115)).
- In Prüfung, nicht gemergt, darauf aufbauend: Beide Live-Chat-Werte aus D7 wirken ([ORISO-UserService#2012](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/2012)) und stehen in der Karte ([ORISO-Admin#1790](https://github.com/OpenResilienceInitiative/ORISO-Admin/pull/1790)). Bis sie gemergt sind, gelten die festen 48 h aus ADR-044 und feste 6 h für vergessene Chats.
- In Prüfung, nicht gemergt: das sofortige Löschen eines Beratendenkontos mit der Übernahme der Gesprächskreise, der Einstellung und dem Erhalt des Übergabeprotokolls ([ORISO-UserService#2025](https://github.com/OpenResilienceInitiative/ORISO-UserService/pull/2025)); der Dialog und das Feld der Einstellung folgen in ORISO-Admin. Bis beides installiert ist, gelten die 48 h der bisherigen Löschanfrage.
- Geplant / noch nicht umgesetzt:
  - Schreibschutz in Matrix (Power Levels); heute kann die beratende Person im Raum noch senden;
  - der Hinweis mit dem Enddatum für die beratende Person;
  - ein Fenster für Konto- und Chat-Löschung; die Kontolöschung nutzt weiter das feste `deletion.readOnlyWindow.hours` (48 h);
  - die Ansichten für Gäste zeigen den eingestellten Live-Chat-Wert; heute nennen ihre Texte 48 Stunden;
  - das Lesefenster für Gesprächskreis und Interne Gruppenchats; noch kein Löschweg erreicht es;
  - die Fristen, die laut D9 noch außerhalb der Einstellungen liegen.

## In einfachen Worten

In ORISO wird nichts mehr direkt gelöscht. Jede Löschung legt das Gespräch zuerst ins Archiv. Dort kann es nur gelesen werden und trägt ein Löschdatum. Ein einziger Job löscht es von dort und schreibt das Löschprotokoll. Löscht eine ratsuchende Person ihr Konto oder einen einzelnen Chat, kann die beratende Person ihn noch für eine einstellbare Zeit lesen (standardmäßig 14 Tage). So kann sie den Fall außerhalb von ORISO dokumentieren. Die ratsuchende Person erfährt die genaue Zeit, bevor sie bestätigt. Löschungen wegen Inaktivität oder nach Ablauf einer Aufbewahrungsfrist haben kein Lesefenster; sie erfolgen am Fälligkeitstag.

Löscht ein Admin eine beratende Person, ist das Konto sofort weg. Leitet die Person Gesprächskreise, entscheidet der Admin zuerst, wer jeden davon übernimmt oder dass er mitgelöscht wird.

Alle Löschregeln stehen in einer Karte „Löschen“ in den globalen Einstellungen, gegliedert in Konten, Chats nach Art, Archiv und Anmeldung. Zwei Voreinstellungen („DSGVO-konform“, „KDG-konform“) setzen alle Werte auf einmal, und jeder Wert lässt sich danach von Hand ändern. Jeder Wert zeigt, seit wann er gilt und wen eine Änderung betrifft. Jede Änderung wird protokolliert. Alle Protokoll-Tabs haben dieselbe Filterleiste und dieselben Spalten.

## Kontext

- Der Kunde (Daniel, 10. Dez. 2026, Staging) hat ein Konto einer ratsuchenden Person gelöscht. Der Chat der beratenden Person verschwand sofort, übrig blieb nur „Dieser Chat wurde gelöscht“ mit einer Schaltfläche „Archivieren“.
- Die Ursache liegt im Frontend, nicht im Backend. `DELETE /users/account` startet bereits ein Lesefenster (`deletion.readOnlyWindow.hours`, Standard 48, `READ_ONLY_SAFEGUARD`), und die Sitzungen bleiben bis zur nächtlichen endgültigen Löschung bestehen. Das Frontend blendet jede Sitzung aus, deren `user.deleted` wahr ist. Der Schreibschutz wird nirgends durchgesetzt: Die beratende Person bleibt im Matrix-Raum und könnte weiter schreiben.
- `DELETE /users/sessions/{id}` löscht einen einzelnen Chat sofort, ohne Fenster und ohne Archivschritt. Heute ruft keine Oberfläche für Ratsuchende diesen Endpunkt auf.
- Das Fenster ist eine Umgebungsvariable. Die übrigen Löschwerte sind auf vier Karten und zwei Dienste (UserService, TenantService) verteilt. Nur die Sitzungsrichtlinie und die Statistik-Einstellungen haben einen Änderungsverlauf. Auf einer Karte gilt „nur für neu angelegte Personen“, auf der nächsten eine andere Regel.
- Die Protokoll-Tabs unterscheiden sich: Nur Add-ons hat Datums- und Trägerfilter. Fallübergaben lief auf der antd-Tabelle und zeigt Logins, wo ein Anzeigename fehlt.

## Entscheidung

**D1 – Lesefenster, nachdem eine ratsuchende Person gelöscht hat.** Das Fenster ist von „sofort“ bis 30 Tage einstellbar, in ganzen Sekunden (D9). Es lässt sich nicht ausschalten, denn sonst würde die Löschung der ratsuchenden Person nie ausgeführt. Es gilt gleich für das Löschen des Kontos und für das Löschen eines einzelnen Chats **(geplant / noch nicht umgesetzt: die Kontolöschung nutzt weiter die festen 48 h)**. Während des Fensters kann die beratende Person lesen, aber nicht schreiben, bearbeiten oder antworten **(geplant / noch nicht umgesetzt: Durchsetzung in Matrix)**. Sie erhält einen Hinweis mit dem Enddatum **(geplant / noch nicht umgesetzt)**. Die ratsuchende Person sieht das wirksame Fenster vor und nach dem Bestätigen in einem Standarddialog (`M3Dialog`) („in 1 Minute“, „nach 14 Tagen“). Löscht eine ratsuchende Person ihr Konto, behält jedes Gespräch das Lesefenster seiner Chat-Art (D7); der Löschdialog nennt das längste dieser Fenster.

**D2 – Wen eine Änderung betrifft.** Eine Änderung an einer Einstellung, die Beratende, Admins oder andere Mitarbeitende betrifft, gilt sofort für alle. Eine Änderung an einer Einstellung, die Ratsuchende betrifft, gilt nur für das, was nach dem Speichern beginnt (neue Konten, neue Gespräche, neue Löschungen). Was bereits läuft, behält seinen Wert. Jeder Wert zeigt „Gilt seit … · sofort für Beratende“ oder „Gilt seit … · für neue Ratsuchende“. Das Fälligkeitsdatum einer Löschung steht fest, sobald sie beantragt wird. Wer die Löschung vor der Umstellung beantragt hat, behält deshalb die zugesagten 48 Stunden.

**D3 – Wiederherstellen aus dem Archiv.** Die zugewiesene beratende Person und die ratsuchende Person dürfen ein Gespräch aus dem Archiv zurückholen, solange das Konto der ratsuchenden Person besteht. Einen Chat, den die ratsuchende Person gelöscht hat, kann nur sie selbst zurücknehmen, und nur während des Fensters; die beratende Person kann ihn lesen, aber nicht wiederherstellen. Ist das Konto gelöscht, kann niemand das Gespräch wiederherstellen; der Versuch zeigt einen Fehlerdialog. Live-Chats behalten ADR-044 Entscheidung 8: Die beratende Person darf einen beendeten Live-Chat weiterhin aus dem Archiv holen, obwohl das Gastkonto schon gelöscht ist; er bleibt beendet und schreibgeschützt, und sein Löschdatum verschiebt sich nicht. Jedes andere Gespräch folgt **„Wiederherstellen setzt die Frist zurück“** (Frank, 11. Dez. 2026: „Beginnt neu“, wie es #1879 für das Archiv bereits tut): Das Wiederherstellen löscht das Löschdatum, und wird das Gespräch später erneut archiviert oder gelöscht, beginnt das volle Fenster ab diesem neuen Zeitpunkt, nicht ab dem Ende des ersten.

**D4 – Wer welches Protokoll sieht.** Die Plattform-Admin sieht jedes Protokoll. Eine Träger-Admin sieht Fallübergaben, Fallteilung, Inaktivität und Add-ons für den eigenen Träger. Eine Beratungsstellen-Admin sieht Fallübergaben und Fallteilung für die eigenen Beratungsstellen. Das Löschprotokoll ist nur für Plattform-Admins. Träger- und Beratungsstellen-Admins sehen die globalen Einstellungen und ihren Änderungsverlauf vollständig, denn die globalen Einstellungen gehören zu keinem Träger. So können sie die Regeln ihrer bzw. ihrem Datenschutzbeauftragten zeigen, aber nicht ändern: Werte ändert nur die Plattform-Admin.

**D5 – Anmeldezeile für Admins.** Die Anmeldeeinstellungen erhalten neben Ratsuchenden und Beratenden eine dritte Gruppe „Admins“. Sie hat eine eigene Leerlaufzeit (Standard 30 Minuten). „Angemeldet bleiben“ ist standardmäßig aus und erlaubt eingeschaltet 1–30 Tage.

**D6 – „Angemeldet bleiben“ widerrufen.** Ausschalten oder ein niedrigeres Maximum beendet längere Anmeldungen bei Beratenden und Admins sofort. Ratsuchende behalten ihre laufende Anmeldung, bis sie endet (D2).

**D7 – Werte je Chat-Art, mit Voreinstellungen.** Lesefenster und Aufbewahrung werden je Chat-Art eingestellt: Mail Beratung, Live Chat (Voreinstellung 48 h), Gesprächskreis und Interne Gruppenchats. Jede hat ein eigenes Feld mit vorausgewähltem Wert. Zwei Voreinstellungen setzen alle Werte auf einmal, und jeder Wert bleibt danach änderbar:

| Einstellung | DSGVO-konform | KDG-konform |
|---|---|---|
| Inaktive Konten: Ratsuchende / Beratende / andere Mitarbeitende | 12 / 12 / 12 Monate | 6 / 6 / 6 Monate |
| Registriert, nie geschrieben | 24 h | 24 h |
| Temporäre Gastkonten: nach dem Gespräch / höchstens / Chat ohne Aktivität | 15 min / 24 h / 30 Tage | 5 min / 12 h / 14 Tage |
| Mail Beratung: Lesefenster nach dem Löschen / archiviertes Gespräch löschen nach | 14 Tage / 12 Monate | 7 Tage / 6 Monate |
| Live Chat: vergessenen Chat beenden nach der Annahme / löschen nach dem Ende | 6 h / 48 h | 6 h / 24 h |
| Gesprächskreis: löschen nach dem letzten Termin / Lesefenster | 30 Tage / 14 Tage | 14 Tage / 7 Tage |
| Interne Gruppenchats: archivierte Besprechung löschen nach | 90 Tage | 30 Tage |
| Hinweis „Gelöschte:r Ratsuchende:r“ | 30 Tage | 14 Tage |
| Abgeschlossene Fallübergaben: löschen nach dem Erstellen | 12 Monate (365 Tage) | 12 Monate (365 Tage) |
| Abmeldung nach Inaktivität: Ratsuchende / Beratende / Admins | 30 / 30 / 30 min | 15 / 15 / 15 min |
| „Angemeldet bleiben“: Ratsuchende / Beratende / Admins | an, 30 Tage / an, 30 Tage / aus | an, 7 Tage / aus / aus |

Der Löschwert beim Live Chat ist die zugesagte Obergrenze: Spätestens dann ist der Chat gelöscht. Er gilt für jeden beendeten Live-Chat, auch wenn der Gast sein Konto behält ([ORISO-Admin#1366](https://github.com/OpenResilienceInitiative/ORISO-Admin/issues/1366)). Er reicht von „sofort“ bis 48 Stunden und lässt sich nicht ausschalten, weil die Ansichten für Gäste 48 Stunden zusagen; für einen längeren Wert müssen diese Ansichten zuerst den eingestellten Wert zeigen **(geplant / noch nicht umgesetzt)**.

Ein Live-Chat, den niemand beendet, würde nie gelöscht. Er endet deshalb von selbst nach einer Frist von 1 bis 24 Stunden, gerechnet ab der Annahme, auch wenn noch geschrieben wird. Auch das lässt sich nicht ausschalten.

Diese Werte sind Vorschläge. Die bzw. der Datenschutzbeauftragte und die Caritas prüfen sie, bevor eine Umgebung mit Daten echter Personen eine Voreinstellung nutzt.

**D8 – Aufbau.** Die globalen Einstellungen erhalten eine große Karte „Löschen“ nach dem Muster der Seite Funktionszugriff (`TileSections`): Abschnitte Konten, Chats nach Art, Archiv und Anmeldung, jede Unterkarte mit einer verständlichen Beschreibung, ihrem Wert, ihrer D2-Angabe und einem Link zu Details und Verlauf. Nur Storybook-Komponenten.

**D9 – Jede Frist ist eine Einstellung (entschieden am 2026-12-22).** Keine Aufbewahrungs- oder Löschfrist steht fest im Code oder in einer Umgebungsvariable. Jede ist ein Wert in der Karte „Löschen“, mit ihrem Verlauf im Konfigurationsprotokoll. Der Product Owner entscheidet einzelne Fristen nicht noch einmal; eine neue Funktion, die etwas löscht, bringt ihren Wert mit einem Standard in diese Karte und in die Tabelle aus D7.

- **Werte.** Eine Frist wird als ISO-8601-Dauer in ganzen Sekunden gespeichert, zum Beispiel `PT30S`, `PT48H` oder `P365D`. `PT0S` heißt „sofort“. `OFF` heißt „nie automatisch löschen“; das ist bei jeder Aufbewahrungsfrist und beim Hinweis erlaubt, aber nicht bei einem Lesefenster (D1) oder einem Live-Chat-Wert (D7).
- **Wie genau.** Die Jobs, die diese Werte anwenden, laufen jede Minute. „Sofort“ und „30 Sekunden“ heißen deshalb: mit dem nächsten Lauf, höchstens etwa eine Minute später.
- **Fallübergaben.** Abgeschlossene Anfragen und Übergaben werden 12 Monate (365 Tage) nach dem Erstellen gelöscht. Was noch einen Ablauf steuert, bleibt: eine offene Entscheidung, ein laufender Mitzugriff, eine Übergabe, die zurückgeholt werden kann, eine wartende Reparatur. Das ersetzt `CASE_HANDOVER_RETENTION_DAYS`; der Wert war standardmäßig aus. Die Freigabe der Frist durch die bzw. den Datenschutzbeauftragten ist noch offen. Die DSFA (§6.13) nennt sechs Monate als verbindliche Untergrenze für dieses Protokoll; die Karte nimmt auch kürzere Werte an, darunter zu gehen verantwortet also der Betreiber.
- **Noch außerhalb der Einstellungen (geplant / noch nicht umgesetzt).** In-App-Benachrichtigungen (90 Tage nach dem Lesen, höchstens 365 Tage), Anrufbeobachtungen und Anrufbindungen (30 Tage), Nachrichtenstatistik (731 Tage), die 48 h, die eine Kontolöschung noch wartet (bei Ratsuchenden, bis D1 umgesetzt ist, bei Mitarbeitenden in den Fällen aus D10), und das Archiv der Teambesprechung (90 Tage) sind, neben anderen, noch Umgebungswerte. Sie wandern mit denselben drei Arten von Werten in die Karte.

**D10 – Löschen eines Beratendenkontos (entschieden am 2026-12-23).** Löscht ein Admin eine beratende Person, wird das Konto sofort gesperrt und ist mit dem nächsten Lauf weg, etwa eine Minute später. Es gibt keine Frist zum Abbrechen. Die beendeten Live-Chats der Person gehen mit; diesen Verlust nimmt der Product Owner in Kauf.

- **Eine Entscheidung zu jedem Gesprächskreis.** Leitet die Person Gesprächskreise, zählt der Löschdialog sie auf und fragt zu jedem: Eine Kollegin oder ein Kollege übernimmt ihn, oder er wird mit dem Konto gelöscht. Der Server löscht nur dann sofort, wenn die Anfrage genau zu den Gesprächskreisen eine Entscheidung nennt, die der Person in diesem Moment gehören. Sonst geschieht nichts, und der Dialog fragt erneut. Die bisherige Löschanfrage nennt keine Gesprächskreise und behält deshalb ihre 48 Stunden. So löscht keine Mischung alter und neuer Versionen einen Gesprächskreis sofort und ohne Dialog.
- **Die Einstellung** „Kontolöschung · Beratende“ steht in der Karte „Löschen“ (`deletion.staffAccount.circles`): *Übernahme erforderlich* (Gesprächskreise lassen sich so nicht löschen), *Übernahme vorgeschlagen* (Standard) oder *immer löschen* (der Dialog nennt trotzdem die Gesprächskreise, die mitgehen). Der Server setzt sie durch. Sie gehört nicht zu den Voreinstellungen.
- **Wer übernehmen kann:** aktive Beratende einer Beratungsstelle, zu der der Gesprächskreis gehört, beim selben Träger. Ein Beratungsstellen-Admin kann nur aus den eigenen Beratungsstellen wählen. Zuerst wird der löschende Admin vorgeschlagen, wenn er dort selbst berät; danach, wer den Gesprächskreis schon moderiert.
- **Was übergeht:** der Gesprächskreis, alle seine Termine, die Leitung und die Rechte im Chatraum. Lehnt der Chat-Server ab, wird niemand gelöscht, und schon vergebene Rechte werden zurückgenommen. Ältere verschlüsselte Nachrichten kann die neue Leitung nur lesen, wenn sie vorher schon Mitglied war.
- **Was vom Konto bleibt.** Nebenräume von Supervisionen in Fällen, die mitgelöscht werden, werden entfernt, sobald die Löschung gespeichert ist; schlägt das fehl, wird es wiederholt. Das Protokoll der Fallübergaben behält seine eigene Aufbewahrungsfrist (D9); die gelöschte Person steht dort nur noch als reine Kennung. Ein Gesprächskreis, der schon gelöscht wurde und noch im Lesefenster ist, behält sein Datum; so lange bleiben auch die Daten des gesperrten Kontos.
- **Niemand sonst entscheidet.** Beratende können ihr eigenes Konto nicht löschen; das macht ein Admin mit demselben Dialog und derselben Einstellung. Inaktivität sperrt Mitarbeitende nur, so verliert kein Gesprächskreis seine Leitung. Das Löschen eines ganzen Trägers oder einer Beratungsstelle behält vorerst die 48 Stunden; ob auch das sofort wirken soll, ist offen.

**Archivprinzip (aus der Anforderung, Teil jeder Entscheidung oben).** Jede Löschung läuft über das Archiv, auch wenn das Fenster „sofort“ ist. Im Archiv ist das Gespräch für alle schreibgeschützt. Ein einziger Job löscht aus dem Archiv, wenn das Datum fällig ist, und schreibt das Löschprotokoll. Löschungen wegen Inaktivität oder nach Ablauf einer Aufbewahrungsfrist überspringen das Lesefenster: Sie durchlaufen kein Archivfenster, sondern erfolgen am Fälligkeitstag, denn nach dem Fälligkeitstag darf kein zusätzliches Fenster beginnen (DSFA §6.18.1). Die andere Ausnahme ist das Löschen eines Beratendenkontos (D10): Gesprächskreise, die mitgelöscht werden, durchlaufen das Archiv nicht.

**Protokollmuster.** Jeder Protokoll-Tab nutzt dieselbe Filterleiste (Von/Bis, Träger, Beratungsstelle, Art, Zurücksetzen), die Storybook-`DataTable` und, wo sinnvoll, dieselben Spalten: Zeit, Träger, Beratungsstelle, wer, betroffene Person, Änderung. Personen erscheinen mit Anzeigenamen, nie mit Login oder E-Mail. Jede Änderung an einer globalen Einstellung wird mit wer, wann und alt → neu protokolliert. Fallübergaben und Fallteilung bleiben getrennte Tabs: Der erste protokolliert Übergabeanfragen je Fall, der zweite die Änderung des Fallteilungsmodells einer Beratungsstelle.

## Betrachtete Optionen

- **D1:** standardmäßig 48 Stunden (verworfen: zu kurz für die Dokumentation), oder verschiedene Fenster für Konto- und Chat-Löschung (verworfen: schwerer zu erklären).
- **D2:** „nur neu angelegte Personen“ für alles (verworfen: eine Änderung braucht Monate, bis sie wirkt); alle sofort (verworfen: bricht, was Ratsuchenden zugesagt wurde).
- **D3:** nur die beratende Person stellt wieder her (verworfen: würde den Löschwunsch der ratsuchenden Person übergehen); niemand stellt wieder her (verworfen: kein Rückgängigmachen nach einem Fehler).
- **D6:** sofort für jede Gruppe (für Ratsuchende nach D2 verworfen); nie für laufende Anmeldungen (verworfen: ein Sicherheitsschalter muss wirken).
- **D7:** ein Fenster für jede Chat-Art (verworfen: der Product Owner will jede Art einzeln einstellen können).
- **D9:** ganze Minuten als kleinster Schritt (verworfen: der Product Owner will eine halbe Minute und „sofort“); 0 für „aus“, wie bei den Umgebungsvariablen (verworfen: 0 hieße dann „sofort löschen“ und zugleich „nie löschen“).
- **D10:** die 48 Stunden mit Abbrechen behalten (verworfen: der Product Owner will, dass das Konto sofort weg ist); Gesprächskreise ohne Nachfrage löschen (als Standard verworfen: Teilnehmende verlören ihre Gruppe, weil das Personal wechselt); Gesprächskreise automatisch übergeben (nicht gewählt: Der Admin bestätigt, wer die Gruppe leitet).

## Folgen

- Die Daten der ratsuchenden Person bleiben länger als heute (standardmäßig 14 Tage statt 48 Stunden). DSFA §6.18 und der Löschdialog ändern sich mit der Umsetzung.
- Der Schreibschutz während des Fensters wird in Matrix durchgesetzt (Power Levels), nicht nur in der Oberfläche **(geplant / noch nicht umgesetzt)**.
- Das Löschen eines einzelnen Chats wird für die ratsuchende Person während des Fensters umkehrbar.
- Werte wandern aus Umgebungsvariablen in gespeicherte Einstellungen mit Verlauf; die Dienste lesen sie zur Laufzeit.
- Der Widerruf von „Angemeldet bleiben“ braucht Keycloak, um Sitzungen je Gruppe zu beenden, und die Realm-Grenzen müssen den höchsten eingestellten Wert erlauben.

## Wie wir es prüfen

- UserService: Tests für Beginn und Ende des Fensters je Chat-Art, ein Konto mit Chats verschiedener Art (jedes Gespräch behält sein Fenster, der Dialog nennt das längste), kein Lesefenster bei Löschungen wegen Inaktivität oder Aufbewahrungsfrist, durchgesetzten Schreibschutz (kein Senden, kein Bearbeiten), Löschen nur aus dem Archiv, Rücknahme durch die ratsuchende Person, das volle Fenster erneut nach einer Wiederherstellung und einer neuen Löschung, `409` beim Wiederherstellen nach Kontolöschung, das Löschen einer beratenden Person mit jeder der drei Regeln, zwei solche Löschungen gleichzeitig, das Zurücknehmen nach einem abgelehnten Chatraum, das erhaltene Übergabeprotokoll (D10), den D2-Stand (eine vor der Umstellung beantragte Löschung behält 48 Stunden) und das Änderungsprotokoll.
- Frontend: Stories für die Leseansicht der beratenden Person mit Enddatum, die Dialoge der ratsuchenden Person mit dem wirksamen Fenster und den Fehlerdialog beim Wiederherstellen.
- Admin: Stories für die Karte „Löschen“ (Voreinstellungen, D2-Angaben, nur lesend für Nicht-Plattform-Admins), für den Löschdialog für Beratende (jede Regel, niemand kann übernehmen, ein Fehler) und für jeden Protokoll-Tab mit der gemeinsamen Filterleiste.
- Auf Dev: Eine ratsuchende Person löscht ihr Konto mit einem Fenster von 1 Minute. Die beratende Person liest den Chat, kann nicht schreiben und sieht ihn nach dem Fenster verschwinden.
- Auf Dev: Ein Admin löscht eine beratende Person, die einen Gesprächskreis leitet, und wählt eine Kollegin oder einen Kollegen. Die erste Anmeldung ist sofort gesperrt, und die gewählte Person öffnet und moderiert den Gesprächskreis.
