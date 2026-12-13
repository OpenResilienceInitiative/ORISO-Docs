# ADR-027 — Aufgabenidentitäten nach Szenario C und native Berechtigungsgrenzen

**Status:** Vorgeschlagen; die technische Freigabe und die Umstellung in Produktion stehen noch aus. **Aktualisiert:** 2026-10-14.
**Verantwortlich für die Lieferung:** Frank Gerhardt (Storypapst). **Technische Prüfung:** Hassan Saeed und Shazia Kausar.
**Geltungsbereich:** Keycloak, UserService, TenantService, AgencyService, ConsultingTypeService und Helm.
**Lieferung:** [Helm367](https://github.com/OpenResilienceInitiative/ORISO-Helm/issues/367), [C-Koordination423](https://github.com/OpenResilienceInitiative/ORISO-Helm/issues/423), [Docs175](https://github.com/OpenResilienceInitiative/ORISO-Docs/issues/175).

## Aktuelle Entscheidung: Szenario C

Hassan und Shazia haben am 9. Oktober 2026 Szenario C gewählt: fünf gruppierte automatische Identitäten, Empfängerprüfungen in ORISO und native Keycloak-Kontoberechtigungen dort, wo der Spike die nötigen Grenzen nachweist. Der frühere Vorschlag mit vierzehn Identitäten und einem Konto-Provider weiter unten ist als Implementierungsziel abgelöst. Alle 38 Story-IDs und ihre Historie bleiben im Lieferprotokoll erhalten. C ändert die Klauseln zur Isolation der Zugangsdaten von US17 und US21 wie unten festgehalten; Kontoeigentum, Wiederherstellung, Grenzen für Mandant, Ziel und Mensch, Prüfungen von Einladung und Reservierung sowie die Mail-Abnahme bleiben erforderlich.

Der Config Wizard läuft weiterhin über eine Einladung, bevor das fertige Konto der eingeladenen Person existiert. Seine Backend-Operationen gehören der Setup-Identität. Die spätere menschliche Rolle ergibt sich aus der Einladung; eine gruppierte automatische Identität ist keine neue Administratorrolle für die Person, die das Setup abschließt.

| Automatische Identität | Zuständigkeiten |
| --- | --- |
| Setup | Config Wizard, Zuteilung und Bereinigung von Einladungsreservierungen, kontrollierter Import von Beratern |
| Kontoerstellung | Erstmalige Bereitstellung gewöhnlicher Konten und deren eigene unvollendete Versuche |
| Kontoverwaltung | Autorisierte Pflege bestehender Konten, Verwaltung des zweiten Faktors, ausdrücklich beibehaltene Sitzungskompatibilität |
| Mail | Zustellung, Versand von Benachrichtigungen und eine nachgewiesene, begrenzte SMTP-Steueroperation |
| Laufzeit | Lesen von Richtlinien, Matrix-Operationen, Terminsynchronisation und Bereinigung von Teilnehmenden |

Fünf Bindungen von Zugangsdaten bedeuten nicht fünf generische Berechtigungsprüfungen. Die Zwecke der Operationen bleiben ausdrücklich, mit denselben Prüfungen von auslösendem Menschen, Mandant, Ziel, Einladung und Reservierung. Wirksame Rollen, Audiences, Client, Service-Account-Subjekt und verbotene geerbte Berechtigungen müssen bei jedem Empfänger geprüft werden. Identische Zugangsdaten sind nur für Zwecke gültig, die demselben Akteur zugeordnet sind; Kollisionen zwischen Akteuren lassen den Start fehlschlagen.

## Änderungen durch C an der Isolation der Zugangsdaten

Die gewählte Gruppierung ändert, was ein Zugangsdatum kann. Ein Zweck-Claim und eine operationsspezifische Empfängerprüfung schaffen kein weiteres Zugangsdatum und isolieren keinen Code, der das gemeinsame Zugangsdatum hält.

| Ursprüngliche Story | Änderung durch C | Beibehaltene Garantien und offener Nachweis |
| --- | --- | --- |
| US17: Das Zugangsdatum für den zweiten Faktor hat keine allgemeine Kontoverwaltungsbefugnis | OTP teilt ACCOUNT_ADMIN mit erlaubter Pflege/Löschung und Sitzungskompatibilität. Die wörtliche Isolation eines reinen OTP-Zugangsdatums ist abgelöst; sie darf nicht als bestandene C-Garantie gemeldet werden. | SETUP, ACCOUNT_CREATE, MAIL und RUNTIME bleiben OTP- und Kontoverwaltungsbefugnisse außerhalb ihrer erklärten Zuständigkeiten verwehrt. Erlaubte Konto-, Mensch- und Zielprüfungen bleiben erforderlich. Der genaue Nachweis von Empfängerzweck und Ziel für OTP sowie native Grenzen der Pflege sind OFFEN. |
| US21: Der Leser von Präferenzen erhält keine Senderechte | Lesen von Präferenzen und Zustellung teilen sich MAIL. Das MAIL-Zugangsdatum hält absichtlich beide Fähigkeiten; die wörtliche Isolation eines reinen Lese-Zugangsdatums ist abgelöst. | Präferenzprojektionen bleiben minimal, Prüfungen von Mandant, Empfänger und Ziel bleiben bestehen, und die Befugnis zum Lesen von Präferenzen allein ist keine Zustellberechtigung. Die Durchsetzung des Operationszwecks und der koordinierte Nachweis für MAIL-Aufrufer und -Empfänger sind OFFEN. |

Alle 38 IDs bleiben nachvollziehbar; diese beiden geänderten Klauseln heben die übrigen Sicherheits- oder Ablaufergebnisse nicht auf. Die Trennung von SMTP und Zustellung aus US22 ist ebenfalls eine ungelöste Produktionsgrenze: Der Vorschlag lehnt eine Steueranfrage ab, die nur ein Bearer-Token trägt, aber ein mitgehosteter Prozess, der MAIL-Zugangsdaten und den gemeinsamen Kontextschlüssel hält, kann begrenztes SMTP autorisieren. Eine ausdrückliche Annahme des Vertrauens in den gemeinsamen Prozess, der Nachweis des Empfängerzwecks und die Abnahme vom Quellcode bis zum Live-System bleiben OFFEN. Die angenommene Wahl von fünf Akteuren wird nicht wieder geöffnet, und es werden kein zusätzlicher Akteur, kein zusätzlicher Signaturschlüssel und kein verworfener Konto-Provider eingeführt.

## Native Kontorichtlinie und menschliche Gruppen

Der native Spike zeigt, dass gewöhnliche Kontoerstellung und -pflege über Rollengruppen begrenzt werden können. Direkte Rollenzuordnung ist kein Ersatz: Der Spike hat gezeigt, dass die Befugnis zur Rollenzuordnung geschützte Benutzer erreicht. Native Verwaltungsabkürzungen umgehen das Gruppenmodell.

Bestehende menschliche Rollen müssen in genau eine ausdrücklich geprüfte kombinierte Gruppe pro exakter Kontoart migriert werden, wobei wirksame Realm- und Client-Rollen erhalten bleiben. Unbekannte Kombinationen und technische Prinzipale werden gemeldet und nicht angetastet. Gewöhnliche Kombinationen für Administratoren von Beratungsstellen dürfen gewöhnliche Gruppen menschlicher Rollen verwenden, wie in 424 festgelegt. Plattform- und Träger-Administratoren bleiben geschützt. Gruppenmigration und Aktivierung der Richtlinie sind getrennte Änderungen; ein Opt-in-Migrationswerkzeug schaltet niemals die native Durchsetzung ein.

**Für Entwickler — Vertrag für native Gruppen und Berechtigungen:**
```text
/pending-provisioning
/human-roles/<explicit combined kind>
/protected-admins/<explicit protected kind>
Groups-only FGAP; no global Users/Roles permission shortcut.
Runtime actors: no manage-users, view-users, realm-admin or manage-realm.
Creation commit via group join; pending cleanup belongs to account-admin.
Unknown mappings: report, do not guess. Dry-run: no receiver mutation.
```

Die sechs Garantien des nativen Spikes sind isolierte Nachweise beim Empfänger, kein vollständiger Nachweis des Produktionslebenszyklus. Der native Gruppenbeitritt entzieht dem Erstellungsakteur den Zugriff. Die Aktivierung deaktivierter ausstehender Konten, unsichere HTTP-Ergebnisse, dauerhaftes Fencing von Versuchen und Wiederholungen, nachdem ein unabhängiger Administrator das Konto deaktiviert hat, müssen nachgewiesen werden, bevor der Adapter für das Erstellungsjournal ersetzt wird. Die Bereitstellung geschützter Plattform- und Träger-Einladungen braucht außerdem einen ausdrücklichen privilegierten Eigentümer und Ablauf; gewöhnliche Akteure dürfen die Zuweisung geschützter Rollen nicht nur deshalb erhalten, um das Setup abzuschließen.

## Native SMTP-Lücke und begrenzte Alternative

Der neue [native SMTP-Nachweis](https://github.com/OpenResilienceInitiative/ORISO-Helm/pull/430) zeigt, dass die native Realm-Verwaltung SMTP zusammen mit fachfremden Einstellungen annimmt. Bei aktivierter nativer feingranularer Administration kann dieselbe Berechtigung den Berechtigungsspeicher bearbeiten und sich selbst Benutzerverwaltungszugriff gewähren. Gewöhnliche Mail-Aufrufer dürfen sie nicht erhalten.

**Für Entwickler — tatsächliche Nachweise mit isoliertem Keycloak 26.6.3:**
```text
Six methods, zero skips; tests/keycloak_native_smtp_permissions_test.py.
SMTP, unrelated and mixed realm updates:204 with manage-realm.
FGAP self-grant:policy201 + Users/manage permission201, user update204.
Ordinary mail and foreign realm administration:403.
Realms/SMTP fine-grained permission resource types:400.
These passing characterization tests prove a blocking native capability gap.
```

Ein kleiner eigenständiger Empfänger nur für SMTP wird als nicht aktivierter Vorschlag unter 57/53 vorbereitet. Er würde nur die begrenzte SMTP-Darstellung, den exakten Mail-Akteur und den zweckgebundenen Kontext validieren; ein gewöhnliches Mail-Bearer-Token allein würde die Steueroperation nicht autorisieren. Er fügt keinen Konto-Provider hinzu. Seine positiven Tests an der Empfangsgrenze und eine ausdrückliche technische Freigabe sind erforderlich, bevor er für die Produktion paketiert wird oder Zugangsdaten gruppiert werden.

Das derzeitige isolierte SMTP-Steuerzugangsdatum beizubehalten, ist der sichere bestehende Zustand. Es ist eine ausdrückliche vorübergehende Ausnahme von genau fünf Akteuren, kein verdeckt angenommener sechster Akteur. Das Team muss vor der Mail-Umstellung eine nachgewiesene begrenzte Grenze wählen oder eine angenommene Ausnahme festhalten.

## Ursprungskontext und verbleibendes Vertrauen

C verwendet einen verwalteten Kontextschlüssel für dienstübergreifende Nachweise, mit ausdrücklicher Bindung an Zweck, Operation, Akteur, Mandant, Ziel und die vollständige Nutzlast. Java-Autorisierung im selben Prozess darf nach den Domänenprüfungen einen typisierten Ursprungskontext verwenden; unsignierte HTTP-Claims zwischen Diensten können den Nachweis beim Empfänger nicht ersetzen. Das frühere Design mit vier Schlüsseln ist historisch.

Ein Prozess, der mehrere Akteur-Zugangsdaten und den Kontextschlüssel hält, gewinnt durch Rollennamen keine Prozessisolation. Ein kompromittierter Prozess kann die Befugnisse nutzen, die er legitim hält. Dieses verbleibende Vertrauen sowie die Grenzen bei Kontext-Replay und Idempotenz erfordern eine ausdrückliche technische Prüfung; grüne Unit-Tests schließen sie nicht.

Die angenommene [ADR-013-Entscheidung zu OTP](ADR-013-2fa-via-vendored-otp-config-spi.md) bleibt in Kraft. Native Tests zum Löschen von Zugangsdaten weisen nicht nach, dass die bestehenden eigenen OTP-Endpunkte für Einrichtung und Verifizierung auf das Ziel beschränkt sind. Der Sitzungsaustausch behält seine gesondert festgehaltene Kompatibilitätseinschränkung; C führt keinen neuen Sitzungsaussteller und keine Impersonation-Berechtigung ein.

## Aktivierungs-Gates und Migrationsreihenfolge

1. Die Bedingungen für native Konten annehmen und SMTP, die Bereitstellung geschützter Administratoren und die native Wiederherstellung klären.
2. Exakte menschliche Gruppen auf einer Realm-Kopie anlegen und migrieren; Verhalten bei frischem, bestehendem und zweimaligem Lauf verifizieren.
3. Die native Richtlinie mit kompatiblen Empfängern laden und abgleichen; erlaubte und abgelehnte Operationen mit echten Tokens nachweisen.
4. Die fünf Aufrufer erst anbinden, wenn ihre Verträge bereit sind; tatsächlich bereitgestellte Revisionen und jede beibehaltene Benutzerreise verifizieren.
5. Alte Berechtigungen und Secrets erst nach dem Nachweis zu externen Verbrauchern und offenen Reservierungen stilllegen; Nachweise zu Quellcode, Review, Merge, Bereitstellung, Browser und empfangenen E-Mails getrennt halten.

Diese ADR bleibt im Status Vorgeschlagen, bis Hassan und Shazia die technische Freigabe festhalten. Die Vorbereitung des Quellcodes und ein Entwurfs-PR genehmigen weder die neuen Bedingungen noch aktivieren sie Berechtigungen in Produktion.

## Historische Aufzeichnung zu Option D — abgelöstes Implementierungsziel

Die folgende ursprüngliche Aufzeichnung bleibt zur Nachvollziehbarkeit erhalten. Ihre vierzehn Akteure, der Konto-Befehls-Provider, die vier Schlüssel und die Wire-Endpunkte sind für Szenario C nicht maßgeblich. Ihre Sicherheits- und Wiederherstellungsergebnisse benennen weiterhin beibehaltene Anforderungen, wo C noch keinen gleichwertigen Nachweis erbracht hat.

# ADR-027 — Eingeschränkte Aufgabenidentitäten und Keycloak-Befehle

**Status:** Vorgeschlagen, ausstehende menschliche technische Prüfung. **Datum:** 2026-10-07.
**Verantwortlich für die Lieferung:** Frank Gerhardt (Storypapst). Die technische Freigabe wird bei den aktiven Prüfenden für Backend und Bereitstellung angefragt; dieses Dokument beansprucht nicht deren Freigabe.
**Geltungsbereich:** Keycloak, UserService, TenantService, AgencyService, ConsultingTypeService und Helm.
**Lieferung:** [Helm #367](https://github.com/OpenResilienceInitiative/ORISO-Helm/issues/367), [Docs #175](https://github.com/OpenResilienceInitiative/ORISO-Docs/issues/175).

## Kontext

Der Config Wizard für Einladungen läuft, bevor das Konto der eingeladenen Person existiert. Seine Backend-Setup-Aufrufe verwenden dieselben technischen Zugangsdaten wie fachfremde automatische Aufgaben. Der menschliche Zugang zum Wizard bleibt einladungsbasiert; der bedienenden Person eine neue persönliche Administratorrolle zuzuweisen, würde diese bestehenden automatischen Aufrufe nicht autorisieren.

Der Benutzer hat eine eigene Config-Wizard-Rolle und getrennte automatische Identitäten für andere Aufgaben angefordert. Die angenommene Aufteilung der Zuständigkeiten umfasst Kontobereitstellung, Pflege/Löschung und Verwaltung des zweiten Faktors. Jede Aufgabe braucht eine durchsetzbare Grenze an ihrer empfangenden Operation.

Im auf den Quellcode festgelegten Keycloak 26.6.3 prüft der übliche native Pfad zur Benutzererstellung die globale Manage-Berechtigung, mit einer gesonderten Ausnahme für die Erstellung von Gruppenmitgliedern. Natives Aktualisieren und Löschen von Benutzern prüft die Manage-Berechtigung für den Zielbenutzer. Die feingranulare Administration stellt außerdem getrennte Berechtigungen für Passwortrücksetzung, Rollenzuordnung und Gruppenmitgliedschaft bereit; sie ist nicht gleichbedeutend damit, jeder Kontoidentität die breite Rolle manage-users zuzuweisen.

Es wurde keine vollständige native feingranulare Richtlinie gegen die kombinierten Anforderungen dieser Spezifikation nachgewiesen: anfängliche Feld- und Rollengrenzen, ursprüngliches Erstellungseigentum, Deaktivierung bis zum Commit, sich gegenseitig ausschließender Commit und Kompensation, Wiederherstellung nach Absturz, Autorisierung der Ursprungsdomäne und Aktualisierungen nur der SMTP-Revision. manage-users allein zuzuweisen, liefert diese Garantien nicht. Der Befehls-Provider unten ist die vorgeschlagene Durchsetzungsgrenze; diese Untersuchung stellt nicht fest, dass jede native oder hybride Alternative unmöglich ist.

Die bestehende angenommene [Entscheidung zum OTP-Provider](ADR-013-2fa-via-vendored-otp-config-spi.md) legt das eigene Keycloak-Image und die begrenzte OTP-API fest. Sie genehmigt diese zusätzlichen Konto- und SMTP-Befehle nicht. Diese ADR hält diesen zusätzlichen Vorschlag ausdrücklich fest.

## Vorgeschlagene Entscheidung

Für tatsächliche automatische Zuständigkeiten werden getrennte vertrauliche Client-Credentials-Konten verwendet. Interaktive und Passwort-Grants sowie Full Scopes werden deaktiviert. Jedes Konto erhält nur seine ausdrücklichen Operationsfähigkeiten, Audiences und Aufruferbindungen. Laufzeitakteure erhalten weder allumfassende technische noch Standard-Benutzer- oder Realm-Administration als Abkürzung. Die Bereitstellungsadministration bleibt getrennt.

Im bestehenden eigenen Keycloak-Build wird ein kleiner Befehls-Provider hinzugefügt, getrennt vom OTP-Modul. Er stellt eine vollständige atomare Kontobereitstellung, begrenzte Pflege- und Lesebefehle sowie eine reine SMTP-Synchronisation bereit. Eine gemeinsame Authentifizierungsgrenze prüft die Gültigkeit des Tokens, die erwartete Audience, den exakt konfigurierten Client und dessen tatsächliches Service-Account-Subjekt sowie die direkt zugewiesene Operationsrolle. OTP verwendet nur seine eigene gebundene Identität.

Die Bereitstellungsidentität kann bestehende Konten nicht pflegen oder löschen. Sie darf nur ihren eigenen unvollendeten Erstellungsversuch kompensieren, mithilfe einer dauerhaften Bindung von Konto, Versuch und Eigentümer sowie einer kryptografischen Quittung. Commit und Kompensation sind sich gegenseitig ausschließende transaktionale Übergänge; abgeschlossene und kompensierte Versuche behalten Tombstones, sodass Wiederholungen kein anderes Konto beanspruchen oder löschen können.

Vorläufige Konten bleiben bis zum ersten gültigen eigenen Commit deaktiviert. Die Wiederholung eines abgeschlossenen Commits kann ein später deaktiviertes Konto nicht reaktivieren. Ein dauerhafter Wiederherstellungsanspruch gibt dem ursprünglichen Bereitsteller nur seine verlorene Quittung und schließt den vorherigen aktiven Aufrufer per Fencing aus; wurde keine Erstellung committet, verhindert ein Abbruch-Tombstone eine verspätete Erstellung. Die Wiederherstellung prüft die ursprüngliche Kontoart, den Mandanten, die anfänglichen Rollen und den Autorisierungsursprung. Sie fügt keine allgemeine Such- oder Löschbefugnis hinzu. UserService verwendet sein dauerhaftes Erstellungsjournal und Ausführungs-Fencing, um die lokale Wiederherstellung nach einem Absturz automatisch abzuschließen; der Provider leitet den Abschluss in der Domäne nicht selbst ab.

UserService ist zuständig für die Autorisierung von Einladung, menschlicher Berechtigung und Lebenszyklus. Seine ausdrücklichen Ports stellen kurzlebige signierte Capabilities erst nach diesen bestehenden Prüfungen aus. Kontobefehle verlangen zusätzlich diese Capability, gebunden an Operation, Ziel, Mandant, erlaubte Rollen, aufrufende Aufgabe und die gesamte begrenzte Nutzlast. Ein Aufgaben-Bearer-Token plus ein unsignierter behaupteter Akteur oder Mandant beweist niemals die ursprüngliche Autorisierung.

Für Bereitstellung und Pflege werden getrennte verwaltete Schlüssel zum Signieren des Ursprungs verwendet, verschieden von den Client-Secrets der Aufgaben. Die Schlüssel sind verpflichtend, bleiben über Neustarts hinweg erhalten und erscheinen nicht in Protokollen oder Artefakten. Provider-Richtlinien beschränken die unterstützten Ursprungsarten, Felder, Rollen und Zieltypen. Von Menschen ausgelöste Richtlinienschreibvorgänge leiten weiterhin das tatsächliche Token des Menschen weiter, wo das der empfangende Vertrag ist.

Die gemeinsame API und die Migrationsmatrix stehen im [Vertrag für Aufgabenidentitäten](../contracts/technical-task-identities.md). Änderungen an diesem Vertrag müssen über Provider, Aufrufer und Chart hinweg koordiniert bleiben; er ist kein generischer Tunnel zur Admin-API.

## Betrachtete Alternativen

- Native Verwaltungsrollen und feingranulare Richtlinien: manage-users allein zuzuweisen, lässt eine breite Befugnis zum Aktualisieren und Löschen übrig. Ein engeres natives oder hybrides Design bleibt eine Alternative für die technische Prüfung, wenn seine vollständige Richtlinie gegen dieselben geforderten Garantien nachgewiesen wird; eine solche Eignung wurde hier nicht nachgewiesen.
- Unabhängiger allgemeiner Broker: von dieser Spezifikation nicht gewählt; er führt eine weitere Laufzeit und eine weitere Grenze für Zugangsdaten ein.
- Provider, der beliebige Admin-API-Darstellungen annimmt: abgelehnt, weil er allgemeine Administration unter einer anderen Route nachbildet.
- Menschliche Wizard-Rolle: passt nicht zum bestehenden Einladungs-Setup vor Kontoerstellung.

## Folgen und Verifizierung

Wir übernehmen einen weiteren kleinen Provider und dessen Speichermigration. Keycloak-Upgrades müssen native Validierung, Zugangsdaten, Events und Transaktionen erhalten und die HTTP-Berechtigungsmatrix mit echten Tokens erneut ausführen. Die Rotation von Quittungen und Schlüsseln muss die gültige Wiederherstellung offener Versuche erhalten oder diese Versuche vorher abarbeiten; Schlüssel ohne diesen Betriebsschritt zu rotieren, ist unsicher.

Ein Prozess darf legitim mehrere Aufgaben-Zugangsdaten halten. Die Rollenaufteilung beschränkt, was jedes Zugangsdatum kann, schafft aber keine Prozessisolation. Prüfungen von Aufrufer, Mandant, Einladung, Reservierung und Konto pro Operation bleiben notwendig.

Der Abgleich bei Installation und bei Upgrade bestehender Realms muss wiederholt zu exakten Zuordnungen von Client, Rolle und Scope konvergieren. Breite alte Zuordnungen werden erst entfernt, nachdem der entsprechende Aufrufer migriert ist und die wirksamen bereitgestellten Zuordnungen sowie verbleibende Verbraucher verifiziert sind. Unbekannte Alt-Verbraucher von Mail blockieren die betroffene Stilllegung; sie rechtfertigen keine Ausweitung generischer technischer Berechtigungen. Eine standardmäßig ausgeschaltete, ausdrücklich konfigurierte Brücke für den alten OTP-Service-Account erhält den alten OTP-Aufrufer nur während des koordinierten Rollouts von Empfänger, Client und Aufrufer. Sie prüft das exakte Client-Eigentum und den bestehenden eingeschränkten OTP-Vertrag, gewährt keine zusätzliche native Administration und muss vor der Stilllegung des Altbestands deaktiviert werden.

Quellcode-Tests, CI, Review, Merge, Image-Bereitstellung, Browser-Abnahme und Nachweise empfangener E-Mails sind getrennte Gates. Diese vorgeschlagene ADR und ein offener PR stellen weder eine Bereitstellung noch eine Abnahme dar.

## Lebenszyklus und Freigabe

Die Implementierung ist ein prüfbarer Vorschlag unter der veröffentlichten Spezifikation. Der Status wird erst auf Angenommen geändert, wenn die technischen Prüfenden die zusätzliche Provider-Entscheidung freigeben und das freigebende Review festgehalten ist. ADR-013 bleibt für OTP angenommen; dieses Dokument ersetzt sie nicht.

## Quellennachweise

Die Untersuchung verwendete am 2026-10-07 frische Dev-Quellen und die exakten Upstream-Dateien [UsersResource](https://github.com/keycloak/keycloak/blob/26.6.3/services/src/main/java/org/keycloak/services/resources/admin/UsersResource.java), [UserResource](https://github.com/keycloak/keycloak/blob/26.6.3/services/src/main/java/org/keycloak/services/resources/admin/UserResource.java) und [UserPermissionsV2](https://github.com/keycloak/keycloak/blob/26.6.3/services/src/main/java/org/keycloak/services/resources/admin/fgap/UserPermissionsV2.java). Der Online-Graph vom September-Stand von main diente nur der Orientierung. Das aktuelle Laufzeitverhalten erfordert eine eigene Verifizierung.
