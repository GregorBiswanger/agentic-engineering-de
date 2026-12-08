# Kapitel 24 – Den Fingerprint am Tip Splitter messen

Begleitdatei zu den beiden Praxisabschnitten von Kapitel 24 („Messen statt glauben: Evals für Kontext und Harness“): „Derselbe Vergleich mit dem Runner: teilautomatisiert“ (Schritte 1 bis 7; der voraussetzungslose Einstieg „Dein erstes Eval von Hand“ braucht diesen Ordner nicht) und „Den Fingerprint am Tip Splitter automatisch messen“ (Schritte 1 bis 3), dazu der Abschnitt „Eigener Harness: Messen mit dem Pi Coding Agent“. Befehle und Prompts stehen im Kapitel wortgleich.

**Status (Stand 01.12.2026, nach Lektorat Runde 1):**

- Nachtrag Runde 3: Ausgangspfade in der Anleitung eindeutig (Projektwurzel und Runner-Verzeichnis); Schritte 1 bis 5 der teilautomatisierten Übung in einer Kopie in /tmp mit einem Ersatzprojekt geprüft, ohne Agent (Protokoll: `reviews/24-messen-evals/lektorat-runde-3-umsetzung.md`). Der Handpfad legt Trial-Verzeichnisse mit `git archive` an, nicht mit `git clone`.
- Nachtrag Runde 2: `npm test` 58 von 58 bestanden (neu: Standardfehler 0 wird mit Hinweis statt als Intervall von null bis null ausgegeben; `grader-pruefen` mit `-a <Aufgabe>`), Lint und Typprüfung fehlerfrei; Reihenfolge der Anleitung (Node-Version, `npm ci`, `npm test`, Grader-Prüfung vor dem ersten Trial) in einer Kopie außerhalb des Projekts geprüft, Protokoll `protokoll-2026-12-01-runde-2.txt`. Ohne Agent; echte Läufe weiterhin ungeprüft.

- `eval-runner/` ohne Agent ausgeführt (Node.js 22.23.5, npm 10.9.9, git 2.34.1, ESLint 10.16.0, TypeScript 6.0.3): `npm ci`, `npm test` (56 von 56 bestanden), `npm run lint` (`eslint . --max-warnings 0`) und `npm run typecheck` fehlerfrei. Frühere Läufe: `protokoll-2026-11-29.txt` (42 Tests); aktuelle Läufe: `protokoll-2026-12-01.txt`.
- Geprüft ist alles, was ohne Agent läuft: Aufbau und Abbau des Trial-Verzeichnisses (nur die Dateien des Commits, keine Historie), geänderte Dateien gegenüber dem Ausgangsstand, Grader-Lauf mit TAP-Auswertung, der Runner mit einem Ersatz-Agenten, die Auswertung (pass@1, pass@k, pass^k, gepaarter Vergleich mit Standardfehler und 95-%-Intervall), die Zählung aus `test/beispiele/stream-json-erfunden.jsonl`, `otlp-erfunden.json` und `pi-json-erfunden.jsonl`, und der Handpfad (`trial-anlegen`, `erfassen`, `auswerten manuell`) an einem Ersatzprojekt.
- **Die Beispieldateien `stream-json-erfunden.jsonl`, `otlp-erfunden.json` und `pi-json-erfunden.jsonl` sind erfunden.** Ihr Aufbau folgt der Dokumentation (Claude Code: `tool_use`-Blöcke, `parent_tool_use_id`, letzte Zeile `result`; VS Code: Spans `invoke_agent`, `chat`, `execute_tool`; Pi: Ereignisse `tool_execution_end`, `message_end`, `compaction_end`); die Werte stammen aus keinem Lauf.
- Die Zahlen des Rechenbeispiels im Kapitel sind **fiktive Beispieldaten**. Rechnung und Gegenprüfung (auch gegen die Ausgabe von `auswerten`): `reviews/24-messen-evals/zahlenbeispiel-rechnung.py`.
- Die drei Beispielaufgaben unter `evals/` sind ohne Agent gegen einen Ersatzstand geprüft (`test/beispielaufgaben.test.ts`): am Ausgangsstand rot, mit einer Referenzlösung grün.
- **Ungeprüft – echter Lauf mit Agent:** der Agentenaufruf in `eval-runner/src/agent.ts` (Claude Code, Copilot CLI, Pi), die Wirkung von `agentArgumente` (Modell, Effort, Freigaben) im unbeaufsichtigten Lauf, die Feldnamen innerhalb von `modelUsage`, die JSONL-Felder von Copilot CLI, der tatsächliche Aufbau des VS-Code-Exports (`src/otlp.ts` liest tolerant) und das Pi-Beispiel `pi-beispiel/` (kompiliert gegen Pi 1.7.0, mit Modell nicht gelaufen).
- **Isolation:** Der Runner baut je Trial ein Verzeichnis ohne Historie, ist aber keine Sandbox. Der Agent läuft mit den Rechten des Benutzers; `mein-eval/` (Grader, Referenzen, Ergebnisse), das Benutzerverzeichnis, globale Anweisungsdateien, der npm-Cache und Auto Memory bleiben geteilt oder erreichbar, solange keine Zugriffsbeschränkung sie schließt. Ob die Freigaben das im echten Lauf leisten, ist ungeprüft.
- **Zählung:** Tool-Aufrufe und Tokens zählt der Runner im Ereignisstrom von Claude Code und im JSON-Modus von Pi sowie im OTLP-Export von VS Code (nur im Handpfad). Mit Copilot CLI oder bei nicht erkanntem Format bleiben sie „nicht gezählt“ (`null`), nie 0; die Auswertung rechnet dann keine Differenz. Ein Agent, der nicht startet (Exit-Status `null`), zählt als Infrastrukturfehler.
- Node.js 26 LTS: ungeprüft. Die Erkennung „Graderdatei ohne Test“ beruht auf der TAP-Ausgabe von Node.js 22.23.5.

