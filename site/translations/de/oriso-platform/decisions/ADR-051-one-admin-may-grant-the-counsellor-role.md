# ADR-051: Ein Admin allein darf die Beraterrolle vergeben und entziehen

- **Status:** Angenommen durch den Product Owner — 2026-12-24 (Frank)
- **Datum:** 2026-12-24
- **Entscheidungsverantwortlich:** Frank Gerhardt (Product Owner)
- **Ersetzt:** die Zwei-Personen-Regel in §5 des internen Architekturpapiers ADR-018 (befristeter Support-Zugang und Live-Handshake). Dieses Papier ist nicht das ADR-018 dieser Reihe, in dem es um die Erstantwort geht. Der Rest des internen Papiers gilt weiter.
- **Bezug:** ADR-045 (was Beratende eines anderen Trägers erreichen können)
- **Issue:** [ORISO-UserService#499](https://github.com/OpenResilienceInitiative/ORISO-UserService/issues/499), geschlossen als „not planned“

## In einfachen Worten

Wer als Admin Beratende verwalten darf, kann jemanden allein und mit einem Klick zur Beraterin oder zum Berater machen und ihr oder ihm die Rolle auch allein wieder entziehen. Das gilt für andere und für das eigene Konto. Ein früheres Papier verlangte zwei Personen: Der Plattform-Support beginnt, ein Admin der Beratungsstelle bestätigt. Dieser Schritt wurde nie fertig gebaut und entfällt.

Beispiel: Carla ist Admin bei Träger 1. Carla macht Dirk zum Berater oder trägt sich selbst ein. Niemand muss bestätigen. Verlässt Dirk die Beratungsstelle an einem Freitagabend, entzieht Carla ihm die Rolle sofort.

## Kontext

- Das interne ADR-018 §5 wollte, dass jede Vergabe und jeder Entzug der Beraterrolle von einem Global Support Admin begonnen und von einem Admin der Beratungsstelle in einem Live-Handshake bestätigt wird.
- Gebaut wurde nur der Handshake selbst. Der Zweck `IDENTITY_GRANT` steht im UserService, aber nach der Bestätigung passiert nichts. Jede bisherige Vergabe hat ein einzelner Admin gemacht.
- Support-Admins gehören zum technischen Träger 0. Ein Admin einer Beratungsstelle bei jedem anderen Träger wurde als zweite Person abgelehnt; der Weg mit zwei Personen hätte so also nicht funktioniert.

## Entscheidung

1. **Ein Admin genügt.** Wer die Beratenden einer Beratungsstelle verwalten darf, darf die Beraterrolle dort ohne zweite Person vergeben und auch ohne zweite Person wieder entziehen (ergänzt am 2026-12-30, Frank).
2. **Das gilt auch für das eigene Konto.**
3. **Die Reichweite ändert sich nicht.** Träger-Admins und Admins einer Beratungsstelle vergeben die Rolle weiterhin nur beim eigenen Träger und in den eigenen Beratungsstellen. Plattform-Admins behalten ihre plattformweite Reichweite und dürfen sie bei jedem Träger vergeben. Dieses ADR gibt keinem Admin mehr Einblick oder mehr Reichweite als zuvor.
4. **Auf `IDENTITY_GRANT` wird nichts aufgebaut.** Der Zweck bleibt ohne Wirkung im Code. ORISO-UserService#2032, das einem Admin eines anderen Trägers die Bestätigung erlaubt hätte, soll nicht zusammengeführt werden.
5. **Die anderen Handshakes bleiben.** Der Support-Zugang braucht weiter die Bestätigung der beratenden Person. Die Zwei-Personen-Regel beim Zurücksetzen der Zugangsdaten von Support-Admins oder Beratenden bleibt unberührt.

## Folgen

- Weniger Aufwand für kleine Beratungsstellen, in denen es oft keinen zweiten Admin gibt.
- Ein einziges Admin-Konto reicht, um Zugang zu Beratungsfällen zu schaffen. Wer ein solches Konto übernimmt, kann es so nutzen. Dieses Risiko ist akzeptiert; umso wichtiger ist der Schutz der Admin-Konten, vor allem durch einen zweiten Faktor.
- Wer später doch eine zweite Person will, braucht ein neues ADR.
