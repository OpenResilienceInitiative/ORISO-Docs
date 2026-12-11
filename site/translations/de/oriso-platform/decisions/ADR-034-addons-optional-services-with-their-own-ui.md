# ADR-034: Add-ons – optionale Dienste mit eigener Oberfläche, von der Plattform erkannt und pro Träger aktiviert

- **Status:** Vorgeschlagen, 2026-11-12. Beim DigiSucht-Kickoff besprochen (Caritas, delphi, BITS GmbH); Freigabe durch Produkt und Technik steht aus.
- **Datum:** 2026-11-06 (aktualisiert am 2026-11-12, 2026-11-13, 2026-11-16 und 2026-11-17 mit den Ergebnissen einer funktionierenden Implementierung)
- **Entscheider:** ORISO-Product-Owner und Plattformverantwortliche; BITS GmbH (DigiSucht) als Antragsteller
- **Bezug:** ADR-001 (Module pro Mandant und pro Beratungsstelle schaltbar), ADR-010 (serverseitig berechnete Freigabeliste pro Träger), ADR-011 (eine Domain, pfadbasiertes Routing unter `/service/*`), ADR-024 (Benachrichtigungsmatrix), ADR-030 (Activity Timeline), ADR-032 (Kalender der Berater:innen); `ORISO-Frontend/src/extensions` (Dateiersetzung zur Build-Zeit, von diesem ADR nicht verändert)
- **Referenzimplementierung:** [OpenResilienceInitiative/ORISO-AddonService](https://github.com/OpenResilienceInitiative/ORISO-AddonService); Demo-Add-on [BITS-GmbH/oriso-addon-digisucht-tools](https://github.com/BITS-GmbH/oriso-addon-digisucht-tools); Änderungen am Host in ORISO-Frontend, ORISO-Admin, ORISO-UserService und ORISO-Helm (PRs sind im PR dieses ADR verlinkt)

---

## Kontext

Die DigiSucht-Instanz braucht mehrere größere Funktionen, die ORISO nicht hat und die nur einige Träger wollen werden: neun digitale Beratungstools (interaktive Übungen wie Motivationswaage oder Konsumtagebuch), ein Umfragetool (Fragebögen in der Beratung und zeitlich begrenzte Auswertungen für ganze Nutzergruppen) und ein System zur Beratungsdokumentation. Die Ausschreibung von delphi verlangt, dass diese **modular gebaut, optional von anderen Instanzen nutzbar und ohne Änderung der Kernfunktionalität von ORISO** umgesetzt werden und dass sie in die gemeinsame Codebasis der Open Resilience Initiative integriert werden.

ORISO hat heute keinen Erweiterungspunkt zur Laufzeit:

- `ORISO-Frontend/src/extensions` ersetzt Quelldateien **zur Build-Zeit**. Das funktioniert für Theming (DigiSucht nutzt es für Schriften, Texte und seine Registrierungsseite), aber jede Überschreibung ist ein Fork einer einzelnen Datei: Sie kann die Datei, die sie ersetzt, nicht importieren und weicht unbemerkt ab, wenn sich Upstream ändert.
- Funktionen werden pro Träger über Mandanteneinstellungen (`feature…Enabled`-Flags) eingeschaltet. Das funktioniert nur für Code, der bereits im Kern liegt.
- Das Backend ist eine feste Menge von Spring-Diensten hinter ingress-nginx mit einem Ingress pro Dienst (`/service/users`, `/service/agencies`, …, ADR-011). nginx kann nicht zu Diensten routen, die es erst zur Laufzeit kennenlernt.

Würde man jede dieser Funktionen in den Kern einbauen, wüchse ORISO um drei große, von DigiSucht getriebene Module, die dann jeder andere Träger mittragen, reviewen und aktualisieren muss. Sie in Forks zu halten, widerspräche der Ausschreibung und würde die Plattform zersplittern.

## Entscheidungsgründe

- Neue Funktionen dürfen das Kernverhalten von ORISO nicht verändern und müssen pro Träger und pro Beratungsstelle schaltbar sein (ADR-001).
- Andere Betreiber müssen ein veröffentlichtes Add-on in ihre Instanz installieren können, wenn sie es wollen.
- Add-ons müssen sich wie ein Teil von ORISO anfühlen: derselbe Login, dasselbe Design, dieselbe Sprache und Anrede, angezeigt an den Stellen, an denen Nutzende bereits arbeiten.
- Admins verwalten Add-ons im bestehenden ORISO-Admin, nicht in einer eigenen Admin-Anwendung pro Add-on.
- Löschung, Datenexport und Benachrichtigungen müssen über Kern und Add-ons hinweg weiter funktionieren (DSGVO, Anforderungen der Ausschreibung).
- Der Betrieb bleibt auf Kubernetes und Helm gestützt (ADR-011) und ist beobachtbar wie jeder andere ORISO-Dienst.

## Entscheidung

Es werden **Add-ons** eingeführt: separat deployte Dienste, die ein Backend und ein Frontend-Bundle mitbringen, von der Plattform erkannt und pro Träger aktiviert werden. Ein neuer Kerndienst, der **AddonService**, verbindet sie mit ORISO.

```mermaid
flowchart LR
  B["Browser\nWeb-App with add-on UI\nORISO-Admin"] --> N["ingress-nginx\n(ADR-011)"]
  N -- "/service/users …" --> C["Core services\nUser, Tenant, Agency, ConsultingType"]
  N -- "/service/addons/**" --> S["AddonService (new)\nregistry, gateway, settings, stats"]
  S -- "short-lived signed token" --> A1["Add-on A\nbackend + UI bundle + own storage"]
  S -- "…" --> A2["Add-on B"]
  A1 -. "host API" .-> S
  S -. "context checks" .-> C
```

### 1. Was ein Add-on ist

- Ein Dienst in einem eigenen Kubernetes-Namespace (standardmäßig `addons`), mit eigenem Helm-Chart installiert und in einer beliebigen Sprache geschrieben; der Vertrag schreibt keine Technologie vor. Für Add-ons, die von der ORISO-Community gepflegt werden, wird Spring Boot empfohlen, weil es zu den Kerndiensten passt. Das Demo-Add-on ist ein kleiner Node-Dienst, um zu zeigen, dass der Vertrag nicht vom Stack abhängt.
- Es besitzt seinen eigenen Speicher. Es hat keinen direkten Zugriff auf MariaDB, MongoDB, Redis oder Matrix.
- Es trägt das Label `oriso.io/addon: "true"` an seinem Service und liefert unter `GET /.well-known/oriso-addon.json` ein **Manifest** aus.
- Es kann eine oder mehrere Apps enthalten.

Manifest (Vertrag `oriso-addon/v1`; `react` nennt die React-Hauptversion, die das Bundle vom Host erwartet (Abschnitt 4), `readme`, die kurze `description` der Apps (höchstens 200 Zeichen pro Sprache) und `screenshots` speisen ORISO-Admin (Abschnitt 5), `visibility` wird in Abschnitt 2 erklärt, `calendar` und `events` in Abschnitt 6; ein Export-Eintrag ist für Abschnitt 6 und `health` für Abschnitt 7 reserviert, beide werden noch nicht ausgewertet):

```json
{
  "name": "digisucht-tools",
  "version": "1.4.0",
  "contract": "oriso-addon/v1",
  "react": "^19",
  "readme": "https://raw.githubusercontent.com/BITS-GmbH/oriso-addon-digisucht-tools/main/docs/README.md",
  "apps": [{
    "id": "goals",
    "title": { "de": "Ausgangssituation und Ziele" },
    "description": { "de": "Fragebogen zu Beginn der Beratung, den Ratsuchende mit der Beratung teilen können" },
    "slots": ["asker.navigation", "consultant.session", "consultant.asker-profile"],
    "visibility": "dynamic",
    "icon": "/ui/icons/goals.svg",
    "screenshots": [{ "slot": "asker.navigation", "url": "https://raw.githubusercontent.com/BITS-GmbH/oriso-addon-digisucht-tools/main/docs/img/fragebogen.png", "caption": { "de": "Fragebogen der ratsuchenden Person" } }]
  }],
  "ui": "/ui/entry.js",
  "settings": "/schema/settings.json",
  "calendar": "/calendar",
  "stats": [{ "id": "released", "label": { "de": "Freigegebene Tools" }, "type": "count" }],
  "events": ["user.deleted", "session.deleted", "session.interaction"],
  "health": "/health"
}
```

### 2. Erkennung und Aktivierung

- Der AddonService listet alle 30 Sekunden die Services mit dem Label im Add-on-Namespace auf (lesende RBAC-Rechte auf Services in diesem Namespace) und liest jedes Manifest. Eine statische Liste in den Helm-Values ist der Rückfall für Umgebungen ohne Kubernetes-API.
- Ein erkanntes Add-on ist **verfügbar**, nicht aktiv. Die Aktivierung liegt im AddonService:
  - Ein **SuperAdmin** schaltet ein Add-on global ein oder aus (standardmäßig aus) und setzt einen **Modus pro Träger**:

    | Modus | Wirkung | Träger-Admins |
    |---|---|---|
    | `OFF` (Standard) | nicht verfügbar | sehen das Add-on nicht |
    | `TENANT` | der Träger entscheidet | sehen es und schalten es ein oder aus |
    | `ON` | immer an | sehen es, können es nicht ausschalten |
    | `ON_HIDDEN` | immer an für den Träger und alle seine Beratungsstellen | sehen es nicht |

    `ON_HIDDEN` ist für Add-ons gedacht, um die sich ein Träger nicht kümmern muss, zum Beispiel eines, das jeder Träger einer Instanz betreibt.
  - Träger-Admins können den Zustand des Trägers pro **Beratungsstelle** überschreiben (Modi `TENANT` und `ON`). Eine Überschreibung für eine Beratungsstelle wirkt nur, solange das Add-on für den Träger eingeschaltet ist; die Träger-Ebene ist daher immer ein vollständiger Ausschalter.
  - Bedienelemente, die ein Admin nicht verwenden darf, werden nicht angezeigt, statt deaktiviert angezeigt zu werden.
  - Wie in ADR-010 wird der wirksame Zustand serverseitig berechnet; ein Client erfährt nur die Add-ons, die für ihn selbst aktiviert sind.
- **Was eine Person sieht, wird in drei Stufen entschieden, alle im AddonService; die Oberfläche zeigt nur, was die Registry zurückgibt:**
  1. *Aktivierung (Betreiber, statisch):* der globale Schalter, der Modus pro Träger und die Überschreibungen pro Beratungsstelle. Die Registry wertet sie **im Kontext** aus: Die Web-App fragt mit denselben Headern `X-Oriso-Agency-Id` / `X-Oriso-Session-Id` wie bei ihren API-Aufrufen, sodass Berater:innen in einem Fall nur Add-ons sehen, die für die Beratungsstelle dieses Falls aktiviert sind, und ein deaktiviertes Add-on keine Schaltfläche, keine Kachel und keinen Menüeintrag zeigt. Ohne Kontext-Header verwendet die Registry die eigenen Beratungsstellen der aufrufenden Person (die Beratungsstellen von Berater:innen, die Beratungsstellen der Sitzungen von Ratsuchenden): Ein Add-on wird aufgeführt, wenn es für mindestens eine davon aktiviert ist.
  2. *Slot und Rolle (Manifest, statisch):* Der Slot entscheidet über die Zielgruppe (Abschnitt 4).
  3. *App-Zustand (Add-on, dynamisch):* Eine App, die im Manifest mit `"visibility": "dynamic"` markiert ist, wird nur aufgeführt, wenn das Add-on es für diese Person so angibt. Der AddonService fragt `GET /visibility` mit einem nutzerbezogenen Add-on-Token (einschließlich Beratungsstellen- und Sitzungskontext) und erhält pro App `visible` und optional eine `badge`-Zahl (zum Beispiel „1 neu“). Antworten werden pro Person und Kontext kurz zwischengespeichert. Antwortet das Add-on nicht rechtzeitig, bleibt eine dynamische App verborgen. Beispiel: Der Menüeintrag der ratsuchenden Person für ein Tool erscheint erst, wenn Berater:innen es freigegeben haben.
- **Vertrauensmodell:** Installierte Add-ons gelten als vertrauenswürdig. Der Betreiber entscheidet, was installiert wird; in v1 gibt es kein Berechtigungsmodell pro Add-on.

### 3. Backend: eine Route, ein Gateway

- Eine neue Ingress-Route `/service/addons/**` zeigt auf den AddonService. Kein Ingress pro Add-on, keine Änderung an bestehenden Routen (ADR-011).
- Für jede Anfrage an `/service/addons/<name>/api/**` validiert der AddonService das Keycloak-Token, prüft, ob das Add-on für Träger und Beratungsstelle der aufrufenden Person aktiviert ist, und leitet die Anfrage mit einem **kurzlebigen Token** nur für dieses Add-on weiter:
  - RS256, Aussteller `oriso-addonservice`, Audience = der Name des Add-ons, einige Minuten gültig.
  - Claims: Subject, Benutzername, Rollen, Mandant und gegebenenfalls Beratungsstelle, Sitzung und ratsuchende Person (`agencyId`, `sessionId`, `askerId`).
  - Die öffentlichen Schlüssel werden unter `/service/addons/.well-known/jwks.json` ausgeliefert, sodass Add-ons Tokens ohne gemeinsames Geheimnis und ohne Keycloak-Anbindung prüfen. Das eigene Token der Person verlässt den Kern nie.
- **Kontext wird geprüft, nicht ungeprüft übernommen.** Die Oberfläche fragt Kontext mit den Headern `X-Oriso-Agency-Id` und `X-Oriso-Session-Id` an. Der AddonService prüft die Beratungsstelle gegen die Mitgliedschaften der aufrufenden Person und die Sitzung gegen UserService (nur Berater:innen mit Zugriff auf diese Sitzung erhalten sie) und schreibt sie erst dann zusammen mit der ratsuchenden Person der Sitzung in das Token.
- **Kern-Sperren sind Add-ons bekannt.** Plattformweite Sperren wie die AVV-Sperre („neue Beratung gesperrt, bis der Träger den aktuellen AVV bestätigt hat“) werden Add-ons über die Host-API bereitgestellt (`GET /addons/host/gates`, Abschnitt 6), und jedes Add-on entscheidet selbst, was eine aktive Sperre für es bedeutet: Das Tools-Add-on zum Beispiel verweigert neue Freigaben, lässt aber bereits freigegebene Tools und Antworten nutzbar. Das Gateway kennt die Semantik der Add-ons nicht und blockiert daher nicht von sich aus. Betreiber aktivieren ein Add-on für einen Träger erst, wenn dessen AVV in Ordnung ist; eine harte Sperre im Gateway bleibt später möglich, falls ORISO sie will. Inaktivität von Konten erfordert keine Behandlung durch Add-ons: Ein gesperrtes Konto erhält kein Token und erreicht das Gateway daher nie.
- Add-ons rufen ORISO nur über die **Host-API** des AddonService auf (Abschnitt 6), authentifiziert mit ihrem eigenen Add-on-Token.

### 4. Frontend: Slots und ein Mount-Vertrag

Es gibt eine Art von Add-on. Es erklärt in seinem Manifest, in welchen **Slots** seine Apps erscheinen; der Slot entscheidet, wer die App sieht, wo und welchen Kontext sie erhält. Ein Add-on kann mehrere Slots nutzen; das Tools-Add-on gibt zum Beispiel Ratsuchenden eine eigene Seite und Berater:innen ein Panel in der Fallansicht.

| Slot | Zielgruppe | Ort | Kontext zusätzlich zu Person, Rolle und Träger |
|---|---|---|---|
| `asker.navigation` | Ratsuchende | eigene Seite in der Navigation der Web-App | keiner |
| `consultant.navigation` | Berater:innen | eigene Seite in der Navigation der Web-App | Beratungsstelle |
| `consultant.session` | Berater:innen | Seitenleiste in der Fallansicht | Beratungsstelle, offene Sitzung, deren ratsuchende Person |
| `consultant.asker-profile` | Berater:innen | Kachel in der Profilübersicht der ratsuchenden Person | Beratungsstelle, ratsuchende Person |
| `asker.session-menu` | Ratsuchende | Eintrag im Menü des Chats, öffnet die App in einer Seitenleiste des Chats | Beratungsstelle, offene Sitzung (als eigene Sitzung der ratsuchenden Person geprüft) |
| `consultant.session-menu` | Berater:innen | Eintrag im Menü des Chats, öffnet die App in der Seitenleiste der Fallansicht | Beratungsstelle, offene Sitzung, deren ratsuchende Person |
| `admin.page` | Admins | eigene Seite in ORISO-Admin | Admin-Ebene, Träger, gegebenenfalls Beratungsstelle |
| `registration.agency-finder` | Anonyme Besuchende | ersetzt den Schritt zur Auswahl der Beratungsstelle in der Registrierung | Träger, Locale, bis dahin bekanntes Thema und bekannte Postleitzahl |

- Wenn eine Person eine Add-on-App öffnet, lädt die Web-App oder ORISO-Admin das Bundle des Add-ons von `/service/addons/<name>/ui/…` (gleicher Ursprung, keine Änderung an Security-Headern) und bindet es in den Slot ein.
- **Bundles sind öffentlicher Code.** Ein Modulimport im Browser kann kein Bearer-Token senden, daher wird `/ui/**` ohne Authentifizierung ausgeliefert. Bundles dürfen nur Code enthalten, niemals Daten; alles Personenbezogene läuft über die authentifizierte API.
- Ein Add-on kann eine App innerhalb ihres Slots weiter nach Rolle einschränken; es kann die Zielgruppe eines Slots nicht erweitern.
- **Icons:** Eine App kann ein einfarbiges SVG aus ihrer eigenen UI-Route benennen (`"icon": "/ui/icons/goals.svg"`). Der Host verwendet es überall dort, wo seine eigenen Einträge Icons haben (Navigation, Chatmenü, Profilkacheln, Admin-Tabs), und zeichnet es als Maske in der Themenfarbe, sodass es den Farben des Trägers und aktiven Zuständen folgt. Ohne Icon wird ein Standard-Icon angezeigt. Seiten der Navigations-Slots nutzen die volle Inhaltsbreite.
- **Registrierung (`registration.agency-finder`):** Für Betreiber, die Menschen nach mehr als Postleitzahl und Thema einer Beratungsstelle zuordnen (zum Beispiel mit einem kurzen Fragebogen), kann ein Add-on den Schritt zur Auswahl der Beratungsstelle in der Kern-Registrierung übernehmen, und nur diesen Schritt. Kontoerstellung, Passwortregeln, Einwilligung und Rechtstexte bleiben im Kern. Das Add-on schließt mit `complete({ agencyId, topicId, postcode, consultingType, registrationRef })` ab; der Kern registriert dann die Person und reicht `registrationRef` weiter, und UserService veröffentlicht `user.registered` mit der neuen Nutzer-ID und dieser Referenz, sodass das Add-on die Antworten zuordnen kann, die es gespeichert hat, bevor das Konto existierte. Instanzen ohne ein solches Add-on behalten die normale Auswahl der Beratungsstelle.
  - Da es noch keinen Login gibt, wird das Add-on über einen öffentlichen Registry-Eintrag pro Träger aufgeführt (`GET /service/addons/public/registration?tenantId=…`) und über eine öffentliche Route `/service/addons/<name>/public/api/**` erreicht. Der AddonService lässt solche Anfragen nur für ein Add-on zu, das für diesen Träger in diesem Slot aktiviert ist, begrenzt die Rate pro Client und leitet mit einem anonymen Add-on-Token weiter, das den Träger und die Rolle `anonymous` trägt, aber keine Personen-Claims. Browser-Cookies und Header werden nicht weitergeleitet.
- **Lebenszyklus:** Das Bundle exportiert `bootstrap`, `mount(element, context)`, `unmount` und optional `update(context)`, die Form eines single-spa-Parcels, sodass Autorinnen und Autoren bestehende Adapter verwenden können. Mit `update` kann der Host einen neuen Kontext übergeben (zum Beispiel eine andere Sitzung), ohne neu einzubinden. `context` enthält Person und Rolle, Mandant, Locale einschließlich der Anrede (`de` / `de@informal`), die Theme-Tokens des Mandanten, den Slot-Kontext aus der Tabelle oben, einen an die eigene Route des Add-ons gebundenen API-Client, `navigate` und `notify`.
- **Gemeinsames React:** Der Host stellt sein React, den ReactDOM-Client und die JSX-Runtime auf `globalThis.__ORISO_ADDON_SHARED__` bereit. Ein Add-on verwendet diese, statt React mitzubündeln. So gibt es eine React-Instanz pro Seite, und ein Bundle kann ein einfaches ES-Modul ohne Build-Schritt sein. Andere Bibliotheken bündelt das Add-on selbst; UI-Komponenten kommen aus dem Kit des Hosts.
- **Komponenten-Kit:** Der Host stellt außerdem eine kleine, kuratierte Auswahl seiner eigenen Komponenten als `kit` auf demselben Global bereit, sodass Add-ons wie ORISO aussehen und sich verhalten, ohne dessen Design zu kopieren. Das Web-Kit (`@oriso/web-kit` 1.x) bietet `Provider`, `Button`, `TextField`, `Textarea`, `Checkbox`, `Select`, `RadioGroup`, `DatePicker`, `NumberField`, `Notice`, `Card`, `Headline` und `Spinner`, genug für Fragebögen und Dokumentationsformulare (Einfach- und Mehrfachauswahl, Datumsangaben, Zahlen mit Wertebereich, Dropdowns, Freitext).
  - Jede Kit-Komponente rendert die echte Kernkomponente (zum Beispiel `OrisoTextarea`, `M3Checkbox`, den Kern-`Button`) hinter eigenen, schlanken Props. Nur diese Props sind Vertrag; der Kern kann die Komponente dahinter umbauen.
  - Add-ons rendern in einer eigenen React-Root, außerhalb der Provider des Hosts. Sie umschließen ihren Baum mit dem `Provider` des Kits, der das Theme des Hosts einschließlich der Farben des Trägers liefert.
  - Kit-Komponenten behandeln Add-on-Text als Text: keine Übersetzungs-Lookups, kein HTML.
  - Autorinnen und Autoren importieren das Kit wie ein Paket (`import { Button } from '@oriso/web-kit'`). Ein kleines Bundler-Plugin bildet diesen Import und React auf das Global ab; der Host veröffentlicht ein reines Typpaket, das aus den Prop-Typen des Kits erzeugt wird. Kein Komponentencode wird in ein Add-on gebündelt.
  - Die Komponenten des Kits erscheinen im Storybook des Hosts unter „Add-ons“; das ist zugleich die Referenz für Autorinnen und Autoren.
  - ORISO-Admin verwendet eine andere Komponentenbibliothek (antd); ein Admin-Kit nach demselben Ansatz ist geplant und nicht Teil von v1. Bis dahin bringt eine `admin.page`-App ihre eigenen Komponenten mit.
- Add-ons liefern ihre eigenen Übersetzungen; der Host übergibt nur die aktive Locale.

### 5. Admin: Einstellungen, Statistiken und Admin-Seiten in ORISO-Admin

- **Beschreibung:** Das Manifest kann auf ein Markdown-`readme` verweisen, zum Beispiel im Repository des Add-ons, und bis zu sechs `screenshots` pro App auflisten, jeweils für einen ihrer Slots. Der AddonService lädt das Readme von einer Freigabeliste von Hosts (standardmäßig `raw.githubusercontent.com`, auch für Screenshots erforderlich), speichert es zwischen und löst relative Links auf. ORISO-Admin zeigt das Readme mit seinen Bildern auf der Seite des Add-ons, ohne rohes HTML, und listet jede App mit ihrer Kurzbeschreibung, lesbaren Slot-Namen (zum Beispiel „Beratende: Seitenleiste im Fall“) und ihren Screenshots. Bilder werden von diesem Host geladen; eine Instanz mit strenger Content Security Policy muss ihn daher erlauben.
- **Einstellungen** brauchen keine Oberfläche vom Add-on: Das Manifest verweist auf ein **JSON Schema**, ORISO-Admin rendert das Formular, und der AddonService speichert die Werte und stellt sie dem Add-on über die Host-API bereit. v1 unterstützt eine bewusst kleine Teilmenge: ein Objekt aus `string`-, `boolean`-, `number`- und `integer`-Properties mit `title`, `description` und `default`, dazu `enum` und `maxLength` für Strings sowie `minimum`/`maximum` für Zahlen. Werte werden in der Reihenfolge **Schema-Standardwerte, Träger, Beratungsstelle** zusammengeführt.
- **Statistiken:** Das Manifest deklariert sie (ID, Bezeichnung, Typ). Der AddonService holt aggregierte, anonyme Werte pro Träger von `/stats?tenantId=…` des Add-ons mit einem Service-Token (Rolle `addon-service`); Add-ons senden nie von sich aus. ORISO-Admin zeigt sie als Kacheln.
- **Admin-Seiten** (`admin.page`) sind für Add-ons gedacht, deren Verwaltung mehr als Konfiguration ist, zum Beispiel der Umfrage-Editor. ORISO-Admin führt sie in seiner Navigation auf und bindet sie mit demselben Vertrag ein wie die Web-App.

### 6. Host-API und Lebenszyklus-Ereignisse

- **Einstellungen:** `GET /addons/host/settings` liefert die wirksamen Einstellungen für Träger und Beratungsstelle des Tokens.
- **Kern-Sperren:** `GET /addons/host/gates` liefert die Sperren des Trägers aus dem Token, heute die AVV-Sperre (Status, unterzeichnet, `newCounsellingAllowed`, Übergangsfrist, Stichtag), gelesen aus dem TenantService und kurz zwischengespeichert.
- **Kontext:** `GET /addons/host/context` löst die Sitzungen (Beratungsstelle, Berater:innen, Status), Beratungsstellen und Berater:innen der Person aus dem Token auf oder, für Berater:innen in einer geprüften Sitzung, die der ratsuchenden Person dieser Sitzung; immer innerhalb des Trägers aus dem Token und, wenn das Token eine Beratungsstelle enthält, innerhalb dieser Beratungsstelle. Der AddonService liest das aus UserService (`GET /users/addon-context`, technische Rolle) und speichert es kurz zwischen.
- **Benachrichtigungen:** Ein Add-on bittet den Kern, eine Person zu benachrichtigen (zum Beispiel „für dich wurde ein neues Tool freigegeben“), mit einem Titel, einem kurzen Text, einem Link zurück ins Add-on und einem Flag: wichtig oder nicht. Es wählt nie einen Kanal. Der Kern stellt über seine bestehenden Kanäle zu (Activity Timeline, E-Mail, Push; ADR-024, ADR-030), gemäß den eigenen Benachrichtigungseinstellungen der Person, und adressiert nur Personen innerhalb des Kontexts der aufrufenden Person: den Träger der aufrufenden Person, Ratsuchende nur über eine Sitzung, auf die die aufrufende Person zugreifen darf, und die Berater:innen einer ratsuchenden Person (`recipient: "counsellors"`) nur für die ratsuchende Person selbst oder für Berater:innen in deren Sitzung. Add-ons haben keine eigene Mail-Konfiguration; ist Mail im Kern ausgeschaltet, ist sie auch für Add-ons aus.
- **Audit-Einträge (nur schreibend):** Ein Add-on meldet prüfungsrelevante Aktionen (zum Beispiel „Berater:innen Person hat Tool X für ratsuchende Person Y freigegeben“). Der AddonService versieht jeden Eintrag mit handelnder Person, Zeit, Träger und Add-on, speichert ihn, und ORISO-Admin zeigt ihn in seinem bestehenden Bereich Logs neben den Audit-Logs des Kerns, mit denselben Sichtbarkeitsregeln pro Admin-Ebene. Add-ons können nur Einträge schreiben; sie können das Log nicht lesen, nicht einmal ihre eigenen Einträge.
- **Kalendereinträge (nur lesend):** Ein Add-on kann erklären, dass es datierte Einträge wie Termine, Fristen oder Erinnerungen hat. Der Kern fragt es nach den Einträgen einer Person in einem Zeitraum, so wie er Statistiken abruft, und zeigt sie im Kalender der Berater:innen (ADR-032) zusammen mit seinen eigenen Terminen. Jeder Eintrag hat einen Titel, einen Beginn (und optional ein Ende), eine Art und einen Link ins Add-on. Der Kalender zeigt und verlinkt nur; Buchen, Verschieben oder Absagen geschieht im Add-on.
- **Datenexport:** Add-ons stellen einen Export-Endpunkt bereit; der zentrale Export sammelt ihn ein, konfigurierbar pro Admin-Ebene, wie es die Ausschreibung verlangt. Noch nicht implementiert; es hängt vom zentralen Export ab.
- **Lebenszyklus-Ereignisse** über RabbitMQ (bereits Teil der Plattform): UserService veröffentlicht `user.deleted`, `session.deleted`, `user.registered` (mit der `registrationRef` eines Registrierungs-Add-ons) und `session.interaction` (Berater:innen haben in einer Sitzung geschrieben, ein Anruf wurde beendet, ein Termin hat stattgefunden; Sitzung, Beratungsstelle, Berater:innen, Art und Zeit, nie Inhalte, pro Sitzung zusammengefasst, damit ein Chat nicht ein Ereignis pro Nachricht erzeugt; zum Beispiel für Erinnerungen ans Dokumentieren), TenantService `tenant.deleted`, auf dem Topic-Exchange `oriso.lifecycle`, nachdem die Löschung in der Datenbank festgeschrieben ist (nur IDs, keine personenbezogenen Daten). Der AddonService konsumiert sie mit einer eigenen dauerhaften Queue und leitet jedes Ereignis an jedes Add-on weiter, das dessen Typ in den `events` seines Manifests aufführt, als `POST /events` mit einem Service-Token; Zustellungen werden gespeichert und mit wachsenden Pausen wiederholt, sodass ein Add-on, das ausgefallen ist, sie später erhält. Add-ons brauchen daher keinen Zugriff auf RabbitMQ. Handler müssen **idempotent sein und unbekannte IDs tolerieren**: Ein Träger, der innerhalb einer Sekunde angelegt und zurückgerollt wird, erzeugt trotzdem ein Löschereignis, und Ereignisse können doppelt ankommen.

### 7. Betrieb

- Network Policies erlauben Verkehr in den Add-on-Namespace nur vom AddonService; ausgehend nur zur Host-API des AddonService und zum eigenen Speicher des Add-ons.
- Jedes Add-on stellt seine Health-Route und OpenTelemetry bereit und erscheint im Health Dashboard und in SigNoz wie ein Kerndienst.
- Der AddonService kann ein Add-on jederzeit pro Träger oder global ausschalten.
- Der AddonService ist Teil des ORISO-Helm-Charts und standardmäßig deaktiviert. Sein Image wird wie das der anderen Dienste als `ghcr.io/openresilienceinitiative/oriso-addonservice` veröffentlicht (`latest` aus main, `dev` aus dev, Versionen aus `release/addonservice-<version>`).

### 8. Versionierung

- Der Vertrag ist versioniert (`oriso-addon/v1`), unabhängig von ORISO-Releases. Inkompatible Änderungen erfordern eine neue Vertragsversion; der AddonService kann während eines Übergangs mehr als eine Version bedienen.
- Das Kit hat eine eigene Version (`kit.version` auf dem Global). Das Entfernen einer Kit-Komponente oder das Ändern ihrer Props ist eine inkompatible Änderung des Kits; das Hinzufügen von Komponenten nicht.
- Jedes ORISO-Release gibt an, welche Vertragsversionen seine Web-App, ORISO-Admin und der AddonService unterstützen. Betreiber, die auf einer älteren Release-Linie bleiben, brauchen die Host-Seite dorthin zurückportiert; die Referenzimplementierung wurde für die DigiSucht-Testinstanz auf 2.0.15 zurückportiert.

## Folgen

**Positiv**

- Große, trägerspezifische Funktionen bleiben aus dem Kern und seiner Review-Warteschlange heraus; der Kern wächst um einen Dienst und eine kleine Menge von Frontend-Slots.
- Add-ons werden unabhängig veröffentlicht; ORISO-Upgrades warten nicht auf Partner.
- Andere Betreiber können veröffentlichte Add-ons installieren und für ihre eigenen Träger aktivieren.
- Ein Ort für Authentifizierung, Aktivierung, Kern-Sperren, Logging und den Notausschalter.

**Negativ / Aufwand**

- Ein neuer Kerndienst, der gebaut und betrieben werden muss, und ein öffentlicher Vertrag, den ORISO stabil halten muss.
- Gemeinsames React koppelt Add-ons an die React-Hauptversion des Hosts; ein Upgrade der React-Hauptversion in ORISO braucht eine Ankündigung und kompatible Add-on-Releases.
- Die Props des Kits sind öffentliche API. ORISO muss sie stabil halten, auch wenn es die Komponenten dahinter umbaut; deshalb bleibt das Kit klein.
- Vertrauenswürdige Add-ons, die in der Seite laufen, können sehen, was die Seite sehen kann. Das ist nur akzeptabel, weil Betreiber auswählen, was sie installieren; es muss in der Betreiberdokumentation stehen.
- ORISO-Admin braucht ein JSON-Schema-Formular, Statistikkacheln und denselben Slot-Loader wie die Web-App.

## Erwogene Optionen

- **Die Funktionen in den Kern einbauen.** Verworfen: widerspricht der Anforderung der Ausschreibung „Kern unverändert“ und lässt jeden Träger DigiSucht-spezifische Module mittragen.
- **Nur Dateiersetzung zur Build-Zeit (`src/extensions`).** Verworfen: keine Lösung für das Backend, jede Überschreibung ist ein Fork einer Upstream-Datei, nichts kann mit anderen Instanzen geteilt werden. Sie bleibt als Theming-Mechanismus bestehen.
- **Ein Ingress pro Add-on, kein Gateway.** Verworfen: Jedes Add-on müsste Keycloak-Tokens, Aktivierung und Kern-Sperren selbst prüfen, es gibt keinen zentralen Notausschalter, und jede Installation berührt die Ingress-Konfiguration.
- **Integration nur über Iframes.** Für v1 verworfen: stärkste Isolation, aber kein gemeinsames Theme oder React und ein umständliches Layout in Slots. Kann später als zweiter Integrationsmodus für nicht vertrauenswürdige Add-ons ergänzt werden.
- **Ein Berechtigungs- oder Scope-Modell pro Add-on.** Zurückgestellt: Bei vom Betreiber installierten, vertrauenswürdigen Add-ons bringt es in v1 Freigabeaufwand ohne echten Gewinn.
- **Ein eigenes, aus dem Kern herausgelöstes Komponentenpaket (`@oriso/ui`).** Nicht jetzt: die sauberste Trennung, aber eine große Herauslösung, die beide Frontends übernehmen müssten. Das Kit gibt Add-ons dieselben Importe, ohne Code zu verschieben, und seine Prop-Typen sind ein natürlicher Ausgangspunkt, falls das Paket später kommt.
- **Module Federation für Host-Komponenten.** Verworfen: Sie löst dasselbe Problem mit mehr Maschinerie, und die Web-App (webpack) und ORISO-Admin (Vite) bräuchten zwei unterschiedliche Federation-Setups. Das Teilen über das bestehende Global braucht keines davon.
- **Aktivierung als Mandanteneinstellungen im TenantService.** Verworfen: Überschreibungen pro Beratungsstelle und Zustand pro Add-on würden dem TenantService einen zweiten, anders geformten Einstellungsspeicher hinzufügen; der AddonService besitzt bereits die Registry und die Gateway-Prüfung.
