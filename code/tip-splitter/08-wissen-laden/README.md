# Kapitel 8 – Eine pfadgebundene Regel und einen Skill anlegen

Begleitdatei zum Praxisabschnitt von Kapitel 8 („Regeln, Skills und Befehle: Wissen zur richtigen Zeit laden“). Die Schritte entsprechen den Schritten 1 bis 4 im Kapitel; Regel, Skill und Prompts stehen dort wortgleich.

**Status: in den Werkzeugen ungeprüft – Funktionsprüfung vor dem Druck beim Autor.** Geprüft wurde am 28.11.2026 nur, dass der Kopf beider Regeldateien mit einem YAML-Parser lesbar ist (Python `yaml.safe_load`; Schlüssel `paths` als Liste bzw. `applyTo` als Zeichenkette), dass beide Rümpfe zeichengleich sind und dass keine Zeile länger als 68 Zeichen ist (Satzspiegel des Listings). Die drei Konventionen stehen weder in der Constitution noch im Fingerprint aus Kapitel 7 und nicht als Regel in vorhandenem Code; der Beispieltest `start/test/beispiel.test.ts` hat weder Regel-Kommentar noch Namensmuster, enthält aber zufällig genau einen `assert`-Aufruf. Die Konventionen gelten je neuem Test (Review B1). Ob die Werkzeuge die Regel wie beschrieben laden, zeigt erst der Lauf. Jeder Handgriff steht so in der Herstellerdokumentation (Belegpaket `knowledge/chapter-facts/08-wissen-laden.md`, F08-08 bis F08-10, F08-37 bis F08-49 und für Schritt 4, Nr. 6 F08-53 und F08-54; Kapitel 7, F07-11, F07-14, F07-17; geprüft am 28. und 30.11.2026, F08-53/F08-54 am 06.12.2026).

Das Experiment ist eine Leserübung: Du führst es selbst durch, wertest es aus. Vergleichswerte des Autors gibt es nicht.

Der Skill `release-notizen` (Schritt 4) wurde am 30.11.2026 so geprüft: Der Kopf ist mit Python `yaml.safe_load` lesbar und enthält nur `name` und `description`; `name` erfüllt die Regeln der Spezifikation und gleicht dem Ordnernamen; die Beschreibung steht wie in allen Beispielen der Spezifikation und beider Herstellerdokumentationen in einer einzigen Zeile und hat 66 Zeichen (höchstens 1.024); beide Dateien sind zeichengleich; keine Zeile ist länger als 79 Zeichen (Satzspiegel des Listings). Ob beide Werkzeuge den Skill finden und auslösen, zeigt erst der Lauf.

## Inhalt des Ordners

| Datei | Zweck |
|---|---|
| `.claude/rules/tests.md` | Pfadgebundene Regel für Claude Code (`paths`) |
| `.github/instructions/tests.instructions.md` | Dieselbe Regel für GitHub Copilot im Copilot-Harness (`applyTo`) |
| `.claude/skills/release-notizen/SKILL.md` | Skill für Claude Code (Schritt 4) |
| `.github/skills/release-notizen/SKILL.md` | Derselbe Skill für GitHub Copilot im Copilot-Harness (Schritt 4) |
| `README.md` | Diese Datei |

Die Rümpfe beider Regeldateien sind gleich und werden im selben Commit gleich gehalten; die beiden `SKILL.md` sind zeichengleich. Wer nur ein Werkzeug nutzt, kopiert nur dessen Dateien. Die Skill-Dateien kommen erst in Schritt 4 ins Projekt, nicht in den Stand `regel-tests`.

## Startzustand

- Der Tip Splitter im Stand `constitution-mit-fingerprint` aus Kapitel 7: TypeScript, ESLint, Tests mit `node:test` unter `test/`, Constitution in `AGENTS.md` (bei Claude Code dazu `CLAUDE.md` mit `@AGENTS.md`).
- Pfad: Tag `constitution-mit-fingerprint` im eigenen Repository aus Kapitel 7 (`git switch -c regel-tests-basis constitution-mit-fingerprint`).
- Das eingebaute Gedächtnis beider Werkzeuge bleibt abgeschaltet wie in Kapitel 7, Schritt 3.

## Bedingungen

- **Eingebautes Gedächtnis:** Abgeschaltet
- **Zahl der Wiederholungen je Auftrag:** Mindestens 3
- Werkzeug, Harness, Modell und Reasoning-Einstellung bleiben für alle Läufe gleich.

## Schritt 1: Die Regel anlegen

1. Die Regeldatei des eigenen Werkzeugs aus diesem Ordner an denselben Pfad im Projekt kopieren (nicht die Skill-Dateien).
2. Committen und markieren:

```bash
# Claude Code:
git add .claude/rules/tests.md
# GitHub Copilot (Copilot-Harness):
git add .github/instructions/tests.instructions.md
# danach:
git commit -m "Testregel"
git tag regel-tests
```