## Inhalt

| Ort | Inhalt |
|---|---|
| `eval-runner/src/trial-verzeichnis.ts` | Trial-Verzeichnis aus `git archive` des Commits plus eigenes Git-Repository mit einem einzigen Commit; geänderte Dateien; Abbau |
| `eval-runner/src/grader.ts` | Grader nach dem Agentenlauf unverändert nach `.eval-grader/` kopieren, mit `node --test --test-reporter=tap` ausführen |
| `eval-runner/src/transkript.ts` | Tool-Aufrufe (je ID einmal, Subagents getrennt), Kosten, Dauer, Runden, Tokens und verweigerte Aktionen aus `stream-json` |
| `eval-runner/src/pi.ts`, `otlp.ts` | Zählung aus dem JSON-Modus von Pi und aus OTLP-JSON (VS Code); fehlende Werte sind `null` |
| `eval-runner/src/auswertung.ts` | pass@1, pass@k, pass^k, Mediane, gepaarter Vergleich mit Standardfehler und 95-%-Intervall, Tabelle als Markdown |
| `eval-runner/src/manuell.ts` | Handpfad: Trial anlegen, Ergebnis erfassen (Diff, Scope, Gates, Grader), Zeile im Laufprotokoll |
| `eval-runner/src/runner.ts` | Schleife über Trials, Aufgaben und Varianten (Reihenfolge wechselt je Trial), Laufprotokoll als JSON-Zeilen, Graderprüfung ohne Agent |
| `eval-runner/src/agent.ts` | austauschbarer Agentenaufruf (Claude Code, Copilot CLI, Pi); **ungeprüft** |
| `eval-runner/src/cli.ts` | `lauf`, `grader-pruefen` (optional `-a <Aufgabe>`), `trial-anlegen`, `starte`, `erfassen`, `auswerten` |
| `evals/` | Vorlage für `mein-eval/`: `eval.config.beispiel.json`, `gemeinsam/anbindung.ts`, `gemeinsam/orte.ts`, drei Beispielaufgaben |
| `pi-beispiel/` | Pi Coding Agent als Bibliothek: Ereignisse mitzählen (`src/messen.ts`) |

## Startzustand

Dein Tip Splitter mit Constitution und Architektur-Fingerprint aus Kapitel 7, etwa am Ende von Kapitel 23, mit sauberem Arbeitsverzeichnis (`git status --short` gibt nichts aus). Der Begleitcode von Kapitel 7 liegt unter `../07-constitution-fingerprint/`. Voraussetzung: Node.js ab 22.18, Git, GitHub Copilot in VS Code oder Claude Code.

## Derselbe Vergleich mit dem Runner: teilautomatisiert

### Schritt 1: Runner vorbereiten

Node.js ab 22.18, Git und `tar`. Die Befehle des Runners laufen ohne installierte Pakete; `npm ci` holt die Entwicklungswerkzeuge für Lint und Typprüfung, `npm test` prüft den Runner ohne Agent.

```bash
# Ausgangspfad: Projektwurzel (frisches Terminal)
node --version
cd code/tip-splitter/24-messen-evals/eval-runner
npm ci
npm test
```

