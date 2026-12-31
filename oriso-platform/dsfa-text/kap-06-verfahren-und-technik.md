# 6 Verfahren und Technik

:::technisch

## 6.1 Zweck

Zweck der Verarbeitung ist die Bereitstellung und der technische Betrieb einer
Online-Beratungsplattform (nachfolgend „Plattform"), über die Träger und Beratungsstellen ihren
fachlichen Beratungsauftrag digital, ortsunabhängig und niedrigschwellig erfüllen können. Die
inhaltliche Beratung selbst sowie deren Fachdokumentation verantworten die Träger; eine
inhaltliche Falldokumentation findet auf der Plattform nicht statt. Beratungsinhalte werden
Ende-zu-Ende-verschlüsselt übertragen und gespeichert (im Einzelnen Abschnitt 6.9).

## 6.2 Beratungsarten

### 6.2.1 Einzelberatung (1:1-Chat)

Registrierte Ratsuchende richten ihre Erstanfrage an eine Beratungsstelle; die Zuordnung erfolgt
über die angegebene Postleitzahl sowie das gewählte Beratungsthema. Der Beratungsverlauf findet in
einem eigenständigen, nicht öffentlich auffindbaren, Ende-zu-Ende-verschlüsselten Chatraum statt;
Beratung ist sowohl synchron als auch asynchron möglich. Der Zugriff einer weiteren beratenden
Person auf einen bestehenden Fall ist ausschließlich über das protokollierte Übergabeverfahren
vorgesehen (Abschnitt 6.13).

### 6.2.2 Anonymer Live-Einzelchat

Der Live-Einzelchat ist ohne Registrierung nutzbar. Die ratsuchende Person betritt einen
virtuellen Warteraum unter einem systemgenerierten Pseudonym; personenbezogene Angaben werden
nicht erhoben. Auch dieser Chat ist Ende-zu-Ende-verschlüsselt. Anonyme Konten werden nach
Inaktivität automatisiert deaktiviert und anschließend gelöscht (Abschnitt 6.18).

### 6.2.3 Gruppenchat

Der Gruppenchat ermöglicht moderierte n:n-Beratung, insbesondere für Selbsthilfeformate. Die
Moderation legt Chatangebote mit Thema, Datum, Uhrzeit sowie einmaliger oder wiederkehrender
Terminfolge an; abgelaufene Gruppenchats werden automatisiert deaktiviert. Auch Gruppenräume
werden mit aktivierter Ende-zu-Ende-Verschlüsselung angelegt.

**Risiko und Kompensation.** In einer Gruppe nehmen die Teilnehmenden einander wahr; die
Vertraulichkeit gegenüber anderen Ratsuchenden beruht damit auf der Pseudonymität und auf der
Moderation, nicht auf technischer Trennung. Kompensierend wirken die systemgenerierten Pseudonyme
(Abschnitt 6.3), die Moderationsrechte einschließlich des Entfernens von Teilnehmenden sowie die
Beschränkung der Teilnehmendenzahl. Eine wiederkehrende Terminserie kann für sich genommen ein
Teilnahmeprofil erkennen lassen; dieses Restrisiko ist im Rahmen der Moderation und der
Aufklärung der Teilnehmenden zu adressieren.

### 6.2.4 Video- und Audio-Beratung

Die Videoberatung erfolgt browserbasiert über eine selbst betriebene Medienvermittlung; sie ist in
Abschnitt 6.10 gesondert beschrieben.

### 6.2.5 Sprachnachrichten

Sprachnachrichten sind in allen Chat-Formen möglich und je Träger und Chat-Typ abschaltbar; sie
sind wegen ihres besonderen Risikoprofils in Abschnitt 6.11 gesondert beschrieben.

### 6.2.6 Terminverwaltung

**Umsetzungsstand: ausgeliefert; Löschfristen und Feldverschlüsselung beschlossen, nicht umgesetzt.**
Beratende und Ratsuchende können 1:1-Termine zu einem Beratungsgespräch vereinbaren (vor Ort,
Video, Telefon, Chat). Ratsuchende buchen freie Zeiten in den Sprechstunden der Beratenden oder
senden eine Anfrage. Beratende sehen ihre Termine in einem Kalender, können Termine mit
Kolleginnen und Kollegen vereinbaren und Abwesenheiten eintragen. Eine Teamansicht zeigt
Kolleginnen und Kollegen nur „belegt“ und die Terminart. Den Benutzernamen der ratsuchenden
Person zeigt sie nur, wenn der Träger dies einschaltet. Ein Kalender-Abonnement für externe
Kalenderprogramme enthält nur „ORISO-Termin“ und die Zeit, keine Namen und kein Thema
(ADR-020, ADR-032).

Gespeichert werden je Termin das Beratungsgespräch, Beginn, Ende, Status und Art. Gespeichert
werden außerdem Verschiebe-Vorschläge, Termine zwischen Beratenden und Abwesenheiten mit einer
optionalen Notiz. Hinzu kommen Freitexte, die von Hand eingegeben werden: der Grund eines
Verschiebe-Vorschlags, Name und Notiz einer Direkteinladung und der Titel eines Gruppentermins.
Gesprächsinhalte enthält ein Termin nicht. Die Termindaten sind **nicht
Ende-zu-Ende-verschlüsselt**: Der Server braucht die Zeiten für Kalender, freie Zeiten, den
Schutz vor Doppelbuchungen, Erinnerungen, das automatische Ablehnen unbeantworteter Anfragen,
Abwesenheiten, das Kalender-Abonnement und die Statistik. Terminhinweise im Gespräch selbst
sind Ende-zu-Ende-verschlüsselte Chat-Nachrichten.

**Risiko und Kompensation.** Wer die Datenbank oder eine entschlüsselte Sicherung liest, erkennt,
zu welchem Beratungsgespräch wann ein Termin welcher Art stattfindet. Über das Gespräch ist die
ratsuchende Person bestimmbar. Vergangene Termine werden heute erst mit dem Beratungsgespräch
gelöscht. Kompensierend wirken die Zugriffsbeschränkung der Datenbank auf den Dienst, die
verschlüsselten Sicherungen und die neutralen externen Kalenderdaten. Beschlossen sind
(ADR-042): Löschung stattgefundener Termine 90 Tage und abgesagter oder abgelehnter Termine
30 Tage nach Terminende, wobei die Statistik zuvor auf Tageszähler umgestellt wird; außerdem
die Verschlüsselung von Beginn, Ende und Art mit einem Schlüssel außerhalb der Datenbank. Die
Verschlüsselung schützt gegen reinen Datenbankzugriff und abgeflossene Sicherungen. Sie schützt
nicht gegen einen kompromittierten Anwendungsdienst. Dass es zu einem Gespräch Termine gibt,
bleibt erkennbar. Bis zur Umsetzung sind beide Punkte als Maßnahmen geführt (Abschnitt 6.18,
Kapitel 10). Termine von Gruppenchats sind in Abschnitt 6.2.3 beschrieben.

Umgesetzt ist seit UserService v2.0.21 die Verschlüsselung der genannten Freitexte sowie von
Beginn, Ende und Art der Gruppentermine, mit demselben Verfahren und Schlüssel (ADR-042,
Nachtrag 2026-12-15). Für Name und Notiz einer Direkteinladung und für Gruppentermine ist noch
keine Löschfrist festgelegt; sie bleiben gespeichert, solange der Link oder der Termin besteht.

## 6.3 Registrierung, Anonymität und Pseudonymität der Ratsuchenden

Die Registrierung ist ohne Angabe identifizierender Daten möglich. Der Benutzername wird
**systemseitig erzeugt** (Kombination aus Adjektiv, Tierbezeichnung und Namensbestandteil, ergänzt
um eine Avatarfarbe); ein frei gewählter, potenziell identifizierender Klarname ist
konstruktionsbedingt ausgeschlossen. Dies ist eine bewusste Verbesserung gegenüber der
Vorgängerplattform, auf der Benutzernamen frei wählbar waren. Pflichtangabe ist die Postleitzahl
zur Zuordnung der zuständigen Beratungsstelle; ihre Richtigkeit wird nicht geprüft. Die Angabe
einer E-Mail-Adresse ist optional.

**Ehrliche Einordnung.** Ein systemgeneriertes Pseudonym ist **kein anonymes Datum**. Es ist über
die Kontokennung dauerhaft mit allen Beratungsvorgängen derselben Person verkettbar und daher
personenbezogen zu behandeln. Vollständige Anonymität besteht allein im registrierungsfreien
Live-Einzelchat, solange die ratsuchende Person keine identifizierenden Angaben von sich aus
macht. Ob eine Nutzung anonym ist, ergibt sich damit aus dem gewählten Zugangsweg und dem
Kontostatus — sie lässt sich insbesondere **nicht aus dem angezeigten Namen ableiten**.

**Wirksame Datenminimierung, aber begrenzt.** Neben der Sitzung werden je nach Fachbereich
Angaben gespeichert, die zusammen ein enges Quasi-Identifikator-Set bilden: Postleitzahl, Alter,
Geschlecht, Beratungsanlass und Beziehungskonstellation stehen in einer Datenzeile nebeneinander.
Für kleine Beratungsstellen ist damit ein Re-Identifikationsrisiko nicht auszuschließen.
Kompensierend wirken die Freiwilligkeit der Zusatzangaben, die fachbereichsbezogene Steuerung des
Erhebungsumfangs und der Verzicht auf jede Verknüpfung mit externen Datenquellen. Ebenfalls
gespeichert wird ein Herkunftsverweis (Referrer) der Registrierung; er ist für die
Zwecke der Beratung nicht erforderlich und als Minimierungskandidat auszuweisen.

## 6.4 Konten der Beratenden, Administration und Einladungsverfahren

Konten für Beratende und für administrative Rollen werden nicht durch die Betroffenen selbst
angelegt, sondern über ein Einladungsverfahren durch die Administration des jeweiligen Trägers
bzw. der Beratungsstelle. Verarbeitet werden dabei Vor- und Nachname, die dienstliche
E-Mail-Adresse, die Zielrolle sowie die Zuordnung zu Träger und Beratungsstelle. Die Einladung
wird per E-Mail mit einem zeitlich befristeten, kryptografisch gesicherten Link zugestellt; der
Zugriffsschlüssel wird nur als Hashwert gespeichert.

Bei Beratenden handelt es sich um Klarnamen; der Anzeigename im Chat-Dienst entspricht dem
Realnamen, während Ratsuchende ausschließlich unter ihrem Pseudonym erscheinen. Ein Bulk-Import
einzuladender Personen aus einer Datei ist möglich; in diesem Fall stammen die Daten nicht von der
betroffenen Person selbst, weshalb die Informationspflicht bei Erhebung bei Dritten nach
§ 16 KDG (Art. 14 DSGVO) durch den einladenden Träger zu erfüllen ist.

**Restrisiko.** Der Versandvorgang wird mit einer vollständigen Kopie der versendeten Nachricht
einschließlich Empfängeradresse archiviert; eine Aufbewahrungsfrist ist bislang nicht definiert.
Ebenso ist für abgelaufene, nicht angenommene Einladungen kein Löschlauf eingerichtet. Beide
Punkte sind als Löschkonzept-Maßnahmen ausgewiesen (Abschnitt 6.18).

## 6.5 Authentifizierung, Rollen und Zwei-Faktor-Authentisierung

Die Anmeldung erfolgt über ein zentrales Identitätsmanagement (Keycloak) auf Basis von OAuth 2.0
und OpenID Connect mit signierten Token; Passwörter werden ausschließlich als gesalzene Hashwerte
im Identitätsmanagement gespeichert. Sämtliche Verbindungen sind transportverschlüsselt.

**Umgang mit dem Klartextpasswort.** Bei der Anmeldung nimmt die Anwendung im Browser das Passwort
im Klartext entgegen und übermittelt es unmittelbar an das Identitätsmanagement (OAuth 2.0
„Resource Owner Password Credentials", in Keycloak „Direct Grant"). Bei Registrierung,
Passwortänderung und einzelnen Vorgängen, die mit dem Passwort zu bestätigen sind (etwa der
Kontolöschung), verarbeitet es zusätzlich der Nutzerdienst (UserService).

> **Restrisiko.** Wer die ausgelieferte Webanwendung oder das Identitätsmanagement kontrolliert,
> kann eingegebene Passwörter mitlesen. Besteht für ein Konto eine passwortversiegelte Kopie des
> Wiederherstellungsschlüssels, lässt sich mit dem Passwort und Lesezugriff auf die
> Matrix-Kontodaten auch der bisherige Nachrichtenverlauf entschlüsseln. Bei kurzen, schwachen oder
> vor Einführung der Passwortrichtlinie gesetzten Passwörtern genügt dafür bereits ein entwendeter
> Datenbankabzug des Matrix-Servers, weil sich das Passwort offline erraten lässt. Diese Risiken
> sind in ADR-048 bewusst akzeptiert.
>
> **Gegenmaßnahme.** Träger mit hohem Schutzbedarf wählen je Rolle den Modus
> „Wiederherstellungsschlüssel"; eine passwortversiegelte Kopie entsteht dann nicht. Die Umstellung
> wirkt nur für danach angelegte Konten, bestehende behalten ihre Kopie. Vor einer manipulierten
> Webanwendung schützt auch dieser Modus nicht allgemein.
>
> **Offen.** Auch wer den Nutzerdienst kontrolliert, kann bei den genannten Vorgängen Passwörter
> mitlesen. ADR-048 behandelt den Nutzerdienst nicht als Stelle, die Klartextpasswörter
> verarbeitet; über dieses Risiko ist noch zu entscheiden (ORISO-Docs, Issue 322).

**Rollenmodell.** Die Plattform kennt vier Personalebenen sowie die ratsuchende Person; intern
bilden feingranulare Realm-Rollen die API-Rechte ab.

| Ebene | Aufgabe | Zugriff auf Beratungsinhalte |
|---|---|---|
| Plattform-Administration | Betrieb der Plattform, Anlage von Trägern, Pflege der Rechtstext-Vorlagen der Plattformebene | nein |
| Träger-Administration | Verantwortung für einen Träger: Anlage von Beratungsstellen und deren Administration, Pflege der Rechtstexte der Trägerebene | nein |
| Beratungsstellen-Administration | Leitung einer Beratungsstelle: Einladung Beratender, Konfiguration von Themen, Postleitzahlbereichen und Live-Chat-Zugang | nein |
| Beratende | Annahme von Anfragen und Führung der verschlüsselten Beratung; Supervision ist eine Funktion an dieser Rolle, keine eigene Rolle | nur eigene Fälle |
| Ratsuchende | Nutzung der Beratung | nur eigene Sitzung |

Es gelten zwei durchgängige Regeln: **hierarchische Isolation** — kein Träger sieht einen anderen,
keine Beratungsstelle sieht Ratsuchende oder Beratende einer anderen — und **Vererbung der
Rechtstexte**: Impressum, Datenschutzerklärung und Einwilligungstext bestehen auf jeder Ebene;
ohne eigene Fassung gilt die der übergeordneten Ebene.

**Komposit-Rollen der Administration.** Die Anlage einer Träger-Administration vergibt
systemseitig ein Bündel mehrerer Rollen (Nutzerverwaltung, Agenturverwaltung,
Mandantenverwaltung sowie, außerhalb des Single-Domain-Betriebs, Themenverwaltung). Die
Plattform-Administration ist technisch dieselbe Rollenkombination ohne Mandantenbindung; sie ist
damit **trägerübergreifend lesend umfassend berechtigt**. Eine Rolle, die den Betrieb eines
Trägers erlaubt, ohne dessen vertrauliche Betriebs- und Beratungsmetadaten einsehen zu können,
existiert derzeit nicht. Dieses Restrisiko ist in Abschnitt 6.16 behandelt.

**Zwei-Faktor-Authentisierung.** Als zweiter Faktor stehen eine Authenticator-Anwendung (TOTP,
sechsstelliger Code, 30-Sekunden-Intervall) sowie ein E-Mail-Einmalcode (sechsstellig, Gültigkeit 15
Minuten, höchstens drei Fehlversuche) zur Verfügung. Für Ratsuchende ist die Einrichtung optional;
das verbleibende Risiko, dass eine Person mit Kenntnis des Passworts den Beratungsverlauf lesen
kann, ist bewusst akzeptiert und in ADR-047 begründet. Als Gegenmaßnahme ist dort eine Empfehlung in
der Anwendung beschlossen. Für alle über das Einladungsverfahren angelegten Konten — insbesondere
Träger- und Beratungsstellen-Administration sowie Beratende — ist die Einrichtung **verbindlicher
Bestandteil der Kontoaktivierung**: Das Konto bleibt gesperrt, bis ein zweiter Faktor aktiv ist.
Eine Befreiung ist ausschließlich administrativ möglich, setzt die Angabe eines Grundes voraus und
wird personenbezogen mit Zeitpunkt und veranlassender Person dokumentiert. Für die
Plattform-Administration besteht demgegenüber lediglich eine Aufforderung beim Anmelden, die
sitzungsweise zurückgestellt werden kann („später einrichten") und bei der nächsten Anmeldung erneut
erscheint; ein technischer Zwang besteht insoweit nicht.

> **Ehrliche Grenzbenennung.** Die maßgebliche Konfiguration des Identitätsmanagements wird beim
> Erststart importiert und anschließend zur Laufzeit durch Skripte verändert; keine der im
> Quellcode versionierten Konfigurationsdateien ist daher für den Live-Zustand autoritativ. Für
> die abschließende Fassung dieser DSFA ist ein Export des Live-Realms erforderlich. Aus den
> versionierten Ständen ergibt sich ferner, dass die Gültigkeitsdauer von Zugriffstoken mit fünf
> Stunden großzügig bemessen ist.

**Anmeldeschutz und Passwortrichtlinie.** Für die folgenden zwei Einstellungen liegt ein
Nachweis am Live-Realm der Entwicklungsumgebung vor (Auslesen der gespeicherten
Realm-Konfiguration und Verhaltensprüfung am 08.12.2026); in allen versionierten Kopien der
Realm-Konfiguration sind dieselben Werte hinterlegt.

- *Brute-Force-Sperre:* aktiviert, mit **zeitlich begrenzter, nicht dauerhafter** Sperre. Nach
  15 Fehlversuchen wird das Konto vorübergehend gesperrt; die Wartezeit steigt in Schritten von
  60 Sekunden bis höchstens 15 Minuten. Zusätzlich führen Fehlversuche in kürzerem Abstand als
  einer Sekunde zu einer Wartezeit. Während der Sperre wird auch das richtige Passwort mit
  derselben neutralen Meldung abgewiesen wie ein falsches, sodass die Sperre nach außen keine
  Kontoinformation preisgibt. Fehlversuche mit dem zweiten Faktor zählen ebenfalls; die bloße
  Aufforderung zur Eingabe des zweiten Faktors zählt nicht.
- *Passwortrichtlinie:* Mindestlänge **16 Zeichen**, ohne Vorgaben zu Zeichenklassen, ohne
  Passworthistorie und ohne Abgleich mit bekannt gewordenen Passwörtern (Entscheidung vom
  30.10.2026: eine einheitliche Regel). Das Identitätsmanagement weist kürzere Passwörter auch
  beim administrativen Setzen zurück; die Anwendung prüft die Mindestlänge bei Registrierung und
  Zurücksetzen zusätzlich selbst.

Mit der Brute-Force-Sperre führt das Identitätsmanagement je Konto einen Fehlversuchszähler mit
dem Zeitpunkt und der **IP-Adresse des letzten Fehlversuchs**. Der Zähler wird zwölf Stunden nach
dem letzten Fehlversuch zurückgesetzt. Die Abstimmung dieser Werte mit dem Betreiber steht noch
aus.

## 6.6 Verarbeitung der IP-Adresse und Protokollierung im Transportweg

Die Anwendungsdienste selbst speichern keine IP-Adressen betroffener Personen in ihren
Fachdatenbeständen; sie arbeiten mit pseudonymen Kennungen und signierten Token. Für die
Weitergabe der Client-IP an die Fachdienste existiert ein Filter mit einem strengen Modus, der den
entsprechenden Weiterleitungs-Header entfernt; **standardmäßig ist dieser strenge Modus nicht
aktiv**.

Ehrlich auszuweisen ist, dass IP-Adressen an anderer Stelle des Transportwegs anfallen:

- Der vorgelagerte Eingangs-Proxy (Ingress) protokolliert im Standardformat die Client-IP, den
  aufgerufenen Pfad und die Browserkennung. Ein zentraler Log-Versand ist nicht eingerichtet; die
  Aufbewahrung folgt der Rotationsvorgabe der Container-Plattform und ist damit **nicht
  ausdrücklich festgelegt**.
- Das Identitätsmanagement persistiert zwar keine Anmeldeereignisse in seiner Datenbank, schreibt
  diese aber über den aktiven Protokoll-Zuhörer **einschließlich der IP-Adresse in den
  Server-Log-Strom**. Eine IP-freie Variante dieses Zuhörers liegt vor, ist jedoch nicht
  aktiviert — eine naheliegende und aufwandsarme Härtungsmaßnahme.
- Einzelne Endpunkte der Zwei-Faktor-Erweiterung führen den Benutzernamen im URL-Pfad; er gelangt
  dadurch in die Zugriffsprotokolle der vorgelagerten Komponenten.
- Beim Aufbau einer Videoverbindung werden derzeit öffentliche STUN-Server eines
  US-amerikanischen Anbieters angefragt; dabei werden Client-IP-Adressen an einen Empfänger in
  einem Drittland übermittelt (Abschnitt 6.10).

**Kompensation und Maßnahme.** Der Container der Administrationsoberfläche protokolliert bereits
bewusst ohne Client-IP; dasselbe Format ist für die übrigen Web-Container vorgesehen. Als
Maßnahmen sind festzuhalten: Aktivierung des IP-freien Protokoll-Zuhörers im Identitätsmanagement,
Festlegung einer ausdrücklichen Aufbewahrungsfrist für Zugriffsprotokolle, Maskierung
tokenhaltiger URL-Parameter in den Zugriffsprotokollen sowie Ersetzung der externen STUN-Server
durch eigene Komponenten. Die Aussage der Vorgängerdokumentation, IP-Adressen würden „zu keiner
Zeit vom System mitgeschrieben", ist für diese Plattform in dieser Absolutheit **nicht haltbar**
und wird bewusst nicht übernommen.

## 6.7 Cookies und Websitenutzungsdaten

Die Plattform verzichtet vollständig auf Tracking, Analysedienste, Werbenetzwerke, externe
Schriftarten und Drittanbieter-Skripte; sämtliche Bestandteile werden von der Plattform selbst
ausgeliefert. Im Browser der Nutzer:innen wird keine Produkt- oder Fehlertelemetrie an Dritte
erhoben. Es werden ausschließlich technisch notwendige Cookies eingesetzt; ein Einwilligungsbanner
ist daher nicht erforderlich. Ohne Cookie-Unterstützung ist die Anwendung nicht nutzbar; hierauf
wird vor der Anmeldung hingewiesen.

| Cookie | Setzende Stelle | Zweck | Speicherdauer | Attribute |
|---|---|---|---|---|
| `keycloak` | Anwendung | API-Authentifizierung (Zugriffstoken) | Sitzung | SameSite=Strict, Secure |
| `refreshToken` | Anwendung | Erneuerung der Anmeldesitzung | Sitzung | SameSite=Strict, Secure |
| `CSRF-TOKEN` | Anwendung | Schutz vor Cross-Site-Request-Forgery | Sitzung | SameSite=Strict |
| `lang` | Anwendung | Sprachwahl | Sitzung | SameSite=Strict |
| `useInformal` | Anwendung | Du-/Sie-Anrede | Sitzung | SameSite=Strict |
| `tenantId` | Anwendung | Mandantenzuordnung | Sitzung | SameSite=Strict |
| `ui-version` | Anwendung | Wahl der Oberflächenversion | befristet (Ablaufdatum) | SameSite=Lax |
| `matrix_sso_user_id`, `matrix_sso_access_token`, `matrix_sso_device_id`, `matrix_sso_hs_url` | Anwendung | Übergabe der Chat-Sitzung beim Wechsel der Oberflächenversion | Sitzung | SameSite=Lax, Secure |
| `oriso-admin.language` | Administrationsoberfläche | Sprachwahl | befristet | — |
| `AUTH_SESSION_ID`, `KEYCLOAK_IDENTITY`, `KEYCLOAK_SESSION`, `KC_RESTART`, `KEYCLOAK_LOCALE`, `KC_AUTH_STATE` (jeweils ggf. `_LEGACY`) | Identitätsmanagement | Single-Sign-on-Sitzung | an die Sitzungslaufzeiten des Realms gebunden | HttpOnly, Secure |

**Restrisiko.** Die beiden Authentifizierungs-Cookies der Anwendung sind nicht mit dem Attribut
`HttpOnly` versehen und werden zusätzlich im lokalen Speicher des Browsers gespiegelt; sie sind
damit für Skripte im Seitenkontext lesbar. Die Cookies zur Übergabe der Chat-Sitzung tragen
zudem ein Matrix-Zugriffstoken bei gelockertem `SameSite`-Attribut. Beides erhöht die Auswirkung
einer erfolgreichen Cross-Site-Scripting-Attacke und ist als Härtungsmaßnahme (`HttpOnly`,
serverseitige Sitzungsführung, Verzicht auf die Spiegelung) auszuweisen. Eine Content-Security-
und Referrer-Policy ist am Eingangs-Proxy derzeit nicht gesetzt.

## 6.8 Nutzung auf verschiedenen Endgeräten

Die fachliche Verarbeitung erfolgt serverseitig; auf den Endgeräten verbleiben Sitzungsdaten,
Anzeigeeinstellungen und — konstruktionsbedingt — das kryptografische Schlüsselmaterial der
Ende-zu-Ende-Verschlüsselung. Die Absicherung des Endgeräts liegt in der Verantwortung der
Nutzer:innen; für Beratende gelten zusätzlich die organisatorischen Vorgaben ihres Trägers
(dienstliche bzw. freigegebene Geräte).

Im Einzelnen werden auf dem Endgerät abgelegt: Zugriffs- und Erneuerungstoken sowie deren
Gültigkeitszeitpunkte, die Anmeldedaten des Chat-Dienstes (Zugriffstoken, Nutzer- und
Gerätekennung), der kryptografische Speicher der Ende-zu-Ende-Verschlüsselung in einer
Browser-Datenbank (IndexedDB) sowie Oberflächeneinstellungen.

**Zwei Befunde sind offen auszuweisen.** Erstens werden **noch nicht versendete
Nachrichtenentwürfe im Klartext** im lokalen Speicher des Browsers abgelegt; die
Ende-zu-Ende-Verschlüsselung greift erst mit dem Versand. Auf gemeinsam genutzten Geräten kann
dies Beratungsinhalte offenlegen. Zweitens wird beim Abmelden zwar der lokale und der
Sitzungsspeicher geleert, **nicht jedoch der kryptografische Speicher in der Browser-Datenbank**;
Schlüsselmaterial verbleibt daher nach dem Abmelden auf dem Gerät. Beides ist als Maßnahme zu
führen (Verschlüsselung bzw. Verzicht auf persistente Entwürfe; vollständiger Wipe des
Krypto-Speichers beim Abmelden). Bis dahin ist der Hinweis auf die Nutzung eigener,
gesperrter Geräte Teil der Nutzerinformation.

## 6.9 Ende-zu-Ende-Verschlüsselung und Schlüsselkonzept

Die Plattform basiert auf dem offenen Kommunikationsprotokoll **Matrix** mit einem selbst
betriebenen Heimserver. Sämtliche Beratungsräume — Einzelberatung, anonymer Live-Chat,
Gruppenchat, Supervision und interne Fallkoordination — werden **serverseitig verpflichtend mit
aktivierter Ende-zu-Ende-Verschlüsselung angelegt**; ein unverschlüsselter Sendepfad existiert
nicht.

**Schlüsselkonzept.**

1. **Geräteschlüssel und Olm.** Jedes Endgerät erzeugt bei der ersten Anmeldung ein eigenes
   Schlüsselpaar. Der direkte Austausch zwischen Geräten (insbesondere die Weitergabe von
   Raumschlüsseln) erfolgt paarweise verschlüsselt nach dem Olm-Verfahren.
2. **Raumschlüssel und Megolm.** Nachrichteninhalte werden mit einem Raumschlüssel nach dem
   Megolm-Verfahren (`m.megolm.v1.aes-sha2`) verschlüsselt. Der Raumschlüssel wird ausschließlich
   an die berechtigten Endgeräte der Raummitglieder verteilt; der Server erhält ihn zu keinem
   Zeitpunkt. Die Verschlüsselung ist Eigenschaft des Raums, nicht eines Schalters in der
   Oberfläche — ein Herabstufen einzelner Nachrichten ist konstruktionsbedingt ausgeschlossen.
3. **Geräteprüfung (Cross-Signing).** Schlüssel werden grundsätzlich nur an gegengezeichnete,
   also verifizierte Geräte weitergegeben. Ausgenommen sind die Endgeräte anonymer
   Live-Chat-Nutzer:innen, bei denen die Erreichbarkeit der Beratung Vorrang vor der
   Geräteisolation hat; die Verschlüsselung selbst bleibt auch dort vollständig wirksam.
4. **Dateianhänge.** Dateien werden zusätzlich clientseitig mit einem einmaligen
   AES-256-Schlüssel verschlüsselt, bevor sie das Endgerät verlassen. Der Server erhält weder
   Dateinamen noch Inhaltstyp, sondern einen nicht entschlüsselbaren Datenblock; der zugehörige
   Schlüssel wird ausschließlich innerhalb der Megolm-verschlüsselten Nachricht transportiert.
5. **Serverseitiges Schlüssel-Backup („Silent Key Backup").** Zur Wiederherstellung nach
   Geräteverlust oder Neuanmeldung wird ein serverseitiges, seinerseits verschlüsseltes Backup
   aller Raumschlüssel geführt. Der Schlüssel zu diesem Backup liegt in einem verschlüsselten
   Geheimspeicher (Secret Storage), der nur mit dem Wiederherstellungsschlüssel geöffnet werden
   kann. Je nach Einstellung des Trägers verbleibt dieser allein beim Nutzer, oder der Server
   verwahrt zusätzlich eine mit dem Anmeldepasswort versiegelte Kopie. Ohne den
   Wiederherstellungsschlüssel oder dieses Passwort kann der Server die gesicherten Schlüssel nicht
   lesen; das Restrisiko der versiegelten Kopie beschreibt Abschnitt 6.5. Ein Zurücksetzen
   des Backups ist destruktiv: Die zuvor gesicherte Historie wird dauerhaft unlesbar.
6. **Geparktes Gerät (Device Dehydration).** Ein zusätzliches, hinterlegtes Pseudo-Gerät zur
   nahtlosen Wiederaufnahme ist implementiert, steht jedoch unter einem Freigabeschalter und ist
   nur bei dessen Aktivierung wirksam. Es erweitert die Angriffsfläche um eine serverseitig
   geparkte Identität und ist bei Aktivierung gesondert zu bewerten.
7. **Schlüsselübergabe bei Fallübergabe.** Für die Weitergabe der Beratungshistorie an eine neu
   hinzutretende, berechtigte Fachkraft werden die betreffenden Raumschlüssel gezielt und
   verschlüsselt an deren Gerät übertragen (Abschnitt 6.13).

**Keine Föderation.** Der Verbund mit fremden Matrix-Servern ist bewusst deaktiviert; es verlassen
keine Beratungsdaten den Heimserver der Plattform in Richtung fremder Server.

> **Ehrliche Abgrenzung — was zugesichert wird und was nicht.** Zugesichert wird, dass
> Beratungsinhalte den Server ausschließlich verschlüsselt erreichen und verlassen und dass
> Betreiber und Dienstleister sie im regulären Betrieb nicht im Klartext einsehen können. **Nicht**
> zugesichert wird ein kryptografischer Ausschluss jeder denkbaren Betreiberhandlung: Der Heimserver
> verfügt über administrative Funktionen, mit denen sich Sitzungstoken für Nutzerkonten ausstellen
> lassen; ein so erlangter Zugang könnte künftige Schlüssel empfangen. Bei Konten mit
> passwortversiegelter Kopie könnte ein Betreiber, der Passwörter mitliest, zudem die bisherige
> Historie entschlüsseln (Abschnitt 6.5). Innerhalb einer Beratungsstelle ist die maßgebliche
> Vertraulichkeitsgrenze zudem nicht die Verschlüsselung, sondern die anwendungsseitige
> Zugriffskontrolle in Verbindung mit dem protokollierten Übergabeverfahren (ADR-002, Abschnitt
> 6.13). Diese Unterscheidung wird bewusst offengelegt, weil ein pauschales
> Verschlüsselungsversprechen den tatsächlichen Schutz falsch beschreiben würde. Als flankierende
> organisatorische Maßnahme ist der administrative Zugriff auf den Heimserver beim Betreiber
> vertraglich zu binden und zu protokollieren.

**Verbesserung gegenüber der Vorgängerplattform.** Auf der Vorgängerplattform war die
Ende-zu-Ende-Verschlüsselung funktionsschaltergesteuert und stand neben einem serverseitigen
Verschlüsselungspfad, dessen Schlüsselbestandteile vollständig auf dem Server lagen; der Betreiber
konnte Inhalte dort technisch entschlüsseln. Der anonyme Live-Chat war von der
Ende-zu-Ende-Verschlüsselung praktisch ausgenommen, weil das Schlüsselmaterial aus dem
Anmeldepasswort abgeleitet wurde. Ferner bestand für Teilnehmende ohne eigenen öffentlichen
Schlüssel ein Rückfallverfahren, dessen Ersatzschlüssel aus einer serverbekannten Kennung
ableitbar war, sowie ein stiller Rückfall auf die serverseitige Verschlüsselung im Fehlerfall. In
der vorliegenden Plattform bestehen weder ein serverseitiger Entschlüsselungspfad noch ein
Rückfallverfahren; die Verschlüsselung gilt durchgängig für alle Chat-Formen einschließlich des
anonymen Live-Chats sowie für Dateien und Sprachnachrichten.

**Systembedingt verbleibende Metadaten.** Auch bei wirksamer Ende-zu-Ende-Verschlüsselung
verarbeitet der Heimserver Metadaten: Raumzugehörigkeit und Mitgliedschaften, pseudonyme
Absenderkennung, Zeitstempel, Ereignistyp, Bezugsereignis bei Antworten und Reaktionen, Größe des
Chiffrats, Lesebestätigungen sowie den Online-Status (Presence). Der Online-Status ist derzeit
**nicht deaktiviert**; für eine Beratungsplattform ist die Abschaltung als Maßnahme zu prüfen.
Reaktionen und Beziehungsangaben zwischen Ereignissen sind serverseitig sichtbar; für
Reaktionsereignisse ist dies protokollbedingt.

## 6.10 Video- und Audio-Beratung

Die Video- und Audioberatung erfolgt browserbasiert über eine im eigenen Betrieb befindliche
Medienvermittlung (LiveKit) und die darauf aufsetzende Anwendung Element Call. Die Räume für
Anrufe werden nicht öffentlich beitretbar angelegt; Zutritt erhalten nur Mitglieder des zugehörigen
Beratungsraums. Die Medienströme werden zwischen den Teilnehmenden Ende-zu-Ende verschlüsselt; ist
die Verschlüsselung nicht verfügbar, wird der Anruf nicht aufgebaut (Fail-closed). Eine
Aufzeichnung ist nicht konfiguriert; ein Aufzeichnungs- oder Ausleitungsdienst ist nicht
Bestandteil des Auslieferungsstands. Räume ohne Teilnehmende werden nach kurzer Frist automatisch
verworfen. Die ausgelieferte Konfiguration der Anrufanwendung enthält keine Produkt-,
Absturz- oder Fehlertelemetrie an Dritte.

**Restrisiko.** Beim Verbindungsaufbau werden derzeit öffentliche STUN-Server eines
US-amerikanischen Anbieters angefragt. Dabei werden Client-IP-Adressen an einen Empfänger in einem
Drittland übermittelt. Die Umstellung auf eigene STUN-/TURN-Komponenten ist eine erforderliche
Maßnahme; bis dahin ist die Übermittlung in der Datenschutzerklärung auszuweisen.

**Verbesserung gegenüber der Vorgängerplattform.** Dort war die Medienverschlüsselung nur unter
engen Bedingungen wirksam (bestimmte Browserfamilien, Unterstützung durch alle Teilnehmenden) und
wurde beim Eintreffen weiterer Personen im Warteraum automatisch abgeschaltet; im Regelfall sah
die Medienvermittlung die Inhalte.

## 6.11 Sprachnachrichten

Die Plattform erlaubt das Versenden kurzer Sprachnachrichten (höchstens drei Minuten) in allen
Beratungs-Chat-Formen. Die Funktion ist je Träger und je Chat-Typ — Einzelberatung, anonymer
Live-Chat, Gruppen, Supervision — im Administrationsbereich abschaltbar; sie ist **standardmäßig
aktiviert** und zusätzlich an die Freigabe des Medien-Uploads gekoppelt. Eine Abschaltung auf
Ebene einzelner Beratungsstellen ist derzeit nicht vorgesehen.

**Besonderes Risiko.** Die menschliche Stimme ist ein identifizierendes, biometrienahes Merkmal.
In einem pseudonymen Beratungssetting schwächt eine Sprachnachricht die Pseudonymität der
ratsuchenden Person gegenüber der beratenden Person — nicht jedoch gegenüber Plattform- oder
Serverbetreiber. Ratsuchende geben ihre Stimme freiwillig und aktiv preis (bewusste Aufnahme mit
Vorschau- und Verwerfen-Möglichkeit); eine heimliche Erhebung findet nicht statt.

**Schutzmaßnahmen.** Sprachnachrichten werden ausschließlich Ende-zu-Ende-verschlüsselt
übertragen: Die Audiodatei wird clientseitig mit einem einmaligen AES-256-Schlüssel verschlüsselt,
bevor sie das Endgerät verlässt; der Schlüssel wird ausschließlich innerhalb der
Megolm-verschlüsselten Chat-Nachricht transportiert. Der Server speichert nur nicht
entschlüsselbares Chiffrat ohne Dateinamen und ohne Inhaltstyp; auch Aufnahmedauer und -zeitpunkt
liegen ausschließlich im verschlüsselten Nachrichteninhalt. Betreiber und Dienstleister können
Sprachnachrichten weder anhören noch inhaltlich auswerten. Auf dem Endgerät wird kein Audio
dauerhaft gespeichert. Systembedingt verbleibende Metadaten beim Serverbetreiber sind:
Raumzuordnung, pseudonyme Absenderkennung, Zeitstempel und Größe des Chiffrats — aus der Größe
lässt sich die Aufnahmedauer grob schätzen.

**Restrisiko und geplante Maßnahmen.** Die Speicherdauer verschlüsselter Mediendateien auf dem
Server ist derzeit unbegrenzt; eine automatische Löschfrist (Media-Retention) sowie die Umstellung
auf authentifizierte Medien-Downloads sind als technische Härtungsmaßnahmen vorgesehen.

## 6.12 Medien-Uploads und Prüfung auf Schadsoftware

Die Plattform erlaubt Bild-Uploads in Chats — einschließlich des anonymen, registrierungsfreien
Live-Chats — sowie in den redaktionellen Editoren für Rechtstexte. Für redaktionelle Bilder
besteht eine serverseitige Formatvalidierung (Prüfung der Dateisignatur, zugelassen sind PNG, JPEG
und WebP, kein SVG, Begrenzung auf 2 MB, authentifizierter Upload).

Für Chat-Medien existiert derzeit **kein automatisierter Viren- oder Inhaltsscan**. Als
risikomindernde Übergangsmaßnahme werden Bilder anonymer Gäste im Live-Chat den Beratenden
zunächst unkenntlich (unscharf) angezeigt und erst nach bewusster Einzelfreigabe durch die
beratende Person dargestellt; ein Sperrvermerk kann von der absendenden Person nicht manipuliert
werden. Diese Prüfung ist clientseitig durchgesetzt; die Datei selbst bleibt serverseitig
abrufbar. Außerhalb des anonymen Live-Chats erfolgt keine Vorprüfung der Anzeige.

Die Zielarchitektur ist als Architekturentscheidung festgelegt (ADR „Media scanning via
matrix-content-scanner, fail-closed"): ein vorgeschalteter Prüf-Proxy mit Virenscan und optionaler
KI-gestützter Bildprüfung, der ungeprüfte oder beanstandete Dateien **serverseitig** unzugänglich
hält. Die Implementierung liegt als geprüfter, standardmäßig deaktivierter Proof of Concept vor,
ist jedoch **nicht produktiv ausgerollt**; die Inbetriebnahme wurde im Juli 2026
priorisierungsbedingt zurückgestellt. Ein Aktivierungstermin ist nicht festgelegt. Da die
Ende-zu-Ende-Verschlüsselung seit der Architekturentscheidung dauerhaft aktiv ist, setzt der
Betrieb des Prüf-Proxys zusätzlich die Umsetzung des Protokolls für verschlüsselte Medien voraus.
Vor Aktivierung der KI-gestützten Bildprüfung ist der Abschluss einer Auftragsverarbeitungs- bzw.
Unterauftragsvereinbarung mit Zusicherung der Nichtspeicherung erforderlich; der reine Virenscan
ist davon unabhängig aktivierbar. Eine ebenfalls vorgesehene Bot-Abwehr am Eingang des anonymen
Live-Chats ist gleichfalls nicht in Betrieb.

**Restrisiko.** Schadsoftware oder rechtswidrige Bildinhalte können technisch übertragen und
abgerufen werden; die Exposition ist durch die Unschärfe- und Freigabemechanik sowie die
Formatvalidierung nur teilweise begrenzt. Verschärfend wirkt, dass Medien-Downloads am Heimserver
derzeit **ohne Authentifizierung** möglich sind: Wer eine Medienadresse kennt, kann den
(verschlüsselten) Datenblock abrufen. Inhaltlich ist dies durch die Dateiverschlüsselung
abgesichert; als Zusicherung „Zugriff nur für Berechtigte" ist es nicht tragfähig und daher als
Härtungsmaßnahme geführt.

## 6.13 Kollegiale Fallkoordination (Team-Besprechung) und Fallübergabe

**(1) Team-Besprechung.** Zur Koordination einer noch nicht angenommenen Beratungsanfrage steht den
Berater:innen der zuständigen Beratungsstelle ein separater, technischer Besprechungsraum zur
Verfügung (ADR-016). Der Raum ist ein eigenständiger Matrix-Raum; die ratsuchende Person ist zu
keinem Zeitpunkt Mitglied dieses Raums, kann ihn nicht einsehen und nicht auffinden. Die
Teilnahmeberechtigung ist deckungsgleich mit der Berechtigung, die Anfrage zu sehen: ausschließlich
Berater:innen mit aktiver Zuordnung zur Beratungsstelle des Falls; ein Zugriff durch andere
Beratungsstellen, den Träger oder den Plattformbetreiber über die Anwendung ist nicht vorgesehen
(serverseitige Durchsetzung). Mit Annahme der Anfrage wird der Besprechungsraum automatisch und
dauerhaft geschlossen; er bleibt für die Berater:innen der Beratungsstelle ausschließlich lesend
erreichbar (technisch erzwungen über Matrix-Berechtigungsstufen). Anlage des Raums und Teilnahme
der Berater:innen werden mit Zeitstempel protokolliert; Nachrichteninhalte werden nicht
protokolliert. Ein Zustimmungs- oder Widerspruchsrecht der ratsuchenden Person besteht für die
Team-Besprechung nicht; die Verarbeitung stützt sich insoweit nicht auf eine Einwilligung, sondern
ist als interne fachliche Koordination ohne Offenlegung der Beratungsinhalte an zusätzliche
Empfängerkreise ausgestaltet.

> **Ehrliche Grenzbenennung.** In der Team-Besprechung wird **über** eine ratsuchende Person
> gesprochen, ohne dass diese davon Kenntnis erlangt; das Archiv bleibt dauerhaft lesbar. Damit
> entsteht ein Datenbestand über die betroffene Person außerhalb ihres Beratungsraums, der beim
> Auskunftsrecht zu berücksichtigen ist (Abschnitt 8.4). Vorgesehen ist eine Aufbewahrung von
> **90 Tagen ab Archivierung**, spätestens jedoch bis zur Löschung der zugehörigen
> Beratungssitzung. Der Löschlauf ist entschieden, aber noch nicht implementiert
> (Stand 05.09.2026); einen Löschpfad für dieses Archiv gibt es im Auslieferungsstand nicht. Der
> Wert ist als Konfigurationsparameter vorgesehen und kann vom Plattformbetreiber ohne
> Codeänderung angepasst werden. Begründung: Der Zweck des Archivs — Kontextbrücke für eine neu
> übernehmende Fachkraft — ist mit der Fallannahme im Kern erfüllt; danach verbleibt reiner
> Prozessdaten-Fließtext über die ratsuchende Person, dessen unbefristete Aufbewahrung sich
> gegenüber der Speicherbegrenzung (§ 7 Abs. 1 lit. e KDG) nicht rechtfertigen lässt
> (Caritas-Fachposition: Prozessdaten werden nach Beendigung des Klientenverhältnisses gelöscht).
> Der Wert
> ist eine Konvention, kein Normwert, und steht unter dem Vorbehalt der Freigabe durch den
> betrieblichen Datenschutzbeauftragten. Protokolliert werden derzeit ausschließlich Anlage und
> Teilnahme, nicht Lese- oder Archivzugriffe.

**(2) Fallübergabe.** Der Zugriff einer weiteren Beraterin oder eines weiteren Beraters auf einen
bestehenden Beratungsfall — etwa bei Vertretung im Krankheitsfall, Urlaubsvertretung, kollegialer
Beratung oder Ausscheiden — erfolgt ausschließlich über ein strukturiertes Übergabeverfahren.
Antragsberechtigt sind nur Berater:innen derselben Beratungsstelle. Jeder Antrag erfordert die
Angabe eines katalogisierten Grundes sowie einer Begründung. Je Grund ist festgelegt, ob die
vorherige Zustimmung der ratsuchenden Person erforderlich ist. Ist die Zustimmung erforderlich,
verbleibt der Antrag im Status „ausstehend"; die ratsuchende Person entscheidet selbst in der
Anwendung über Annahme oder Ablehnung; erst danach wird der Zugriff gewährt oder verweigert. Ist
keine Zustimmung erforderlich — Standardfall bei Krankheit, Urlaub, Notfall und Ausscheiden —,
wird die ratsuchende Person unmittelbar nach der Übernahme durch eine Systemnachricht im
Beratungsverlauf über die Übernahme und deren Grund informiert. Die bisherige Fachkraft bleibt
Mitglied des Raums, sodass eine Rückübernahme möglich ist.

**(3) Protokollierung.** Jeder Übergabeantrag — einschließlich verweigerter Anträge — wird
revisionsfähig gespeichert (antragstellende und bisherige Fachkraft, Grund, Ergebnis,
Zustimmungserfordernis, maßgebliche Richtlinie, Zeitstempel). Beratungsinhalte sind nicht
Bestandteil der Protokolldaten. Die Einsichtnahme in die Protokolle ist rollenbasiert beschränkt
und mandanten- sowie beratungsstellenscharf gefiltert; Administratorkonten ohne
Beratungsstellen-Zuordnung erhalten keinen Protokollzugriff (Fail-closed-Prinzip).

> **Restrisiko.** Das Pflicht-Freitextfeld „Begründung" wird gespeichert und der Administration
> angezeigt; es kann im Einzelfall fallbezogene Inhalte enthalten. Solange keine Maskierung
> erfolgt, ist die Aussage „ohne Inhalte" nur mit dieser Einschränkung zutreffend. Als Maßnahmen
> sind ein Hinweis in der Eingabemaske („keine Fallinhalte in die Begründung") sowie die
> Maskierung des Feldes in den Administrationsprotokollen vorgesehen. Ein Grund aus dem Katalog
> („Fachkraft erkrankt") ist zugleich ein Gesundheitsdatum der **beratenden Person** und daher
> beschäftigtendatenschutzrechtlich zu würdigen.

**(4) Technische Vertraulichkeit.** Beide Raumtypen werden serverseitig als private, nicht
auffindbare Matrix-Räume mit aktivierter Ende-zu-Ende-Verschlüsselung angelegt. Die maßgebliche
Vertraulichkeitsgrenze gegenüber nicht fallführenden Berater:innen derselben Beratungsstelle ist
jedoch nicht die Verschlüsselung, sondern die anwendungsseitige Zugriffskontrolle
(Sichtbarkeits- und Berechtigungssteuerung, beratungsstellenscharfe Suche) in Verbindung mit dem
protokollierten Übergabeverfahren; gegenüber Dritten außerhalb der Beratungsstelle besteht
zusätzlich eine Trennung auf Ebene der Raum-Mitgliedschaft.

**(5) Konfigurierbarkeit.** Die Team-Besprechung ist je Mandant (Träger) durch die
Plattformadministration aktivierbar bzw. deaktivierbar; zusätzlich besteht ein deployment-weiter
Schalter. Der Grundkatalog der Fallübergabe einschließlich des Zustimmungserfordernisses je Grund
ist administrativ konfigurierbar, derzeit jedoch **plattformweit** und nicht je Träger. Eine
durchgängige Delegationskaskade bis auf die Ebene einzelner Beratungsstellen besteht für diese
beiden Funktionen **nicht**; sie darf für sie nicht behauptet werden.

**(6) Supervision — Abgrenzung.** Die Supervision ist ein hiervon getrenntes drittes Werkzeug: Sie
ist als begleitender Lesezugriff ausgestaltet. Die stehende Supervision ist **dauerhaft aktiv und
für die ratsuchende Person nicht abschaltbar** (Entscheidung vom 05.09.2026, ADR-008-Addendum): Sie
ist Teil der fachlichen Arbeitsweise der Beratungsstelle; die supervidierende Person gehört
derselben Beratungsstelle an, liest ausschließlich mit, schreibt nicht in den Beratungsraum und ist
für die ratsuchende Person nicht sichtbar. An die Stelle eines Widerspruchsverfahrens tritt die
aktive Aufklärung: Die ratsuchende Person wird in den Datenschutzhinweisen der Beratungsstelle beim
Einstieg in den Chat informiert und soll zusätzlich eine Systemnachricht im eigenen Beratungsraum
erhalten, sobald eine Berater:in die Anfrage angenommen hat — also in dem Moment, in dem die
stehende Supervision angehängt wird. Diese Systemnachricht ist entschieden, aber **noch nicht
implementiert** (Stand 05.09.2026; ORISO-Frontend#1315). Ein technisch weiterhin vorhandener
Opt-out-Endpunkt wird in der Anwendung nicht angeboten; sein Rückbau ist offen. Die Fallübergabe
behält ihr eigenes Widerspruchsverfahren, davon unberührt. Zu Supervisionsvorgängen können
Freitext-Notizen erfasst
werden; sie können besondere Kategorien personenbezogener Daten über die ratsuchende Person
enthalten (§ 11 KDG, Art. 9 DSGVO). Vorgesehen ist eine Aufbewahrung von **Fallende + 90 Tagen**
(Startzeitpunkt: Abschluss bzw. Archivierung der Beratungssitzung, hilfsweise Aufhebung der
Supervisionsbeziehung — was zuerst eintritt). Der Löschlauf ist entschieden, aber noch nicht
implementiert (Stand 05.09.2026); heute wird beim Löschen von Sitzung oder Beratendem nur die
Datenbankzeile entfernt, der Matrix-Nebenraum bleibt unbefristet bestehen. Der Wert ist als
Konfigurationsparameter vorgesehen und kann vom Plattformbetreiber ohne Codeänderung angepasst
werden. Begründung: Mit dem Fallende entfällt der Zweck der Fachaufsicht; es verbleibt reiner
Prozessdaten-Fließtext über die ratsuchende Person, der nach der Caritas-Fachposition „nach
Beendigung des Klientenverhältnisses gelöscht" werden soll. Der Wert ist eine Konvention, kein
Normwert, und steht unter dem Vorbehalt der Freigabe durch den betrieblichen
Datenschutzbeauftragten.

**(7) Grundkatalog und besondere Kategorien — Ist-Stand und Beschlusslage.** Der ausgelieferte
Grundkatalog enthält die Gründe `COUNSELLOR_ASKED_FOR_ADVICE`, `COUNSELLOR_ON_HOLIDAY`,
`OTHER_EMERGENCY`, `COUNSELLOR_IS_ILL` und `COUNSELLOR_LEFT`. Der Grund „Fachkraft erkrankt"
(`COUNSELLOR_IS_ILL`) ist ein Gesundheitsdatum über die **beratende** Person
§ 11 KDG (Art. 9 DSGVO); er wird in den Übergabedatensatz, in das Verwaltungsprotokoll, in die
Benachrichtigungsparameter und — als abgeleiteter Anzeigetext — in den Beratungsraum der
ratsuchenden Person geschrieben. Am 05.09.2026 ist entschieden worden, den Katalog auf die
anlassneutralen Gründe `PLANNED_ABSENCE`, `UNPLANNED_ABSENCE`, `ASSIGNMENT_ENDED` und
`ADVICE_REQUESTED` umzustellen und den Text an die ratsuchende Person weder Ursache noch Dauer
nennen zu lassen (Addendum zu `ADR-002-silent-room-membership-and-access-control-curtain.md`).
Ebenfalls entschieden, aber noch nicht ausgeliefert, ist die zweite Übergaberichtung
(„Fall abgeben": Angebot, Annahme durch die Empfängerin, danach derselbe Freigabepfad; die Annahme
ist ausdrücklich **keine** dritte Einwilligungsschwelle im Sinne von ADR-022). Beides ist im
Auslieferungsstand **nicht** vorhanden und darf bis zur Umsetzung nicht als Ist-Zustand
beschrieben werden; bereits gesendete Raum-Ereignisse sind unveränderlich und können nicht
nachträglich anlassneutral gemacht werden.

**(8) Belegkette.** Funktionsbeschreibung:
[Case Handover](https://docs.oriso.org/produkt/core-features/case-handover).
Architekturentscheidungen (nach Dateinamen zitiert, nicht nach Nummer):
`ADR-002-silent-room-membership-and-access-control-curtain.md` — stille Raum-Mitgliedschaft,
Vorhang aus Zugriffskontrolle, Addendum vom 05.09.2026;
`ADR-016-team-besprechung-side-room-hard-close-at-accept.md` — harter Abschluss des
Besprechungsraums; `ADR-022-consent-gates-and-re-consent-in-counselling-sessions.md` — genau zwei
Einwilligungsschwellen. Code:
[Endpunkte](https://github.com/OpenResilienceInitiative/ORISO-UserService/blob/dev/src/main/java/de/caritas/cob/userservice/api/adapters/web/controller/CaseHandoverController.java#L39-L131),
[Zustimmungserfordernis je Grund](https://github.com/OpenResilienceInitiative/ORISO-UserService/blob/dev/src/main/java/de/caritas/cob/userservice/api/model/CaseHandoverReasonPolicy.java#L33-L34),
[mandanten- und beratungsstellenscharfe Protokollsicht](https://github.com/OpenResilienceInitiative/ORISO-UserService/blob/dev/src/main/java/de/caritas/cob/userservice/api/service/CaseHandoverLogsService.java#L33-L109),
[ausgelieferter Grundkatalog](https://github.com/OpenResilienceInitiative/ORISO-UserService/blob/dev/src/main/resources/db/changelog/changeset/0057_case_handover_request/case-handover-request.sql#L52-L100).
Die maschinenlesbare Fassung dieser Belege steht unter den Kennungen `case-handover-*` in
`evidence-map.yaml`.

> **Offener Punkt.** Für die Übergabeprotokolle besteht **keine** Aufbewahrungsfrist: Die
> Konfiguration des Dienstes kennt Fristen für Benachrichtigungen (90 Tage nach Kenntnisnahme,
> 365 Tage absolut) und für die Protokolle des Break-Glass-Zugriffs (12 Monate), nicht aber für
> `case_handover_request`. Gelöscht wird dort nur anlassbezogen mit dem Konto der beratenden
> Person. Vorgesehen ist eine Aufbewahrung von **12 Monaten ab Entstehung des
> Protokolleintrags**, mit täglichem Löschlauf. Der Löschlauf ist entschieden, aber noch nicht
> implementiert (Stand 05.09.2026). Der Wert ist als Konfigurationsparameter vorgesehen und kann
> vom Plattformbetreiber ohne Codeänderung angepasst werden. Begründung: Das Log enthält keine
> Gesprächsinhalte und dient allein der Nachprüfbarkeit, wer wann mit welchem Grund Zugriff auf
> einen Fall erhalten hat; die verbindliche Untergrenze von sechs Monaten (§ 6 lit. f Satz 2
> KDG-DVO, Eingabekontrolle) wird nicht unterschritten, und der Wert folgt dem bereits
> ausgelieferten Break-Glass-Audit (zwölf Monate). Die Frist ist im Löschkonzept (Anlage 2)
> endgültig festzulegen; sie ist eine Entscheidung des Verantwortlichen, keine technische
> Ableitung, und steht unter dem Vorbehalt der Freigabe durch den betrieblichen
> Datenschutzbeauftragten.

## 6.14 In-App-Benachrichtigungen und E-Mail-Benachrichtigungen

**In-App-Benachrichtigungen („Zeitstrahl").** Je Benachrichtigungsereignis wird serverseitig ein
Datensatz gespeichert (mandantengetrennt): Empfänger-Pseudonym, Ereignistyp, Erstell- und
Lesezeitpunkt, Sitzungsreferenz, ein anwendungsinterner Verweis sowie Anzeigetexte und
strukturierte Metadaten.

*Inhalte der Beratungskommunikation werden nicht gespeichert:* Nachrichtentexte aus der
Ende-zu-Ende-verschlüsselten Chat-Kommunikation erreichen die Benachrichtigungsverarbeitung
konstruktionsbedingt nicht, da verschlüsselte Ereignisse keinen Nachrichtenkörper tragen; der
konfigurierbare Vorschaumodus ist in allen Umgebungen fest auf „keine Vorschau" gesetzt, sodass
auch clientseitig übermittelte Vorschautexte verworfen werden.

Gespeichert werden jedoch **Kommunikationsmetadaten**: wer wem wann in welcher Sitzung
geschrieben hat, der Inhaltstyp der Nachricht, Anzeigenamen von Beratenden und bei neuen Anfragen
die Themenkategorie der Beratung, die für sich genommen bereits einen Rückschluss auf den
Beratungsanlass zulässt. Bei Fallübergaben fließt derzeit zusätzlich der von Beratenden verfasste
Begründungs-Freitext in die Anzeigetexte ein und kann im Einzelfall Rückschlüsse auf
Beratungsinhalte zulassen. Der Lesezeitpunkt wird sekundengenau je Benachrichtigung gespeichert
und ermöglicht ein Nutzungs- und Anwesenheitsprofil.

Der Zugriff ist strikt auf den jeweiligen Empfänger beschränkt; ein administrativer Lesezugriff
über die Schnittstelle besteht nicht. Betroffene können ihren Benachrichtigungsverlauf jederzeit
selbst vollständig löschen. Seit dem Auslieferungsstand vom 14.08.2026 bestehen zwei
Regelfristen: gelesene Benachrichtigungen werden **90 Tage** nach der Kenntnisnahme gelöscht,
alle übrigen spätestens **365 Tage** nach ihrer Entstehung; ein nächtlicher Löschlauf (03:15 Uhr)
setzt beide durch, beide Werte sind je Umgebung konfigurierbar
(`EVENT_NOTIFICATION_RETENTION_READ_DAYS`, `EVENT_NOTIFICATION_RETENTION_ABSOLUTE_DAYS`; der Wert
`0` schaltet die jeweilige Frist ab). Der Konto-Löschworkflow entfernt die Datensätze seither
mit; er führt für Ratsuchende und für Beratende je einen eigenen Löschschritt aus.

> **Vorbehalt.** Die beiden Fristen sind der Vorschlag dieser DSFA und noch nicht durch die
> Datenschutzbeauftragung des Verantwortlichen bestätigt; sie stehen so auch als Kommentar in der
> Konfiguration des Dienstes.

*Geplante Abhilfemaßnahmen:* (1) Abschluss der laufenden Umstellung auf rein clientseitig
gerenderte Benachrichtigungstexte, wodurch die serverseitigen Klartext-Anzeigetexte einschließlich
des Fallübergabe-Freitexts vollständig entfallen; (2) Reduktion des
Lesezeitstempels auf ein Gelesen-Kennzeichen; (3) Entfernung des Vorschaumodus aus dem Quellcode,
damit eine bloße Konfigurationsänderung die Tabelle nicht in einen Inhaltsspeicher verwandeln kann.

**E-Mail-Benachrichtigungen.** Benachrichtigungen per E-Mail verlassen die Domäne der
Ende-zu-Ende-Verschlüsselung. Versendet werden Einladungen, Passwort-Zurücksetzungen,
Einmalcodes für die Zwei-Faktor-Authentisierung, Hinweise auf neue Anfragen sowie Meldungen zur
Vertragsunterzeichnung. **Chat- oder Beratungsinhalte sind nicht Bestandteil dieser Nachrichten**;
verifiziert ist, dass keine Nachrichtentexte versendet werden. Enthalten sind jedoch je nach
Anlass die Postleitzahl der Anfrage, der Name der Beratungsstelle, der Name der beratenden Person
sowie in einzelnen Fällen das Pseudonym der ratsuchenden Person. Bereits die Zustellung offenbart
gegenüber der Mail-Infrastruktur das Bestehen einer Beratungsbeziehung. Der Versand erfolgt über
mehrere Wege (Anwendungsdienste, Mandanten-Mailserver, Beratungstypdienst) mit verpflichtender
Transportverschlüsselung (STARTTLS).

*Restrisiko.* Zugangsdaten der Mailserver werden nicht einheitlich geschützt: An einer Stelle
liegen sie verschlüsselt vor, an einer weiteren nur dann, wenn ein Geheimnis gesetzt ist, und an
einer dritten unverschlüsselt in einem Konfigurationsdatensatz. Die Vereinheitlichung
(Verschlüsselung ruhender Daten, ausschließlich schreibender Zugriff über die Schnittstelle) ist
eine erforderliche Maßnahme (siehe auch Abschnitt 6.16). Push-Benachrichtigungen an mobile Geräte
über einen US-amerikanischen Dienst sind im Auslieferungsstand deaktiviert; sie enthalten
konstruktionsbedingt keine Inhalte, würden aber Metadaten in ein Drittland übermitteln und wären
vor Aktivierung gesondert zu bewerten.

## 6.15 Statistische Auswertung

Statistische Auswertungen erfolgen ausschließlich aggregiert und losgelöst von einzelnen
Beratungsfällen. Im Administrationsbereich steht ein Statistik-Dashboard zur Verfügung, das
Aggregatzahlen anzeigt (neue Beratungsanfragen, aktive Fälle, Themenverteilung, Anzahl Beratender,
Gruppenchats — je Träger bzw. Beratungsstelle, tages-, wochen- und monatsweise); Einzelpersonen
sind daraus nicht ablesbar. Zum Schutz vor Rückschlüssen aus kleinen Gruppen greift eine
**Kleinstzellen-Unterdrückung**: Aggregate werden erst ab mindestens fünf beitragenden Beratenden
ausgewiesen, andernfalls wird der Wert unterdrückt; die Prüfung ist fail-closed ausgelegt und in
der Produktivumgebung erzwungen.

Für die Nachrichtenstatistik der Beratenden wird keine Klarkennung gespeichert: Die Zählung
erfolgt unter einem kryptografischen Pseudonym (HMAC-SHA256 über die Beraterkennung mit
serverseitig verwaltetem Geheimnis). Beratende können ausschließlich ihre eigenen Kennzahlen
einsehen; eine personenbezogene Leistungsauswertung durch Dritte findet über die Anwendung nicht
statt.

> **Ehrliche Grenzbenennung.** Die Pseudonymisierung ist nicht vollständig wirksam: Neben dem
> Pseudonym wird die Kennung der auslösenden Beratungssitzung im Klartext geführt, sodass eine
> Re-Identifikation über eine Verknüpfung mit den Sitzungsdaten möglich bleibt. Eine
> Aufbewahrungsfrist besteht für diese Zähldaten nicht, und sie werden beim Löschen eines
> Beraterkontos nicht entfernt. Ferner besteht ein Einzelfall-Endpunkt für Sitzungsdaten
> einschließlich Postleitzahl, der technischen Dienstkonten vorbehalten ist. Schließlich kann die
> Anwendung Statistikereignisse an einen Nachrichtenbus veröffentlichen; das Registrierungsereignis
> enthielte Kontokennung, Alter, Geschlecht, Postleitzahl, Thema und Herkunftsverweis in einem
> Datensatz. Diese Veröffentlichung ist im Auslieferungsstand **abgeschaltet**, ein
> verarbeitender Empfänger ist in den geprüften Beständen nicht auffindbar, und eine
> Transportverschlüsselung des Nachrichtenbusses ist nicht konfiguriert. Vor Aktivierung sind
> Empfänger, Speicherort, Aufbewahrung und Löschpropagation zu klären und der Ereignisinhalt zu
> minimieren.

## 6.16 Mandantentrennung

Die Plattform ist mandantenfähig: Jeder Träger bildet einen Mandanten, dem Beratungsstellen,
Beratende, Rechtstexte und Konfiguration zugeordnet sind. Die Trennung wird über eine
Mandantenkennung an den Datensätzen und einen anwendungsseitigen Filter durchgesetzt; sie ist
damit **applikationsseitig, nicht datenbankseitig** realisiert. Fachliche Datenbestände wie die
Fallübergabe-Protokolle und die Benachrichtigungen tragen die Mandantenkennung und werden
entsprechend gefiltert; administrative Auswertungen sind auf die Agenturen der aufrufenden Person
beschränkt und verhalten sich fail-closed.

**Risiko und Kompensation.** Eine rein anwendungsseitige Trennung ist gegenüber Fehlkonfiguration
und Programmierfehlern empfindlich; ein trägerübergreifender Sichtbarkeitsfehler ist in der
Vergangenheit aufgetreten und behoben worden. Kompensierend wirken die konsequente Filterung an
den Zugriffsschichten, das fail-closed-Verhalten administrativer Auswertungen sowie eine
eingeschränkte Agentur-Administrationsrolle. Als Maßnahmen sind Regressionstests für die
Mandantentrennung sowie eine Prüfung datenbankseitiger Trennung auszuweisen.

> **Offen auszuweisender Befund.** Die Plattform-Administration kann die vollständigen
> Einstellungen jedes Mandanten abrufen. Darin enthalten sind derzeit auch
> **Mailserver-Zugangsdaten des Trägers im Klartext**, die zudem unverschlüsselt gespeichert
> werden; ebenso sind die Signaturdaten der Auftragsverarbeitungsvereinbarungen
> trägerübergreifend einsehbar. Erforderlich sind: ausschließlich schreibender Zugriff auf
> Geheimnisse über die Schnittstelle, deren Verschlüsselung im Ruhezustand sowie eine Trennung
> zwischen Betriebs- und Einsichtsrechten (Break-Glass-Zugriff mit Freigabe des Trägers,
> zeitlicher Befristung und Protokollierung). Bis zur Umsetzung ist der Kreis der
> Plattform-Administrator:innen eng zu halten, vertraglich zu binden und zu dokumentieren.

## 6.17 Betrieb, Observability und Telemetrie

**Protokollierung der Dienste.** Die Anwendungsdienste schreiben strukturierte Protokolle auf die
Standardausgabe; eine Rotation oder Aufbewahrung findet in den Diensten selbst nicht statt, sie
obliegt der Container-Plattform. Der Protokollkontext enthält keine Kontokennung, sondern eine
Korrelationskennung. Gleichwohl gelangen an einzelnen Stellen personenbezogene Angaben in
Protokolltexte: Kontokennungen, Benutzernamen im Klartext, in Einzelfällen vollständige
E-Mail-Adressen sowie — auf Fehlersuchstufe — Inhalte von Zugriffstoken. Die Protokollstufe ist
zur Laufzeit über einen freigegebenen Verwaltungsendpunkt veränderbar. **Maßnahmen:** Absicherung
des Verwaltungsendpunkts, Entfernen der Datensatz-Ausgaben mit Namen und E-Mail-Adressen,
Bereinigungsfilter für personenbezogene Angaben sowie eine ausdrückliche Aufbewahrungsfrist für
den Protokollbestand.

**Ablaufverfolgung und Metriken.** Eine Anbindung an eine Beobachtungsplattform (SigNoz) ist
vorbereitet; der Export ist im Auslieferungsstand **standardmäßig und in der Produktivumgebung
deaktiviert**. In der Vorabumgebung werden ausschließlich Metriken exportiert, keine
Ablaufverfolgungen. Vor einer Aktivierung ist zu prüfen, ob Ablaufverfolgungen Pfade mit
Kennungen tragen; die Aufbewahrung der Beobachtungsplattform ist festzulegen. Ihren Zugriffsschutz
beschreibt der folgende Absatz.

**Betriebsoberflächen.** Neben der Anwendung bestehen Oberflächen für Betrieb und Entwicklung. Im
Auslieferungsstand sind sie wie folgt geschützt:

- *Oberfläche der Beobachtungsplattform (SigNoz):* standardmäßig nicht installiert. In der
  Produktivkonfiguration ist zusätzlich ihr öffentlicher Zugang abgeschaltet; erreichbar ist sie
  dann nur über eine lokale Portweiterleitung mit Zugang zum Cluster und eine Anmeldung an der
  Plattform selbst.
- *Statusübersicht der Dienste (Health Dashboard):* standardmäßig nur mit Anmeldung
  (HTTP-Basisauthentifizierung) erreichbar; die Auslieferung bricht ab, wenn das dafür nötige
  Geheimnis fehlt. Ein Betrieb ohne Anmeldung ist nur im öffentlichen Modus zulässig, der das
  Verzeichnis der Container-Abbilder, die Dienstadressen und die Rohdaten der Zustandsprüfung
  zurückhält.
- *Komponentendokumentation (Storybook):* standardmäßig abgeschaltet und in der
  Produktivkonfiguration nicht aktiviert; bei Aktivierung ist die Basisauthentifizierung zwingend.
  Sie enthält ausschließlich Beispieldaten.
- Eine Verwaltungsoberfläche für den Zwischenspeicher (Redis Commander) und eine eigene Statusseite
  früherer Bereitstellungen sind im Auslieferungsstand nicht mehr enthalten.

In der Entwicklungsumgebung sind Statusübersicht und Komponentendokumentation nach Entscheidung
des Produktverantwortlichen vom 25.11.2026 bewusst ohne Anmeldung erreichbar; sie zeigen dort nur
Dienstnamen und Betriebszustand bzw. Beispieldaten. **Maßnahme:** Wo die Oberfläche der
Beobachtungsplattform öffentlich erreichbar ist, ist sie zusätzlich zur Anmeldung an der
Plattform auf Ebene des Zugangs zu schützen (Anmeldung, Adressfreigabe oder Abschaltung).

**Fehlermeldungen aus dem Browser.** Die Anwendung kann Fehlermeldungen aus dem Browser an den
Server melden (Meldungstext, aufgerufene Adresse, Browserkennung, Aufrufkette, Korrelationskennung,
jeweils längenbegrenzt). Diese Angaben können Personenbezug tragen und unterliegen der
Protokoll-Aufbewahrung. Eine Übermittlung an externe Telemetriedienste findet aus dem Browser
**nicht** statt.

**Sicherung und Wiederherstellung.** Für die Datenbank des Chat-Dienstes bestehen Sicherungs- und
Wiederherstellungsverfahren mit einer Aufbewahrung von 30 Tagen für Vollsicherungen und sieben
Tagen für die fortlaufende Protokollsicherung. Für die übrigen Kern-Datenbanken sind im
Auslieferungsstand **keine Sicherungsaufträge** hinterlegt — eine Verfügbarkeitslücke im Sinne der
Sicherheit der Verarbeitung nach § 26 KDG (Art. 32 DSGVO). Vor allem aber enthalten die
Sicherungsskripte einen Pfad, der Datenbankauszüge in ein externes Quellcode-Verwaltungssystem
eines US-amerikanischen Anbieters überträgt. **Ob dieser Pfad aktiviert ist, ist vor Freigabe
dieser DSFA verbindlich zu klären; bei Aktivierung liegt eine unzulässige Drittlandübermittlung
mit praktisch unlöschbarer Historie vor.** Ferner ist zu beachten, dass gelöschte Daten bis zum
Ablauf der Sicherungsfrist in den Sicherungen fortbestehen.

**Übersetzung von Rechtstexten.** Für die Übersetzung der mandantenspezifischen Rechtstexte
(Impressum, Datenschutzerklärung, Auftragsverarbeitungsvereinbarung) kann eine externe
Sprachmodell-Schnittstelle genutzt werden. Übermittelt wird der vollständige Text einschließlich
der darin enthaltenen Namen, Anschriften und E-Mail-Adressen der Verantwortlichen und
Datenschutzbeauftragten. Die Anbieter haben ihren Sitz außerhalb des Geltungsbereichs; die
Nutzung setzt eine Auftragsverarbeitungsvereinbarung sowie eine Prüfung der
Drittlandübermittlung voraus. **Beratungsinhalte werden zu keinem Zeitpunkt an
Sprachmodell-Dienste übermittelt.**

**Betriebsseitige Härtungspunkte am Chat-Dienst.** Im Auslieferungsstand sind die offene
Registrierung ohne Verifikation aktiviert, die Ratenbegrenzungen praktisch aufgehoben, Medien
ohne Authentifizierung abrufbar und weder für Nachrichten noch für Medien eine Aufbewahrungsfrist
gesetzt. Diese Punkte widersprechen dem Grundsatz, dass Konten ausschließlich über die Anwendung
entstehen, und sind vor Produktivbetrieb zu schließen.

## 6.18 Löschung und Aufbewahrung

Die Löschfristen je Datenkategorie sind im Löschkonzept (Anlage 2) zusammengeführt. Technisch
bestehen folgende Verfahren:

- **Kontolöschung durch die betroffene Person.** Ratsuchende können ihr Konto selbst löschen. Die
  Löschung durchläuft ein Schutzfenster von 48 Stunden mit ausschließlich lesendem Zugriff und
  wird anschließend automatisiert vollzogen. Der Löschlauf entfernt in fester Reihenfolge das
  Identitätskonto, das Chat-Konto (mit ausdrücklichem Löschkennzeichen und Bereinigung der
  Räume), Sitzungen und deren Zusatzdaten, Themenzuordnungen, Supervisionszuordnungen,
  Fallübergabe-Anträge, Agenturzuordnungen, den Eintrag in der Pseudonym-Registrierung, mobile
  Gerätekennungen und schließlich den Kontodatensatz. Eine Aussetzung der Löschung ist für
  drei bis höchstens zwölf Monate möglich und wird mit Grund dokumentiert. Beschlossen und noch
  nicht umgesetzt (ADR-049): Das lesende Schutzfenster wird je Gesprächsart einstellbar (von
  „sofort“ bis 30 Tage in ganzen Sekunden, etwa auch 30 Sekunden; nicht abschaltbar;
  Voreinstellung für die Mail-Beratung 14 Tage, vorbehaltlich rechtlicher Prüfung) und gilt
  auch, wenn Ratsuchende nur einen einzelnen Chat löschen. Die anwendenden Jobs laufen minütlich;
  „sofort“ und 30 Sekunden bedeuten daher: mit dem nächsten Lauf, höchstens etwa eine Minute
  später. In dieser Zeit können Beratende den Verlauf lesen und extern dokumentieren, aber
  nicht schreiben. Jede Löschung führt zuerst ins Archiv und wird von dort vollzogen. Löschungen
  wegen Inaktivität oder nach Ablauf einer Aufbewahrungsfrist beginnen kein Lesefenster, sondern
  erfolgen am Fälligkeitstag (Abschnitt 6.18.1). Das Fälligkeitsdatum steht mit dem Löschantrag
  fest; vor der Umstellung beantragte Löschungen behalten die zugesagten 48 Stunden.
- **Anonyme Konten.** Deaktivierung nach 360 Minuten Inaktivität, Löschung nach 2 820 Minuten
  (47 Stunden), jeweils stündlich geprüft. Ein beendeter Live-Chat ist damit spätestens nach
  48 Stunden gelöscht; diese Obergrenze ist der zugesagte Wert (ADR-044, ADR-049).
- **Gruppenchats.** Abgelaufene Gruppenchats werden minütlich geprüft und deaktiviert.
- **Termine.** Unbeantwortete Terminanfragen werden zu ihrem Beginn automatisch abgelehnt. Eine
  Löschfrist für vergangene Termine besteht noch nicht; sie werden mit dem Beratungsgespräch
  gelöscht. Beschlossen und noch nicht umgesetzt sind 90 Tage nach stattgefundenen und 30 Tage
  nach abgesagten oder abgelehnten Terminen (Abschnitt 6.2.6, ADR-042).
- **Nur registrierte Konten ohne Beratung.** Ein Löschlauf nach 30 Tagen ist implementiert, im
  Auslieferungsstand jedoch deaktiviert; bleibt er aus, verbleiben Konten mit hinterlegter
  E-Mail-Adresse unbegrenzt.
- **Nachweisdaten.** Signaturen zu Auftragsverarbeitungsvereinbarungen werden im Zustand
  „abgelehnt" nach einer konfigurierten Frist gelöscht, im Zustand „unterzeichnet" zu
  Nachweiszwecken aufbewahrt. Das Prüfprotokoll der Support-Zugriffe wird nach zwölf Monaten
  automatisiert gelöscht — die einzige im Bestand ausdrücklich dokumentierte Aufbewahrungsfrist.
- **Grabstein-Datensatz.** Nach der endgültigen Löschung verbleibt ein Verweisdatensatz, der die
  vollständige frühere Kontokennung sowie ein neutrales Anzeigekennzeichen enthält, damit
  Verweise in fortbestehenden Datensätzen aufgelöst werden können. Er ist unbefristet angelegt.

> **Ehrliche Lückenbenennung — was der Löschlauf derzeit nicht erfasst.** Vom Konto-Löschlauf
> nicht berührt werden: die In-App-Benachrichtigungen, die serverseitig gespeicherten
> Nachrichtenentwürfe, die pseudonymisierte Nachrichtenstatistik der Beratenden, das Archiv der
> versendeten Einladungs-E-Mails, das Prüfprotokoll der Inaktivitätsbenachrichtigungen sowie eine
> aus der Migration verbliebene Zuordnungstabelle zwischen Person und Chat-Raum, die im
> Datenmodell der Anwendung nicht abgebildet ist und deshalb für alle Löschverfahren unsichtbar
> bleibt. Für keine dieser Kategorien besteht zudem eine zeitliche Aufbewahrungsgrenze. Hinzu
> kommt, dass am Chat-Dienst weder für Nachrichten noch für Mediendateien eine Aufbewahrungsfrist
> gesetzt ist und dass gelöschte Daten bis zum Ablauf der Sicherungsfristen in Sicherungen
> fortbestehen. Die Aussage einer „vollständigen" Löschung darf erst geführt werden, wenn diese
> Lücken geschlossen sind; bis dahin sind sie als Maßnahmen im Löschkonzept aufzunehmen. Diese
> Offenlegung ist bewusst gewählt: Eine DSFA, die eine unvollständige Löschung als vollständig
> beschreibt, verlöre ihren Zweck.


### 6.18.1 Eigenständiger Kontenlebenszyklus bei Inaktivität

**Umsetzungsstand: in Entwicklung; Betriebsnachweis ausstehend.** Dieser Punkt ist
unabhängig von den drei bestehenden Aufbewahrungsfristen zu behandeln. Die nachstehende
Festlegung beschreibt das freigegebene Soll; sie ist noch kein Nachweis einer aktiven Automatik.

Unter Plattform-Admin → Globale Einstellungen → Inaktive Konten sind drei positive ganze
Monatswerte vorgesehen. Nur Plattform-Administratoren dürfen diese Werte ändern; diese
Berechtigung ist auch serverseitig zu prüfen. Der Startwert beträgt jeweils 24 Monate. Bei Ratsuchenden wird die
endgültige Löschung fällig; bei Beratern und sonstigen Personen einschließlich Admins und
Support erfolgt eine reversible Suspendierung. Bei mehreren Rollen derselben Identität hat
die Suspendierung Vorrang. Die aktuelle Rolle bestimmt die Aktion, nicht die bei Anlage
verwendete Personengruppe.

Die bei Anlage gültige Frist wird mit der Person dauerhaft gespeichert. Spätere Änderungen
der globalen Einstellung oder der Rolle verändern diese persönliche Frist nicht. Am Formular
steht: „Änderungen gelten nur für neu angelegte Personen. Bestehende Personen behalten ihre
bisherige Frist.“ Bestandsidentitäten erhalten einmalig 24 Monate. Ausschließlich belegbare
persönliche Aktivität darf als historischer Ausgangspunkt übernommen werden. Fehlt ein
belastbarer Zeitpunkt, beginnt die Beobachtung mit der Einführung. Alte Profiländerungen
begründen keine sofortige Löschung.

Erfolgreicher Login und bewusste Nutzung erneuern den persönlichen Aktivitätszeitpunkt.
Hintergrundabfragen, Token-Erneuerung und Änderungen durch andere Personen zählen nicht.
Die Berechnung erfolgt in Kalendermonaten und UTC; am Monatsende gilt der letzte vorhandene
Tag des Zielmonats. Ein täglicher mandantenübergreifender Lauf prüft Aktivität und aktuelle
Rollen unmittelbar vor der Aktion erneut. Wiederholungen und parallele Läufe müssen dieselbe
Aktion ohne doppelte Folgen abschließen können.

Die Ratsuchendenlöschung verwendet den vorhandenen Löschablauf einschließlich angebundener
Systeme. Notwendige Vorwarnungen und Schutzfenster liegen vor dem Fälligkeitstag; nach diesem
Tag darf kein zusätzliches 48-Stunden-Fenster beginnen. Fehlgeschlagene Einzelschritte müssen
dauerhaft nachvollziehbar und wiederholbar bleiben. Eine Suspendierung erhält die Daten,
sperrt Zugänge einschließlich bereits geöffneter Sitzungen und lässt eine berechtigte
administrative Reaktivierung zu.

Nach bestätigter endgültiger Löschung werden auch die zur Wiederholung gespeicherten
Matrix-Kennungen und Zugangszustände entfernt. Die Medienvermittlung entfernt ihre
Personenzuordnungen ebenfalls; bei anderweitig gelöschten Konten erfolgt dies nach einer
bestätigten Rückmeldung des Kontendienstes. Gegen verspätete Verbindungsversuche bleiben
ausschließlich gehashte Raum-/Teilnehmerkennungen für 24 Stunden gespeichert. Dafür müssen
die Verbindungszeitgrenzen kürzer sein als diese Schutzfrist. Auch diese Bereinigung und
das Beenden bereits bestehender Medienverbindungen benötigen einen Betriebsnachweis.

Vor Aktivierung wird ein Kandidatenbericht ohne Aktionen geprüft. Der Betriebsnachweis muss
mindestens enthalten: geprüfte Versionen und Konfiguration, Bestandsmigration, geänderte
Neuanlagefristen, Login und bewusste Nutzung gegenüber Hintergrundverkehr, Monatsgrenzen,
mehrere Mandanten, gleichzeitigen Login, wiederholte Läufe, Löschung in allen angebundenen
Systemen sowie Suspendierung und Reaktivierung mit bereits geöffneten Sitzungen. Prüfungen
auf Pre-Dev und anschließende Fehlerüberwachung sind gesondert zu dokumentieren.

Umsetzung und Evidenz: [Kontenlebenszyklus #1172](https://github.com/OpenResilienceInitiative/ORISO-UserService/issues/1172).
Eine Quellcodeprüfung, ein erfolgreicher Testlauf, eine Freigabe und ein Betriebsnachweis
sind unterschiedliche Nachweisstufen; keine davon ersetzt die jeweils nächste.