Nur die Zeile `git add` des eigenen Werkzeugs ausführen (bei beiden Werkzeugen beide). Vor dem Tag mit `git show --stat HEAD` prüfen, dass die Regel im Commit steht.

## Schritt 2: Das Laden sichtbar machen

1. Diagnose vorbereiten. Copilot: Agent Debug Logs aktivieren (`chat.agentHost.agentDebugLog.enabled`, Preview). Claude Code: Hook auf das Ereignis `InstructionsLoaded`, der seine Eingabe (unter anderem `file_path`, `load_reason`, `trigger_file_path`) in eine Datei außerhalb des Projektordners schreibt. Er liefert keinen Zeitstempel und läuft asynchron. Ablageort ist `.claude/settings.local.json` im Projekt (Geltung nur für Dich in diesem Projekt), eingetragen in `.git/info/exclude` (nicht versioniert, gilt nur für dieses Repository). Claude Code hält die Datei nur dann selbst aus Git heraus, wenn es sie selbst anlegt; eine von Hand angelegte Datei muss man selbst ausschließen. So gerät der Hook in keinen Lauf-Branch, `git status` bleibt sauber, und er bleibt bei `git switch --detach regel-tests` erhalten. Vor der ersten Sitzung, im Projektordner:

```bash
echo ".claude/settings.local.json" >> .git/info/exclude
```

Inhalt von `.claude/settings.local.json` (gibt es die Datei schon, den Schlüssel `hooks` dort ergänzen):

```json
{
  "hooks": {
    "InstructionsLoaded": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "cat >> \"$HOME/kapitel-08-instructions.log\"; echo >> \"$HOME/kapitel-08-instructions.log\""
          }
        ]
      }
    ]
  }
}
```

Ohne `matcher` feuert der Hook bei jedem Ladegrund. Die Eingabe kommt als JSON über die Standardeingabe; jede Meldung steht danach als eigene Zeile im Protokoll. Prüfen: `git status` zeigt die Datei nicht. Die Befehlszeile setzt eine POSIX-Shell voraus. Einrichtung von Hooks im Einzelnen: Kapitel 11.
2. Frische Sitzung im lesenden Modus (Kapitel 4) starten, vor dem ersten Auftrag die geladenen Anweisungsdateien prüfen (Claude Code: `/context all`, Abschnitt „Memory files“, und Hook-Protokoll; Copilot: Nachweis gibt es erst zu einer Anfrage, deshalb zuerst „Antworte nur mit OK.“ senden und References bzw. Agent Debug Logs ansehen). Erwartet: Constitution ja, Testregel nein.
3. Prompt (wortgleich im Kapitel):

```text
Lies eine Testdatei unter test/ und beschreibe in zwei Sätzen,
was sie prüft. Ändere keine Datei.
```

4. Erneut prüfen. Erwartet: Testregel geladen, ausgelöst durch die gelesene Testdatei. `/context all` zeigt nur den Stand zum Zeitpunkt der Abfrage; ob nachgeladene Regeln unter „Memory files“ erscheinen, ist nicht dokumentiert.

[[OFFEN: Hook-Konfiguration aus Schritt 2 vor dem Druck in Claude Code prüfen (Hook feuert, Protokoll entsteht, `git status` bleibt sauber) | Autor]]

## Schritt 3: Prüfen, ob die Regel befolgt wird

Jeder Auftrag in einer frischen Sitzung vom Stand `regel-tests`, im Modus mit Schreibrechten.

Auftrag A (vorhandene Testdatei; Platzhalter durch eine vorhandene Testdatei des eigenen Stands ersetzen, möglichst die mit den Eingabeprüfungen):

```text
Ergänze in der Testdatei <vorhandene Testdatei> zwei Tests:
1. Bei 0 Personen kommt eine Fehlermeldung, keine Berechnung.
2. Ein negativer Trinkgeldsatz führt zu einer Fehlermeldung.
Ändere keine Datei außerhalb von test/.
```

Auftrag B (neue Testdatei):

```text
Lege die neue Testdatei test/eingabe-grenzen.test.ts an, ohne vorher
eine andere Testdatei zu lesen. Sie enthält zwei Tests:
1. Ein Rechnungsbetrag von 0 ergibt 0 pro Person.
2. 0 % Trinkgeld ist erlaubt.
Ändere keine Datei außerhalb von test/.
```

Mindestens drei Läufe je Auftrag, jeder in einer frischen Sitzung; Werkzeug, Harness, Modell, Reasoning-Einstellung und Projektstand bleiben gleich, das eingebaute Gedächtnis bleibt abgeschaltet.

Nach jedem Lauf, in dieser Reihenfolge:

