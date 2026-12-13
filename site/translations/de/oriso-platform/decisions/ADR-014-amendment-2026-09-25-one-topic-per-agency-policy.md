# Änderung zu ADR-014 vom 2026-09-25: Plattformregel „ein Fachbereich pro Beratungsstelle“

- **Status:** Angenommen — 2026-09-26 durch den Product Owner, unter der hier umgesetzten Bedingung: Plattformadministratoren schalten die Regel über einen Schalter in den globalen Einstellungen ein oder aus (ORISO-UserService#1264, Slice C4)
- **Entscheider:** Frank (Product Owner, Entscheidung vom 2026-09-26) + KI
- **Ändert:** `ADR-014-shared-legal-text-objects-multi-topic-agencies-topic-before-consent.md`
- **Bezug:** ORISO-AgencyService#132 (Beratungsstellen mit mehreren Fachbereichen), `ADR-003` Entscheidung #3

## Kontext

ADR-014 hat Beratungsstellen wieder mehrere Fachbereiche erlaubt: Eine Beratungsstelle kann mehrere
Fachbereiche anbieten. Die Caritas braucht als Betreiberin auf ihrer Plattform die umgekehrte Regel:
Jede Beratungsstelle hat genau einen Fachbereich. Andere Betreiber brauchen weiterhin Beratungsstellen
mit mehreren Fachbereichen, deshalb darf sich das Datenmodell nicht ändern.

## Entscheidung

1. **Ein globaler Schalter, standardmäßig aus.** Die Plattformeinstellung `oneTopicPerAgencyEnabled`
   liegt in den Anwendungseinstellungen (ConsultingTypeService, `/settings` und `/settingsadmin`). Sie
   ist ausschließlich eine Regel auf Plattformebene: Es gibt keine Abweichung pro Träger oder pro
   Beratungsstelle.
2. **Das Datenmodell bleibt mehrfachfähig.** `agency_topic` und `UNIQUE(agency_id, topic_id)` bleiben
   unverändert. Der Schalter wird dort durchgesetzt, wo Fachbereiche geschrieben werden (Anlegen und
   Ändern einer Beratungsstelle im AgencyService), nicht im Schema.
3. **Wenn der Schalter an ist,** darf eine Beratungsstelle höchstens einen Fachbereich haben. Ein
   Anlegen oder Ändern, nach dem sie mehr als einen Fachbereich hätte, davon einer neu, erhält `409`
   mit dem Grund `ONE_TOPIC_PER_AGENCY`.
4. **Bestehende Beratungsstellen mit mehreren Fachbereichen werden nicht automatisch geändert.** Sie
   können ihre Fachbereiche behalten, entfernen oder erneut speichern, aber keinen hinzugewinnen,
   solange sie mehr als einen haben.
5. **Admin-Oberfläche:** Der Schalter ist ein Ein-/Aus-Schalter auf der Seite „Globale Einstellungen“. Bei
   eingeschaltetem Schalter erlaubt die Fachbereichsauswahl der Beratungsstelle nur eine Auswahl. Eine
   Beratungsstelle, die bereits mehrere Fachbereiche hat, zeigt alle mit einem Hinweis an, statt
   stillschweigend welche wegzulassen (deaktivieren, nicht verstecken).

## Folgen

- Betreiber wählen die Regel ohne Migration und ohne Codeänderung. Der Server übernimmt einen
  Wechsel innerhalb von Sekunden: Der AgencyService liest das Flag bei jedem Speichern, das einen
  Fachbereich hinzufügt, ohne Zwischenspeicher. Andere Admins sehen den neuen Auswahlmodus erst nach einem Neuladen
  der Admin-Oberfläche.
- Ältere Beratungsstellen mit mehreren Fachbereichen bleiben gültige Daten. Sie zu bereinigen ist ein
  manueller, bewusster Schritt.
- Harte Einschränkung, im Fehlerfall geschlossen: Wenn die Einstellungen nicht lesbar sind, wird ein
  Speichern, das einen Fachbereich hinzufügen würde, mit `503` und dem Grund `SETTINGS_UNAVAILABLE`
  abgelehnt. Speichervorgänge, die keinen Fachbereich hinzufügen, sind nicht betroffen.
- Die Aktion „Fachbereich bei Beratungsstelle B hinzufügen“ beim Bearbeiten von Beratern
  (ORISO-Admin#1082) ist deaktiviert, wenn sie gegen den Schalter verstoßen würde.
