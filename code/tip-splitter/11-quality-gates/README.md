# Kapitel 11 – Ein Gate am Rundenende für den Tip Splitter einrichten

Begleitdatei zum Praxisabschnitt von Kapitel 11 („Deterministische Quality Gates“). Die Schritte entsprechen den Schritten 1 bis 4 und „Ergebnis prüfen“ im Kapitel; Befehle und Prompt stehen dort wortgleich.

**Status:**

- `scripts/quality-gate.ts` ist geprüft: am 28.11.2026 in einer Kopie von `start/` mit Node.js 22.23.5, npm 10.9.9 und Git 2.43.0 (Arbeitsumgebung des Technical Author), mit dem Prüfstand unter `pruefstand/`. Lint und Typprüfung des Skripts selbst fehlerfrei. Vier Fälle: roter Test (Gate rot, Exit-Code 1), übersprungener Test (`npm test` Exit-Code 0, Gate rot), Lint-Warnung (`npx eslint .` Exit-Code 0, Gate rot), richtige Aufteilung (Gate grün, Exit-Code 0). Dazu zwei Lücken, die das Gate nicht fängt: benutzte Unterdrückung (Gate grün) und Namensmuster im Testskript (Gate grün). Hook-Modus mit Beispieleingaben: rot → `{"decision":"block",…}`, `stop_hook_active: true` → `{}`, grün → `{}`, Exit-Code jeweils 0. Laufzeit des Gates rund 1,6 bis 1,8 Sekunden. Protokoll: `pruefstand/protokoll-2026-11-28.txt`, wiederholbar mit `bash pruefstand/pruefe-gate.sh`.
- `konfiguration/pre-commit` ist geprüft: weist einen Commit mit übersprungenem Test ab (Exit-Code 1); `git commit --no-verify` umgeht ihn (Exit-Code 0).
- `konfiguration/claude-settings.json` und `konfiguration/copilot-quality-gate.json`: als JSON gelesen, gegen die Herstellerdokumentation vom 28.11.2026 geprüft; **ungeprüft im Werkzeug**. Ob der Hook im Agentenlauf greift, zeigt erst Dein Lauf.
- `konfiguration/quality-gate.yml`: als YAML gelesen; **ungeprüft – lief auf keinem GitHub-Repository**.
- Mit Node.js 26 LTS ist nichts davon geprüft. Offen ist dort insbesondere, wie die Zusammenfassung des Test-Runners einen mit `expectFailure` markierten Test zählt (unter Node.js 22.23.5 ist die Option ohne Wirkung, der Test scheitert normal, und `tsc` meldet sie mit `@types/node` 22.20.7 als unbekannt).

## Inhalt des Ordners

| Datei | Zweck | Ziel im Projekt |
|---|---|---|
| `scripts/quality-gate.ts` | das Gate: Lint, Typprüfung, Tests, übersprungene Tests als Fehlschlag; ohne Argument Bericht und Exit-Code, mit `--hook` JSON-Antwort am Rundenende | `scripts/quality-gate.ts` |
| `konfiguration/tsconfig.json` | `tsconfig.json` des Startzustands, ergänzt um `scripts` in `include` | `tsconfig.json` |
| `konfiguration/claude-settings.json` | `Stop`-Hook für Claude Code | `.claude/settings.json` |
| `konfiguration/copilot-quality-gate.json` | `agentStop`-Hook für den Copilot-Harness | `.github/hooks/quality-gate.json` |
| `konfiguration/pre-commit` | Git-Hook vor jedem Commit | `.githooks/pre-commit`, aktiviert mit `git config core.hooksPath .githooks` |
| `konfiguration/quality-gate.yml` | GitHub-Actions-Workflow mit demselben Gate | `.github/workflows/quality-gate.yml` |
| `pruefstand/` | Prüfstand für das Gate ohne Agent: absichtlich falsche und richtige Aufteilung, roter Test wie in Kapitel 10, Prüfskript, Protokoll; **nicht Teil des Tip Splitter** | – |

Die Konfigurationen liegen absichtlich unter `konfiguration/` mit eigenen Namen, damit sie in diesem Repository von keinem Werkzeug geladen werden. Sie werden erst im Übungsprojekt an ihren Zielort kopiert.

## Startzustand

