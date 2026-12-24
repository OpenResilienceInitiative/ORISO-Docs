# ADR-037: Vertrag für persönliche Anzeige und Farben

- **Status:** Zur Prüfung durch Produkt und Engineering vorgeschlagen, 20. November 2026.
- **Entscheidungsverantwortlich:** Frank Gerhardt (Product Owner).
- **Bezug:** [Wayfinder zum Farbsystem](https://github.com/OpenResilienceInitiative/ORISO-Docs/issues/144), [Entscheidung zum hohen Kontrast](https://github.com/OpenResilienceInitiative/ORISO-Docs/issues/150), [Lieferung und Abnahme](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/1134#reviewer-test-plan).

## Kontext

Menschen müssen ORISO auf unterschiedlichen Bildschirmen und bei unterschiedlichem Licht bequem lesen können. Eine persönliche Anzeigewahl gehört der Person, die die Oberfläche nutzt. Das Branding eines Anbieters gehört dem Anbieter. Werden diese Bereiche getrennt gehalten, kann jemand Textgröße oder Kontrast erhöhen, ohne zu ändern, wie die Seite für andere aussieht. Die bestehenden Anbieterberechtigungen und die Mail-Palette bleiben die Referenz für diese Oberflächen. [Erscheinungsbild des Anbieters](ADR-010-platform-controlled-per-tenant-appearance-allowlist.md) · [Mail-Branding](ADR-026-tenant-branding-contract-for-email.md)

## Produktvertrag

| Bereich | Regel |
| --- | --- |
| Zugang zu den Einstellungen | Ratsuchende erhalten einen sichtbaren Eintrag **Anzeige** (**Display**), wobei die erste Größenänderung mit zwei Klicks erreichbar ist. Berater:innen und Admin-Nutzende verwenden ihr eigenes Profil. Die anonyme Anmeldung folgt dem hellen oder dunklen Schema des Systems. |
| Erscheinungsbild | **System**, **Hell** und **Dunkel** sind unabhängig vom Kontrast **Standard**, **Mittel** und **Hoch** und von der Textgröße. Standard behält die gewohnten grauen Voreinstellungen. |
| Barrierefreiheit | Alle Modi zielen auf WCAG 2.2 AA, einschließlich Tastaturzugang, Bedienung mit Screenreader, Fokus, Reflow und anwendbarem Nicht-Text-Kontrast. Hoch zielt zusätzlich auf erhöhten Textkontrast von 7:1 für normalen Text und 4,5:1 für großen Text nach SC 1.4.6. [WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [Erhöhter Textkontrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced.html) |
| Wartebereich | Bei 150 % auf dem Referenz-Desktop bleiben alle drei Karten in einer horizontalen Reihe. Auf einem schmalen Smartphone passt der Text jeder Karte in die sichtbare Breite und bricht um, ohne die gewählte Größe zu verringern. Pfeile, Wischen und Schrittsteuerung erreichen die gesamte Abfolge, soweit zutreffend. Die letzte Karte, die Lesereihenfolge und die Hauptaktion bei 200 % und 320 CSS-px verifizieren. Browser-Zoom und Textgröße der App getrennt testen. [Textgröße ändern](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) · [Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) |
| Eingebettetes 1:1-Video | Ein heller Host öffnet einen hellen Anruf. Ein dunkler Host öffnet einen dunklen Anruf. Das Widget folgt Kontrast und Textgröße der Person beim Eintritt und während des Anrufs. Änderungen lassen Verbindung und Medien weiterlaufen. Reine Audioanrufe und Gruppenanrufe behalten ihre bestehenden Voreinstellungen. |

## Technische Entscheidungen

- Die bestehenden Farbgeneratoren und semantischen Rollen in den Anwendungen und in Storybook verwenden. Jede Vordergrundfarbe gegen ihre tatsächliche Fläche prüfen, einschließlich Fokus, ausgewählter Zustände, Portale und nativer Steuerelemente. Die Plattform ist für funktionale Farbrollen zuständig. Anbieter liefern erlaubte Ausgangsfarben. Eine wärmere oder kühlere neutrale Palette und sichere Ableitungen der Akzentfarbe halten die Hierarchie lesbar. Das bestehende Mail-Fixture sowie bewusst gewählte Illustrations- und Avatarfarben bleiben erhalten.
- Das wirksame Erscheinungsbild aus lokalen Informationen anwenden, bevor die angemeldete Oberfläche angezeigt wird. Den authentifizierten Geltungsbereich auflösen, bevor ein persönlicher Wert gelesen wird. Die unterstützten Anzeigesteuerelemente und relativen Textrollen wiederverwenden, damit die Basisschriftgröße und der Zoom des Browsers weiterhin funktionieren. Verweigerten Speicher, Kontowechsel und erzwungene Systemfarben testen.
- Schema, Kontrast und Textgröße in der anfänglichen Widget-Konfiguration des 1:1-Videos und über die bestehende Theme-Aktion senden, sobald diese bereit ist. Die Werte von Host und Widget gegen das generierte Stylesheet verifizieren. Der aktive Raum und die Medienspuren müssen bei Änderungen des Erscheinungsbilds stabil bleiben.

## Verhalten der Kandidaten und offene Entscheidungen

Der Frontend-Kandidat verwendet Browserspeicher, der auf das authentifizierte Konto und den Mandanten beschränkt ist. Er stellt die Einstellungen wieder her, wenn die angemeldete App erneut geöffnet wird. Der aktuelle Admin-Kandidat stellt die Einstellungen beim Neuladen im selben Tab über beschränkten Session Storage wieder her. Am 24. Dezember 2026 hat der Product Owner entschieden: Das Frontend behält Farbschema, Kontrast und Textgröße auch nach dem Abmelden auf dem Gerät, je Konto unter einem gehashten Schlüssel ohne Namen oder Inhalte. Wer Dunkelmodus oder große Schrift braucht, darf diese Wahl nicht bei jeder Anmeldung verlieren. Admin löscht die aktive Einstellung weiterhin beim ausdrücklichen Abmelden; länger gültige Admin-Einstellungen brauchen eine Produktprüfung. Die Synchronisation zwischen Geräten ist eine eigene Entscheidung im selben Wayfinder.

Die Kandidaten starten mit System, Standard und 100 %. Frontend bietet 90, 100, 125, 150, 175 und 200 %. Admin bietet 100, 125, 150 und 200 %. Die endgültigen Größenstufen, die automatische Zuordnung aus der Kontrasteinstellung des Betriebssystems und der Bereich des Warm-kühl-Reglers des Anbieters bleiben offen. Bestehende Arbeit verwendet 5,5:1 für normalen Text bei Mittel als Pilotziel. [Neutrale Palette des Anbieters](https://github.com/OpenResilienceInitiative/ORISO-Docs/issues/152)

## Abnahme

Die bereitgestellten Revisionen in Safari, Firefox und Chrome mit ratsuchender Person, beratender Person und beiden Admin-Rollen prüfen. Die sichtbaren Steuerelemente mit nativen assistiven Technologien verifizieren, das 1:1-Video mit einer echten Matrix-Einladung und zwei Teilnehmenden. Das Storybook-Inventar, gemessene Kontrastpaare und sichtbare Vorher-nachher-Zustände neben den Rollenprüfungen aufbewahren. [Abnahme-Checkliste für Entwickler](https://github.com/OpenResilienceInitiative/ORISO-Frontend/issues/1134#reviewer-test-plan)