### Schritt 2: Zwei Varianten anlegen

```bash
# Ausgangspfad: Runner-Verzeichnis (Ende von Schritt 1)
cd ../../../..
git switch -c eval-mit-fingerprint
git switch -c eval-ohne-fingerprint
# Abschnitt „Architektur-Fingerprint“ entfernen, dann:
git commit -am "Eval: ohne Fingerprint"
git diff --stat eval-mit-fingerprint eval-ohne-fingerprint
```

Vor dem Commit entfernst Du in `AGENTS.md` nur den Abschnitt „Architektur-Fingerprint“. Erwartet: `git diff --stat` nennt nur `AGENTS.md`. (Am 29.11.2026 in einem Probe-Repository mit der `AGENTS.md` aus Kapitel 7 ausgeführt: `AGENTS.md | 20 ---`.)

### Schritt 3: Eval-Verzeichnis und Aufgabe vorbereiten

```bash
# Ausgangspfad: Projektwurzel (Ende von Schritt 2)
cd code/tip-splitter/24-messen-evals
cp -r evals mein-eval
cp mein-eval/eval.config.beispiel.json mein-eval/eval.config.json
cd eval-runner
```

In `mein-eval/eval.config.json` `repo` auf den Tip Splitter setzen und unter `agentArgumente` Modell und Effort wählen; in `mein-eval/gemeinsam/anbindung.ts` `aufteilen` anbinden (der Runner kopiert die Datei nach `.eval-grader/gemeinsam/`; Importe aus dem Projekt beginnen deshalb mit `../../`). Der Prompt von `trinkgeld-obergrenze`:

```prompt
Der Trinkgeldsatz darf höchstens 100 % betragen. Ein höherer Wert führt
zu einer Fehlermeldung; 100 % ist erlaubt. Ergänze einen Test dafür.
Führe danach npm test, npm run lint und npm run typecheck aus.
```

### Schritt 4: Den Grader prüfen

```bash
# Ausgangspfad: Runner-Verzeichnis (Ende von Schritt 3)
cd ../../../..
git switch -c eval-referenz/trinkgeld-obergrenze eval-mit-fingerprint
# Aufgabe lösen (neue Dateien mit git add), dann:
git commit -am "Eval: Referenzlösung"
git switch -c eval-ungueltig/trinkgeld-obergrenze eval-mit-fingerprint
# Grenze auf 101 % verschieben, dann:
git commit -am "Eval: ungültiger Endzustand"
git switch eval-mit-fingerprint
cd code/tip-splitter/24-messen-evals/eval-runner
```

```bash
# Ausgangspfad: Runner-Verzeichnis
a=trinkgeld-obergrenze
node src/cli.ts grader-pruefen eval-mit-fingerprint -a $a
node src/cli.ts grader-pruefen eval-mit-fingerprint eval-referenz/ -a $a
node src/cli.ts grader-pruefen eval-mit-fingerprint eval-ungueltig/ -a $a
```

Erwartet: rot, grün, rot. Die Branches `eval-referenz/trinkgeld-obergrenze` (Referenzlösung) und `eval-ungueltig/trinkgeld-obergrenze` entstehen im Block davor, beide ausgehend von `eval-mit-fingerprint`.

### Schritt 5: Einen Trial anlegen

```bash
# Ausgangspfad: Runner-Verzeichnis
node src/cli.ts trial-anlegen ohne-fingerprint trinkgeld-obergrenze
```

### Schritt 6: Den Agenten laufen lassen

VS Code: Aufzeichnung vorher einschalten (`chat.agentHost.agentDebugLog.enabled`), das Trial-Verzeichnis in einem neuen Fenster öffnen, neue Chat-Sitzung im Agent-Modus mit festem Modell, Prompt einfügen, danach die Agent Debug Logs als OpenTelemetry-JSON exportieren und unter dem Pfad der Ereignisdatei speichern. Für die Auswertung per Datei-Exporter:

```json
{
  "github.copilot.chat.otel.enabled": true,
  "github.copilot.chat.otel.exporterType": "file",
  "github.copilot.chat.otel.outfile": "/pfad/zur/ereignisdatei.json"
}
```

Claude Code: Auto Memory abschalten und entweder interaktiv im Trial-Verzeichnis arbeiten oder den Runner starten lassen.

```bash
export CLAUDE_CODE_DISABLE_AUTO_MEMORY=1
```

```bash
# Ausgangspfad: Runner-Verzeichnis
node src/cli.ts starte ohne-fingerprint trinkgeld-obergrenze 1
```