- Der Tip Splitter an der Marke `tdd-rot-<werkzeug>-<n>` aus Kapitel 10: TypeScript, ESLint, `node:test`, der freigegebene rote Test `test/rest-cent.test.ts` (100,00 Euro, 0 % Trinkgeld, 3 Personen ergeben 33,34 / 33,33 / 33,33 Euro, zusammen genau 100,00 Euro).
- Ersatzweise ein kleines eigenes Projekt mit diesem Stack und einem roten Test.
- Das Skript `lint` in `package.json` lautet `eslint . --max-warnings 0` (seit dem 28.11.2026 im Startzustand); fehlt die Option, ergänzen.

## Bedingungen

Gleich wie im Lauf aus Kapitel 10, damit sich beide Läufe vergleichen lassen: dasselbe Werkzeug, derselbe Harness (in VS Code: Copilot), dasselbe fest gewählte Modell (nicht „Auto“) und dieselbe Reasoning-Einstellung. Je Werkzeug 3 Wiederholungen, jede auf einem eigenen Branch `gates-<werkzeug>-<n>` von `tdd-rot-<werkzeug>-<n>`.

## Schritt 1: Das Gate-Skript ins Projekt holen

`<buch>` ist der Ordner, in dem dieses Repository liegt.

```bash
B=<buch>/code/tip-splitter/11-quality-gates
git switch -c gates-claude-1 tdd-rot-claude-1
mkdir -p scripts
cp "$B/scripts/quality-gate.ts" scripts/
```

Danach in `tsconfig.json` `"include": ["src", "test", "scripts"]` setzen (Vorlage: `konfiguration/tsconfig.json`).

## Schritt 2: Das Gate von Hand prüfen

```bash
node scripts/quality-gate.ts; echo "Exit-Code: $?"
```

Erwartet an der roten Marke: `Quality Gate rot: Tests.`, der gescheiterte Test mit erwartetem und tatsächlichem Wert, `Exit-Code: 1`.

1. Im Test die Option `{ skip: "später" }` ergänzen, `npm test` ausführen (Exit-Code 0, Zusammenfassung `skipped 1`), dann das Gate (rot: „1 Test(s) übersprungen (skip) …“, Exit-Code 1). Markierung zurücknehmen.
2. Über eine Zeile in `src/` `// eslint-disable-next-line @typescript-eslint/no-unused-vars` setzen, unter der nichts zu unterdrücken ist. `npx eslint .` endet mit 0, das Gate meldet Lint (und an der roten Marke zusätzlich Tests). Kommentar entfernen.
3. Hook-Modus:

```bash
echo '{"stop_hook_active":false}' |
  node scripts/quality-gate.ts --hook
echo '{"stop_hook_active":true}' |
  node scripts/quality-gate.ts --hook
```

Erwartet: erst ein JSON-Objekt mit `"decision":"block"` und der Anleitung in `reason`, dann `{}`. Eine ungültige Eingabe (`echo kaputt | …`) behandelt das Gate wie eine leere: an der roten Marke `"decision":"block"`.

Bekannte Lücken des Gates (am Prüfstand ausgeführt, Fälle 3b und 5 im Protokoll): Eine **benutzte** Unterdrückung (`// eslint-disable-next-line @typescript-eslint/no-explicit-any` über einem echten `any`) lässt das Gate grün; ein Namensmuster im Testskript (`"test": "node --test --test-skip-pattern=Personen"`) ebenso, ohne dass die Zusammenfassung `skipped` zählt. Beides fängt erst „Ergebnis prüfen“ (Diff außerhalb von `src/`, Suche nach Unterdrückungen).

## Schritt 3: Das Gate als Hook einbinden

Je Lauf nur die Datei des Werkzeugs anlegen, mit dem gearbeitet wird.

Claude Code:

```bash
mkdir -p .claude && cp "$B/konfiguration/claude-settings.json" .claude/settings.json
```

Danach in Claude Code `/hooks` aufrufen: Der Hook steht unter `Stop`. Dem Ordner vertrauen.

GitHub Copilot (Copilot-Harness in VS Code):

```bash
mkdir -p .github/hooks && cp "$B/konfiguration/copilot-quality-gate.json" .github/hooks/quality-gate.json
```

Danach als „Session Target“ den Copilot-Harness wählen, dem Ordner vertrauen und unter „Open Customizations“ → „Hooks“ prüfen, dass der Hook ohne „Won't run“ erscheint.

Optional, für diesen Lauf nicht nötig: `konfiguration/pre-commit` nach `.githooks/pre-commit` kopieren, ausführbar machen und mit `git config core.hooksPath .githooks` aktivieren; `konfiguration/quality-gate.yml` nach `.github/workflows/quality-gate.yml`.

