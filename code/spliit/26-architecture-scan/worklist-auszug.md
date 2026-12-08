# Bestätigte Arbeitsliste (Auszug, schematisch rekonstruiert)

| Einheit                        | Tier     | Begründung (Kurzform)                 |
|---------------------------------|----------|----------------------------------------|
| tRPC-Schicht                    | deep     | zentrale API-Fläche                    |
| Datenzugriff und Schema         | deep     | Prisma-Schema, Migrationen             |
| Ausgaben-UI (expense-form.tsx)  | deep     | Hotspot aus Kapitel 25                 |
| Gruppen-UI                      | standard | häufig genutzte Fachlichkeit           |
| Build-/Testinfrastruktur        | standard | Voraussetzung für das Quality Gate     |
| Gemeinsame UI-Komponenten       | shallow  | geringe Fachlichkeit, selten geändert  |
