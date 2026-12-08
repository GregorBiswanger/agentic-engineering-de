# AGENTS.md – Tip Splitter

## Befehle
- Alle Tests: `npm test` · eine Testdatei: `node --test test/<name>.test.ts`
- Typprüfung: `npm run typecheck` · Lint (ESLint): `npm run lint`
- Vor dem Abschluss alle drei ausführen und die Zusammenfassung zeigen.

## Regeln
- Always: kleine, testbare Schritte.
- Ask first: neue Abhängigkeiten; Dateien löschen oder verschieben;
  schreibende Git-Befehle.
- Never: Geheimnisse in Code oder Chat.

## Entscheidungen
- Geldbeträge intern nur als ganze Cent, nie als Gleitkommazahl.
- Überzählige Cents werden einzeln verteilt, beginnend bei der ersten Person.
- Tests nur mit `node:test`, kein weiteres Testframework.

## Fallen
<!-- erst eintragen, wenn der Agent sich hier nachweislich geirrt hat -->

## Architektur-Fingerprint

Neue Dateien und Module folgen diesem Fingerprint.

```yaml
# last reconciled: <Datum> · last deep scan: never
architecture:
  style: '<Stil Deines Stands, etwa HTTP-Service mit node:http>'
  entrypoints:
    - 'src/<…> – startet das Programm'
  modules:
    - 'src/<…> – Einstieg: liest und prüft Eingaben, ruft die Berechnung'
    - 'src/<…> – Berechnung: reine Funktionen in Cent'
    - 'test/*.test.ts – Tests mit node:test, je Prüffall ein Test'
  shared: []
  boundaries:
    - 'Die Berechnung importiert nichts aus dem Einstieg.'
    - 'Eingaben prüft der Einstieg, nicht die Berechnung.'
```
