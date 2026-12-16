# ADR-035: Statistik-Leser — eine schreibgeschützte Statistikrolle

- **Status:** Angenommen durch den Product Owner — 2026-11-17 (Frank; vier Produktfragen beantwortet). Technische Prüfung in den Liefer-PRs ausstehend.
- **Datum:** 2026-11-17
- **Entscheidungsverantwortlich:** Frank Gerhardt (Product Owner)
- **Bezug:** ADR-013 (2FA über das mitgelieferte OTP-Config-SPI), ADR-027 (eingeschränkte Aufgabenidentitäten, native Keycloak-Grenzen), ADR-023 (Governance von Plattform und Träger)
- **Issue:** [ORISO-UserService#1666](https://github.com/OpenResilienceInitiative/ORISO-UserService/issues/1666)

## In einfachen Worten

Manche Menschen müssen nur die Plattformstatistik lesen: ein Fördermittelgeber, die Zentrale, eine Evaluatorin. Bisher ließen sich ihnen die Zahlen nur zeigen, indem man sie zu Plattformadministratoren machte, und ein Plattformadministrator kann alles ändern. Dieser ADR ergänzt eine eigene Kontoart, den **Statistik-Leser**. Nur ein Plattformadministrator kann einen solchen anlegen, direkt im Admin. Die Person sieht das Statistik-Panel der Plattform, kann die Zahlen bis auf einen Träger und seine Beratungsstellen aufschlüsseln und die CSV herunterladen. Sie sieht nichts anderes und kann nichts ändern. Jede andere Seite und jede andere Anfrage wird vom Server abgelehnt, nicht nur im Admin ausgeblendet. 2FA ist Pflicht, bevor irgendeine Zahl angezeigt wird.

**Einordnung im Rollenmodell (Frank, 2026-12-08):** Der Statistik-Leser ist eine eingeschränkte, schreibgeschützte Variante der Familie **Platform Admin**, keine sechste Rollenfamilie. ORISO behält seine fünf Familien (Platform Admin, Tenant Admin, Counselor Admin, Counselor, Client); eine Familie kann auf mehr als eine Keycloak-Rolle abgebildet werden, wie Tenant Admin mit `tenant-admin` und `single-tenant-admin`. Die unten beschriebene eigene Keycloak-Rolle ist der Weg, auf dem der Server diese Variante durchsetzt.

## Kontext

Das Statistik-Panel der Plattform wird von `GET /useradmin/statistics/dashboard` (und `/tutorials`) in UserService bereitgestellt. Die CSV wird im Browser aus denselben Daten erzeugt, daher gibt es keinen Export-Endpunkt, der eigens geschützt werden müsste. Die Namen von Trägern und Beratungsstellen stammen aus Admin-Abfragen in TenantService und AgencyService, die auch deutlich mehr als Namen zurückgeben.

Ein „reduzierter Plattformadministrator“ (Rollen der Plattformadministratoren abzüglich einiger Berechtigungen) wurde abgelehnt: Prüfungen auf Plattformadministrator in den Diensten richten sich nach `tenant-admin` + `agency-admin` auf Mandant 0, und jede neue Funktion müsste daran denken, die reduzierte Variante auszuschließen. Ein fehlender Ausschluss würde stillschweigend Schreibzugriff gewähren.

## Entscheidung

1. **Eigene Rolle, eigener Typ.** Keycloak-Realm-Rolle `statistics-reader` (einfach, nie zusammengesetzt, nie Teil der Standardrollen). UserService ordnet sie genau einer Authority zu, `AUTHORIZATION_STATISTICS_READER`, und speichert das Konto als Admin-Typ `STATISTICS`, immer auf dem Plattform-Mandanten 0. Es hält nie `user-admin`, `tenant-admin`, `agency-admin` oder eine andere Rolle.
2. **Nur von Plattformadministratoren angelegt**, direkt im Admin (`/useradmin/statisticsreaders`, Prüfung auf Plattformadministrator). Es gibt keine Einladung, keine Selbstregistrierung und keinen Weg für Administratoren von Trägern oder Beratungsstellen.
3. **Freigabeliste, keine Sperrliste.** Der Leser darf aufrufen: die Dashboard- und Tutorial-Statistik (nur mit Mandant 0 und einem aktiven OTP-Zugang), seinen eigenen Endpunkt `/users/data`, die Passwortänderung, die 2FA-Einrichtung und die reinen Namensabfragen unten. Jeder andere Endpunkt bleibt durch die bestehenden `denyAll`-Rückfälle gesperrt. Routen, die nur „authentifiziert“ verlangen, werden einzeln geprüft: Handshakes und Support-Räume lehnen nun ein Token ab, das nichts außer der Leser-Authority trägt; der Heartbeat für Kontoinaktivität bleibt offen, weil der Admin ihn braucht. Neue Endpunkte sind für den Leser gesperrt, sofern sie die Authority nicht ausdrücklich nennen.
4. **Im Panel dieselbe Ansicht wie ein Plattformadministrator**, einschließlich des Drilldowns auf Träger und Beratungsstelle und der Tutorial-Zahlen. Die Unterdrückung kleiner Zellen gilt unverändert. Nicht enthalten: die Karte mit den Statistikeinstellungen und deren Protokoll.
5. **2FA ist Pflicht und wird auf dem Server durchgesetzt.** Die Statistik-Endpunkte antworten mit 403, solange der Leser keinen aktiven OTP-Zugang hat; ein nicht lesbarer OTP-Zustand gilt als „nicht aktiv“. Keine Konfigurationseigenschaft kann OTP für diese Rolle abschalten.
6. **Nur Namen.** TenantService und AgencyService erhalten je einen Endpunkt nur für Namen (`id`, `name` und bei Beratungsstellen `tenantId`) für den Leser und Plattformadministratoren. Die Admin-Suchendpunkte bleiben für den Leser geschlossen.
7. **Passwort.** Das Konto wird mit einem zufälligen Passwort angelegt, das niemand sieht; die Person erhält die bestehende Admin-E-Mail „Passwort festlegen“.

## Folgen

- Jede neue Statistikfunktion entscheidet ausdrücklich, ob der Leser sie sehen darf. Der Standard ist nein.
- Ein Plattformadministrator kann einen Leser sofort löschen; die Löschung wird im Löschprotokoll als `STATISTICS_READER` erfasst.
- `admin.type` wird von `VARCHAR(6)` auf `VARCHAR(16)` erweitert; die alte Breite konnte auch `SUPPORT` nicht aufnehmen.
- Die E-Mail „Passwort festlegen“ ist die Vorlage zum Zurücksetzen, kein Willkommenstext. Ein eigener Willkommenstext ist eine mögliche Folgearbeit.
- Ein Statistik-Leser kann nicht über die Aktion „Beratendenidentität gewähren“ zu einer beratenden Person gemacht werden; diese Aktion lehnt den Admin-Typ `STATISTICS` ab.
- Laufende Keycloak-Realms brauchen `scripts/keycloak-apply-statistics-reader-role.sh` (ORISO-Keycloak), bevor der erste Leser angelegt wird; ohne die Rolle schlägt das Anlegen mit `ROLE_NOT_FOUND` fehl und wird zurückgerollt.

## Akzeptierte Risiken

Ein Sicherheitsreview der vier Backend-Branches (17. Nov. 2026) fand kein kritisches oder schwerwiegendes Problem. Diese kleineren Punkte werden bewusst akzeptiert:

- **Die Namensabfragen liegen nicht hinter der 2FA-Prüfung.** Ein Leser ohne 2FA kann die Liste der Namen von Trägern und Beratungsstellen lesen. Namen von Beratungsstellen werden anonymen Besuchenden bereits bei der Registrierung angezeigt; die Zahlen bleiben hinter 2FA.
- **Die 2FA-Prüfung betrachtet das Konto, nicht die Anmeldung.** Der Server prüft, dass der Leser eine aktive 2FA-App hat, nicht, dass gerade diese Anmeldung sie verwendet hat. Sobald die App eingerichtet ist, fragt Keycloak bei jeder Anmeldung nach dem Code, daher spielt die Lücke nur eine Rolle, wenn der Anmeldeablauf von Keycloak geändert wird.
- **Die Keycloak-Kontoseite bleibt für den Leser offen**, wie für jedes ORISO-Konto (eigener Name, Passwort, 2FA). Sie gibt keinen Zugriff auf Statistiken oder andere Konten.
- **Die Liste der Mandantennamen enthält inaktive Träger**, damit ältere Statistikzeilen einen Namen behalten.
- **Die Einrichtungs-E-Mail ist der Text zum Zurücksetzen des Passworts.** Ein richtiger Willkommenstext ist eine Folgearbeit.

**Für Entwickler — Durchsetzungspunkte (überspringen, wenn nur die Entscheidung gebraucht wird):**

```text
UserService  SecurityConfig: /useradmin/statisticsreaders/** -> isPlatformAdmin
             dashboard/tutorials -> existing admin authorities OR (authority + realm role + tenantId 0)
             StatisticsReaderSecondFactorGate: OTP setup == true, fail closed
             IdentityConfig.isOtpAllowed: statistics-reader always true
             handshakes/**, support-rooms/** -> authenticated but not reader-only
             GrantConsultantIdentityService: refuses AdminType.STATISTICS
Admin        ADMIN_PORTAL_ROLES, MANDATORY_TWO_FACTOR_ROLES, Statistic.read only, all other routes -> /admin/statistic
Keycloak     realm.json role + idempotent kcadm script; tests: not composite, not default
Tenant/Agency  names-only endpoints; admin search unchanged
```