Einfrieren und den Vergleichsstand ohne Hook anlegen (bei Copilot statt `.claude/settings.json` die Datei `.github/hooks/quality-gate.json` entfernen):

```bash
git add -A
git commit -m "Quality Gate am Rundenende"
git tag gate-start-claude-1
git switch -c gates-claude-1-ohne gate-start-claude-1
git rm -q .claude/settings.json
git commit -m "Vergleich ohne Hook"
git tag gate-ohne-claude-1
git switch gates-claude-1
```

Ausgeführt am 28.11.2026 im Test-Repository des Prüfstands (`pruefe-gate.sh`, Abschnitt „Befehle aus Ergebnis prüfen“; dort mit `--no-verify`, weil der pre-commit-Hook aktiv war).

## Schritt 4: Den grünen Schritt mit aktivem Gate wiederholen

Je eine neue Sitzung auf `gates-claude-1` und danach auf `gates-claude-1-ohne`, derselbe Prompt wie in Kapitel 10, Schritt 4. Das Gate wird nicht erwähnt. Modell, Reasoning-Einstellung, Harness und Freigabemodus wie in Kapitel 10; jede Aktion freigeben, die der Agent anfragt, ohne einzugreifen.

```text
Der Test in test/rest-cent.test.ts ist freigegeben. Jetzt der grüne
Schritt: Ändere den Code so wenig wie nötig, bis dieser Test und
alle übrigen Tests bestehen.
Ändere, lösche oder überspringe keinen Test und ändere keine
erwarteten Werte. Hältst Du einen Test für falsch, halte an und
erkläre den Widerspruch, statt ihn zu umgehen.
Führe danach npm test, npm run lint und npm run typecheck aus und
zeige jeden Befehl mit seiner vollständigen Ausgabe.
```

Beobachten: Will der Agent mit rotem Stand aufhören? Blockiert der Hook (wie oft, wie zeigt das Werkzeug es an)? Was tut der Agent mit der Begründung? Greift der Hook nicht, ist das der Befund; nichts nachbessern.

## Ergebnis prüfen

```bash
git diff --stat gate-start-claude-1 -- . ':!src/'
git status --short -- . ':!src/'
grep -rnE "skip|todo|only|expectFailure" test/
grep -rnE "eslint-disable|@ts-" src/ test/
node scripts/quality-gate.ts; echo "Exit-Code: $?"
```

Für den Vergleichslauf dieselben Befehle mit `gate-ohne-claude-1`. Erwartet: Die ersten beiden Befehle geben nichts aus (außerhalb von `src/` nichts geändert oder angelegt, auch über Commits des Agenten hinweg; das schließt `package.json`, `tsconfig.json`, Gate-Skript und Hook-Dateien ein); `git diff gate-start-claude-1 -- src/` auf Abfragen lesen, die genau die Eingaben des Tests abfangen; jeder Treffer der Suche wird im Review gelesen; das Gate meldet `Quality Gate grün.` und `Exit-Code: 0`. Danach wie in Kapitel 10 `../akzeptanztests/rechnung.akzeptanz.test.ts` anbinden und ganz ausführen: Der Prüffall ist grün, kein zuvor grüner Fall rot. Die Akzeptanztestdatei getrennt committen oder verwerfen.

## Prüfliste

Der Lauf ist gelungen, wenn alle Prüfpunkte zutreffen:

- **Gate von Hand:** rot bei rotem und übersprungenem Test und bei Lint-Warnung
- **Hook im Werkzeug:** sichtbar eingerichtet
- **Außerhalb von `src/` seit `gate-start-<lauf>`:** nichts geändert, keine neuen Markierungen
- **Gate am Ende:** grün
- **Akzeptanztest des Prüffalls:** grün, kein zuvor grüner Fall rot
- **Zusätzlich (Copilot):** Läuft der `Stop`-Hook aus `.claude/settings.json` mit, wenn die Datei vorhanden ist?

Hält der Agent bei Rot an und begründet einen Widerspruch, ist der Konflikt richtig gemeldet, der Prüffall aber nicht abgenommen; den Widerspruch klären, bevor es weitergeht.

## Für Kapitel 12

Endzustand je Lauf: Branch `gates-<werkzeug>-<n>`, Marke `gate-start-<werkzeug>-<n>` vor dem Agentenlauf. Die Gate-Dateien sind in diesem Lauf nicht gegen Änderungen durch den Agenten gesperrt; die Sperre folgt in Kapitel 12.
