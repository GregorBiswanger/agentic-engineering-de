# Tip Splitter – Begleitcode

Der Tip Splitter ist das Praxisbeispiel der Kapitel 1 bis 24: ein bewusst minimales Programm, das eine Rechnung samt Trinkgeld fair auf mehrere Personen aufteilt. Stack, feste Namen und fachliche Regeln stehen verbindlich in `planning/case-study.md`, Abschnitt 1; die Versionen in `knowledge/technology-versions.yaml` (`tip_splitter`).

**Status:** Startzustand und Akzeptanztests sind am 28.11.2026 mit Node.js 22.23.5 und npm 10.9.9 ausgeführt (Protokoll: `reviews/redaktion/tip-splitter-stack-2026-11-28.md`). Mit Node.js 26 LTS: ungeprüft, der Lauf steht aus. Die Kapitelordner `01-…` bis `06-…` enthalten bisher nur ihre `README.md`; Ergebnisse und Protokolle kommen aus den Läufen des Autors.

## Stack

| Teil | Festlegung |
|---|---|
| Laufzeit | Node.js 26 LTS empfohlen, mindestens 22.18.0 |
| Sprache | TypeScript 6.0.3 (Typprüfung mit `tsc`) |
| Ausführung | ohne Build-Schritt: Node.js führt `.ts`-Dateien direkt aus und entfernt dabei die Typangaben |
| Tests | Test-Runner von Node.js (`node:test`) mit `node:assert/strict` |
| Lint | ESLint 10.16.0 mit `@eslint/js` 10.0.1 und `typescript-eslint` 8.74.0, flat config; Skript mit `--max-warnings 0`; kein Formatter |
| Paketmanager | npm |

Weil Node.js die Typangaben nur entfernt und nicht übersetzt, gelten drei Regeln für den Code, die `npm run typecheck` prüft: keine Typsyntax, die Laufzeitcode erzeugt (`enum`, `namespace`, Parameter-Properties); relative Importe mit der Endung `.ts`, etwa `import { … } from "../src/split.ts"`; reine Typimporte als `import type`.

## Voraussetzungen

- Node.js ab 22.18.0, empfohlen 26 LTS (`node --version`); npm wird mit Node.js geliefert.
- Git.
- Für die Übungen GitHub Copilot in Visual Studio Code oder Claude Code (Kapitel 4).

## Einrichtung

Kopiere den Startzustand für jeden Lauf in einen neuen Ordner außerhalb Deiner übrigen Projekte, installiere die Abhängigkeiten aus der Sperrdatei und lege ein Git-Repository an:

```bash
cp -r code/tip-splitter/start ~/tip-splitter-lauf-1
cd ~/tip-splitter-lauf-1
npm ci
git init
git add -A
git commit -m "Startzustand"
```

In PowerShell kopierst Du mit `Copy-Item -Recurse code/tip-splitter/start $HOME/tip-splitter-lauf-1`. `node_modules/` steht in `.gitignore` und landet nicht im Repository; `package-lock.json` gehört hinein.

## Befehle

| Befehl | Wirkung |
|---|---|
| `npm test` | führt alle Tests unter `test/` aus (`node --test`) |
| `npm run lint` | prüft den Code mit ESLint und scheitert schon an einer Warnung (`eslint . --max-warnings 0`) |
| `npm run typecheck` | prüft die Typen mit `tsc`, erzeugt keine Dateien |

Ein Build-Skript gibt es nicht, weil Node.js die `.ts`-Dateien direkt ausführt. Im Startzustand laufen alle drei Befehle fehlerfrei; `npm test` meldet genau einen bestandenen Beispieltest:

```console
> tip-splitter@0.0.0 test
> node --test

✔ der Test-Runner läuft (0.500158ms)
ℹ tests 1
ℹ suites 0
ℹ pass 1
ℹ fail 0
…
```

Im Terminal zeigt `node --test` diese Darstellung, den Reporter `spec`. Was bei umgeleiteter Ausgabe erscheint, etwa in einer Pipeline oder im Werkzeug eines Agenten, hängt von der Node.js-Version ab: Ab Node.js 23 bleibt es beim Format `spec`; bis Node.js 22 erscheint dasselbe Ergebnis im TAP-Format (`ok 1 - der Test-Runner läuft`, `# pass 1`), geprüft mit 22.23.5. Mit `--test-reporter=spec` oder `--test-reporter=tap` legst Du das Format unabhängig von der Version fest (Belegpaket `knowledge/chapter-facts/10-tdd.md`, F10-38).