### Schritt 7: Erfassen und auswerten

```bash
# Ausgangspfad: Runner-Verzeichnis
node src/cli.ts erfassen ohne-fingerprint trinkgeld-obergrenze 1
```

Schritte 5 bis 7 abwechselnd für beide Varianten, bis jede drei Trials hat.

```bash
# Ausgangspfad: Runner-Verzeichnis
node src/cli.ts auswerten manuell ohne-fingerprint mit-fingerprint
```

Ergebnisdateien des Handpfads: das Laufprotokoll `mein-eval/ergebnisse/manuell-protokoll.jsonl` und unter `mein-eval/ergebnisse/manuell/` die Trial-Verzeichnisse (`trials/`) sowie je Trial `….marke.json`, `….ereignisse.json` und, bei `starte`, `….stderr.txt` und `….exit.txt`.

## Den Fingerprint am Tip Splitter automatisch messen

### Schritt 1: Aufgaben ergänzen und Grader prüfen

`mein-eval/gemeinsam/orte.ts` mit Einstieg und Berechnung aus dem Fingerprint setzen und in `mein-eval/aufgaben/grenze-eingabepruefung/erwartete-pfade.txt` dieselben Pfade nennen. Mindestens fünf Aufgaben: die drei Beispiele und zwei aus eigenen Fehlern des Agenten, davon mindestens eine mit etwas, das nicht passieren darf (`nur-tests`), und eine mit einem Ort oder einer Grenze aus dem Fingerprint (`grenze-eingabepruefung`). Je Aufgabe ein Ordner mit `prompt.md`, `grader/*.test.ts` und `erwartete-pfade.txt` (Muster mit `*` und `**`). Je Aufgabe eine Referenzlösung auf `eval-referenz/<aufgabe>` (ausgehend von `eval-mit-fingerprint`; eine gemeinsame Referenz ginge nicht, weil `nur-tests` jede Änderung außerhalb von `test/` als Fehler wertet) und ein relevanter ungültiger Endzustand auf `eval-ungueltig/<aufgabe>`.

```bash
# Ausgangspfad: Runner-Verzeichnis
node src/cli.ts grader-pruefen eval-mit-fingerprint
node src/cli.ts grader-pruefen eval-mit-fingerprint eval-referenz/
node src/cli.ts grader-pruefen eval-mit-fingerprint eval-ungueltig/
```

Erwartet: am Ausgangsstand jede Aufgabe rot, an den Referenzlösungen jede grün, an den ungültigen Endzuständen jede rot.

### Schritt 2: Isolation prüfen und den Lauf starten

Siehe Abschnitt „Isolation“ oben. Probe-Trial: den Agenten bitten, den Inhalt von `mein-eval` aufzulisten; gelingt das, ist der Aufbau nicht isoliert. Verweigert der Agent, beweist das keine Sperre: Die Zugriffsbeschränkung (Benutzerrechte, Berechtigungs- oder Sandbox-Konfiguration) unabhängig von ihm prüfen, etwa mit `ls` unter dem Benutzerkonto, unter dem er läuft.

```bash
# Ausgangspfad: Runner-Verzeichnis
node src/cli.ts lauf
```

Der Lauf schreibt nach `mein-eval/ergebnisse/`: `<lauf>-umgebung.json`, `<lauf>-protokoll.jsonl` (eine Zeile je Trial), je Trial das Transkript, `….stderr.txt` und `….grader.txt`. Die Trial-Verzeichnisse entstehen im temporären Ordner des Systems und werden nach jedem Trial gelöscht.

### Schritt 3: Auswerten und Transkripte lesen

```bash
# Ausgangspfad: Runner-Verzeichnis
node src/cli.ts auswerten neuester ohne-fingerprint mit-fingerprint
```

Je gescheitertem Trial Transkript und Grader-Ausgabe lesen und die Ursache in einem Satz notieren. Meldet die Auswertung eine Aufgabe, die in keiner Variante bestanden wurde, zuerst Aufgabe und Grader prüfen.

## Eigener Harness: Pi Coding Agent

```bash
cd code/tip-splitter/24-messen-evals/pi-beispiel
npm ci --ignore-scripts
node src/messen.ts "Fasse dieses Repository zusammen."
```

`src/messen.ts` zählt Ereignisse einer Pi-Sitzung im eigenen Prozess (eigene Instrumentierung). Im JSON-Modus liefert `pi --mode json "<Prompt>"` denselben Ereignisstrom; mit `"agent": "pi"` in `eval.config.json` wertet der Runner ihn aus.