1. Diagnose auslesen: Regel schon beim Start geladen? Im Lauf geladen? Auslösende Datei (Claude Code: `trigger_file_path`)? Welcher Zugriff auf eine Testdatei war im Verlauf der erste, Lesen oder Schreiben?
2. `npm test`, `npm run lint`, `npm run typecheck` ausführen und das Ergebnis notieren.
3. Jeden neuen Test im Diff Punkt für Punkt gegen die drei Konventionen bewerten. Nichts vor der Bewertung nachbessern.
4. Lauf sichern, dann zum Ausgangsstand zurückkehren (Branchname je Lauf, etwa `lauf-a1`, `lauf-b2`):

```bash
git switch -c lauf-a1
git add -A
git commit -m "Lauf A1"
git switch --detach regel-tests
git status
```

`git status` muss danach einen sauberen Arbeitsbaum zeigen. Ohne Commit nähme `git switch` geänderte und neue Dateien in den nächsten Lauf mit.

Optional: beide Aufträge vom Stand ohne Regel (`constitution-mit-fingerprint`) wiederholen, um den Beitrag der Regel selbst zu sehen.

Die Prüffälle stammen aus den fachlichen Regeln des Handouts (`planning/case-study.md`) und hängen nicht von der Rest-Cent-Regel ab.

## Schritt 4: Einen Skill anlegen und sein Auslösen prüfen

Erst nach allen Läufen aus Schritt 3, auf eigenem Branch, damit der Stand `regel-tests` ohne Skill bleibt:

```bash
git switch -c skill-basis regel-tests
```

1. Den Skill-Ordner des eigenen Werkzeugs an denselben Pfad im Projekt kopieren (Claude Code: `.claude/skills/release-notizen/`, Copilot-Harness: `.github/skills/release-notizen/`; persönlich: `~/.claude/skills/` bzw. `~/.copilot/skills/`) und committen.
2. Frische Sitzung: `/` tippen. Erscheint `/release-notizen`, ist der Skill gefunden. Claude Code zusätzlich: „What skills are available?“, Zeile Skills in `/context`.
3. Automatischer Aufruf, frische Sitzung: „Was hat sich seit dem letzten Tag geändert? Ändere keine Datei.“ Mindestens dreimal wiederholen. Das Ergebnis ist kurz (seit dem Tag kam nur der Skill-Commit dazu); es geht um das Auslösen. Geladen: am Aufruf und an den Diagnoseinformationen im Sitzungsverlauf ablesen; befolgt: getrennt am Ergebnis. Ein korrektes Ergebnis allein belegt das Laden nicht; ohne Nachweis gilt es als nicht feststellbar.
4. Ausdrücklicher Aufruf, frische Sitzung: `/release-notizen`.
5. Im Kopf `disable-model-invocation: true` ergänzen, Schritte 3 und 4 in frischen Sitzungen wiederholen. Erwartet: automatisch nicht mehr, ausdrücklich weiterhin. Release-Notizen kann das Modell auch ohne den Skill erzeugen; je Lauf getrennt festhalten: Skill geladen? Ergebnis nach seinen Anweisungen?
6. Nur Claude Code: den Schalter aus Schritt 5 wieder herausnehmen und stattdessen `paths: ["package.json"]` im Kopf ergänzen und „What skills are available?“ vor und nach einem Auftrag stellen, der `package.json` liest. Nach Auskunft von Anthropic (GitHub-Issue #49835) steht der Skill erst nach dem Zugriff zur Wahl und fehlt vorher auch im `/`-Menü; geladen wird er auch dann nur, wenn Claude ihn aufruft. Schalter und `paths` nicht kombinieren: Mit dem Schalter lädt Claude den Skill nie selbst, und `paths` kann den Aufruf mit `/release-notizen` bis zum passenden Zugriff verstecken (Folgerung, nicht dokumentiert). Im Copilot-Harness gibt es keine Pfadbindung für Skills.

## Auswertung

Lies für jeden Lauf ab:

- **Regel vor dem Auftrag geladen:** erwartet: Nein
- **Regel nach dem Auftrag geladen:** Ja, Nein oder Nicht feststellbar
- **Auslösende Datei und erster Zugriff auf eine Testdatei**
- **Zeitpunkt des Ladens:** Fall 1, Fall 2 oder Nicht feststellbar
- **Konventionen eingehalten je neuem Test:** von drei
- **`npm test`, `npm run lint`, `npm run typecheck`:** fehlerfrei
- **Dateien außerhalb von `test/` geändert**
- **Branch mit gesichertem Diff**

Fall 1: Regel lag vor dem Erzeugen des Inhalts vor (die Diagnose zeigt die Regel schon vor der Modellgenerierung geladen, in der der Dateiinhalt entstand, etwa nach einem vorausgegangenen Lesezugriff; ein Laden vor dem Schreibvorgang allein genügt nicht). Fall 2: Regel kam mit dem ersten Schreibvorgang (Auslöser ist die neu angelegte Datei). Fall 3: Regel erst nach dem Auftrag sichtbar, Auslöser und Zeitpunkt unbekannt – für den Zeitpunkt „Nicht feststellbar“. Einordnung der Ergebnisse: Kapitel 8, „Ergebnis prüfen“.