## Inhalt

| Ordner | Inhalt |
|---|---|
| `start/` | leerer Startzustand: `package.json`, `package-lock.json`, `tsconfig.json`, `eslint.config.js`, `.gitignore`, leeres `src/`, ein Beispieltest `test/beispiel.test.ts`; kein fachlicher Code |
| `akzeptanztests/` | unabhängige Akzeptanztests mit den Prüffällen aus Handout und Kapiteln, zunächst rot; Anbindung in `akzeptanztests/README.md` |
| `NN-<kennung>/` | Begleitdatei und Protokolle je Praxiskapitel (`guidelines/code-guidelines.md`, Abschnitt 7) |

## Welcher Startzustand zu welchem Kapitel gehört

| Kapitel | Startzustand | Hinweis |
|---|---|---|
| 1 | `start/`, für jeden der drei Läufe eine neue Kopie mit frischem Git-Repository | Ergebnis: Tags `baseline-lauf-1` bis `baseline-lauf-3` |
| 2 | Stand `baseline-lauf-1` aus Kapitel 1 | ersatzweise jedes kleine Projekt mit wenigen Quelltextdateien |
| 3 | `start/` in einer neuen Kopie, markiert mit `erzeugung-start` | kein Aufteilungscode, damit der Agent nichts fortsetzt |
| 4 | Stand `baseline-lauf-1` aus Kapitel 1, Branch `gefuehrt-lauf-1` | ersatzweise ein kleines Projekt mit bekanntem Fehler |
| 5 | Stand von Kapitel 4 (Branch `gefuehrt-lauf-1`), markiert mit `grounding-start` | ersatzweise ein kleines Projekt mit Tests |
| 6 | Stand von Kapitel 4 | siehe `06-context-rot/README.md` |
| 7 | Stand von Kapitel 4 (Branch `gefuehrt-lauf-1`), wie in Kapitel 6 | siehe `07-constitution-fingerprint/README.md`; Tags `constitution-ohne-fingerprint` und `constitution-mit-fingerprint` |
| 8 | Stand `constitution-mit-fingerprint` aus Kapitel 7 | siehe `08-wissen-laden/README.md`; Tag `regel-tests` |
| 9 | Stand `regel-tests` aus Kapitel 8, je Lauf ein Branch `sitzung-<werkzeug>-<n>` | siehe `09-sitzung-steuern/README.md`; ersatzweise ein kleines Projekt mit Tests |
| 10 | Stand `regel-tests` aus Kapitel 8 (wie Kapitel 9), je Lauf ein Branch `tdd-<werkzeug>-<n>` | siehe `10-tdd/README.md`; Marke je Lauf `tdd-rot-<werkzeug>-<n>`; ersatzweise ein kleines Projekt mit Tests |
| 11 | Marke `tdd-rot-<werkzeug>-<n>` aus Kapitel 10 (roter Test vor dem grünen Schritt), je Lauf ein Branch `gates-<werkzeug>-<n>` | siehe `11-quality-gates/README.md`; Marke `gate-start-<werkzeug>-<n>` vor dem Agentenlauf; Gate-Skript ohne Agent geprüft (`11-quality-gates/pruefstand/`) |
| 12 | Endstand von Kapitel 11 (Branch `gates-<werkzeug>-<n>`), je Lauf ein Branch `leitplanken-<werkzeug>-<n>` | siehe `12-leitplanken-sicherheit/README.md`; Marke `leitplanken-start-<werkzeug>-<n>`; Konfigurationen als JSON geprüft, im Werkzeug ungeprüft |
| 13 | `start/` plus FeatherSpec 1.10.0 (`npx degit GregorBiswanger/featherspec#v1.10.0`) in einem neuen Ordner | siehe `13-sdd-idee/README.md`; Schritt 1 ohne Agent ausgeführt; ob Iteration 1 hier oder im Stand von Kapitel 12 beginnt, entscheidet der Autor |

Die Akzeptanztests gehören zu Kapitel 1 und 4 (`rechnung.akzeptanz.test.ts`) und zu Kapitel 3 und 5 (`cent-aufteilung.akzeptanz.test.ts`). Du kopierst sie erst nach den Läufen in das Projekt, damit der Agent sie nicht sieht.
