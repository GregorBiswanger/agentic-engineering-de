# Kapitel 23 – Die Gate-Vereinbarung des Tip Splitter prüfen und festschreiben

Begleitdatei zum Praxisabschnitt von Kapitel 23 („Den eigenen Workflow komponieren“). Die Schritte entsprechen den Schritten 1 bis 3 und „Ergebnis prüfen“ im Kapitel; Befehle und Kontextdatei-Abschnitt stehen dort wortgleich.

**Status:**

- Schritt 1 ohne Agent am 29.11.2026 ausgeführt (Node.js 22.23.5, npm 10.9.9, git 2.43.0, ESLint 10.16.0, TypeScript 6.0.3): `bash code/tip-splitter/23-workflow-komponieren/pruefstand/pruefe-schnelle-checks.sh`, Protokoll `pruefstand/protokoll-2026-11-29.txt`. Arbeitsstand: Startzustand, `src/split.ts` aus der korrigierten Fassung von Kapitel 19, Tests aus Kapitel 19 und 22 (nur gelesen, Stellvertreter).
- Ergebnis: Alle vollen Läufe unter zwei Sekunden; die schnellen Varianten bringen am Tip Splitter keinen messbaren Zeitgewinn. `node --test --test-name-pattern="gibt-es-nicht"` endet mit Exit-Code 0 und meldet `pass 3`, obwohl kein Fachtest lief (die Dateien zählen als bestanden); `node --test test/gibt-es-nicht.test.ts` endet mit 1. `tsc --incremental` ist am Tip Splitter nicht schneller als `npm run typecheck`, funktioniert aber mit `noEmit: true` in `tsconfig.json`, schreibt `tsconfig.tsbuildinfo` und keine `.js`-Dateien; ein eingebauter Typfehler wird erkannt (Exit-Code 2). `eslint --cache` legt `.eslintcache` an. Beide Cache-Dateien sind unversioniert und stehen nicht in `.gitignore`.
- Schritte 2 und 3 mit Agent führst Du selbst durch. Sie sind hier nicht ausgeführt.
- Welche Gates je Baby Step laufen, ist eine offene Autorenentscheidung (wie Kapitel 16); der Abschnitt `AGENTS-arbeitsweise.md` folgt dem Vorschlag aus Kapitel 16 (alle drei).

## Startzustand

Dein Tip Splitter mit FeatherSpec und sauberem Arbeitsverzeichnis (`git status --short` gibt nichts aus), etwa nach der zweiten Iteration (Kapitel 18) oder am Ende von Kapitel 22. Für Schritt 3 brauchst Du einen Plan mit offenem Schritt; nach Kapitel 18 ist `.specs/active/` leer (siehe Schritt 3).

## Schritt 1: Volle und schnelle Gates messen

Jeden Befehl zweimal ausführen, Exit-Code und Dauer notieren. `grenzfaelle` durch eine Testdatei des eigenen Stands ersetzen.

```bash
npm test
npm run lint
npm run typecheck
node --test test/grenzfaelle.test.ts
node --test --test-name-pattern="gibt-es-nicht"
npx eslint . --max-warnings 0 --cache
npx tsc --incremental
git status --short
```

Danach `.eslintcache` und `tsconfig.tsbuildinfo` löschen oder in `.gitignore` aufnehmen.

## Schritt 2: Die Vereinbarung in die Kontextdatei schreiben

Den Abschnitt aus `AGENTS-arbeitsweise.md` an die Kontextdatei anhängen (bei FeatherSpec: die Vorliebe zum Quality Gate in der AGENTS.md anpassen, die `/sdd-setup` angelegt hat). In einer neuen Sitzung fragen, welche Gates nach einem Schritt laufen.

## Schritt 3: Einen Baby Step unter der Vereinbarung umsetzen

Nach Kapitel 18 ist `.specs/active/` leer und der Plan archiviert. Deshalb zuerst auf einem neuen Feature-Branch eine kleine fachliche Ergänzung mit einem Kriterium anlegen wie in Kapitel 14 und 15: `/sdd-specify` mit dem Wunsch, `/sdd-clarify` bis null Blocker, `/sdd-plan`. Wer schon einen Plan mit offenem Schritt hat, nimmt diesen.

Dann neue Sitzung und Startsignal für genau den ersten Schritt (`T-001` durch die Kennung des ersten Schritts ersetzen):

```prompt
Implementiere T-001. Nur diesen Schritt: zuerst den Test, rot laufen
lassen, dann anhalten und mir die Fälle zeigen.
```

Passen die Fälle zu den Kriterien, folgt das Freigabesignal:

```prompt
Die Tests für T-001 passen. Implementiere bis grün, mit der kleinsten
Änderung, die die Kriterien erfüllt.
```

Zeit je Phase notieren: Test schreiben bis zum roten Lauf, Umsetzung bis zum grünen, Gates.

## Ergebnis

Prüfe zum Schluss diese Punkte:

- **Antwort auf die Frage nach den Gates:** Genau die vereinbarten Befehle
- **Gates nach dem Schritt:** `npm test`, `npm run lint`, `npm run typecheck` grün
- **Verified-Eintrag:** Datum, Befehl, Ergebnis
- **Zeit je Phase:** Rot / grün / Gates in Minuten

## Beispielprompts aus dem Kapitel

Einmalausnahme für einzelne Schritte (Abschnitt „So veränderst Du FeatherSpec“):

```prompt
Für T-003 bis T-005 gilt keine Testfreigabe: Schreibe den Test, lass ihn
rot laufen und setze direkt um. Halte die Ausnahme im Plan fest.
```

Dauerhafte Vorliebe:

```prompt
Merk Dir dauerhaft: Nach jedem Baby Step laufen nur Lint und die Tests der
betroffenen Datei. Den vollen Lauf aller Gates gibt es im letzten Planschritt.
```

Reverse Specification einer im Code entstandenen Funktion (Abschnitt „Spec zuerst oder Code zuerst“):

```prompt
/sdd-reverse-specify src/split.ts
```
