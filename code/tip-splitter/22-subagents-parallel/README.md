# Kapitel 22 – Zwei unabhängige Schritte parallel umsetzen

Begleitdatei zum Praxisabschnitt von Kapitel 22 („Subagents, parallele und unbeaufsichtigte Läufe“). Die Demonstration mit Subagents und die Schritte 1 bis 3 mit „Ergebnis prüfen“ entsprechen dem Praxisabschnitt im Kapitel; Prompts und Befehle stehen dort wortgleich.

**Status:**

- Git-Befehle und Gates ohne Agent am 29.11.2026 ausgeführt (Node.js 22.23.5, npm 10.9.9, git 2.43.0): `bash code/tip-splitter/22-subagents-parallel/pruefstand/pruefe-ablauf.sh`, Protokoll `pruefstand/protokoll-2026-11-29.txt`. Als Arbeitsstand dient die korrigierte Fassung aus Kapitel 19 (`19-debugging-refactoring/pruefstand/src/split.korrigiert.ts`, nur gelesen) auf einem Feature-Branch `iteration-2`; statt zweier Agentenläufe legen Stellvertreter die Ergebnisse ab (`pruefstand/test/grenzfaelle.test.ts`, `pruefstand/docs/api.md`).
- Ergebnis des Prüflaufs: Beide Worktrees stehen auf dem Commit des Tags `etappe-parallel`; im Worktree fehlen `node_modules/` und die nicht committete Datei `notiz.txt`, `src/split.ts` vom Feature-Branch ist vorhanden. Gegenprobe: Ein Worktree vom Default-Branch `main` enthält `src/split.ts` nicht (Stellvertreter für die Standardbasis von Claude Code, die vom Default-Branch des Remote abzweigt). `git diff --name-only` zeigt je Zweig genau die angekündigte Datei; nach dem Zusammenführen `tests 3 / pass 3 / fail 0`, Lint und Typprüfung grün; `git worktree remove` ohne `--force` gelingt, obwohl `node_modules/` im Worktree liegt (ignorierte Dateien).
- Der Prüfstand legt vor Schritt 1 absichtlich eine nicht committete Datei `notiz.txt` an, um zu zeigen, dass sie im Worktree fehlt; deshalb zeigt `git status --short` im Protokoll `?? notiz.txt`, während das Kapitel für den eigenen Lauf keine Ausgabe erwartet.
- Versuch zum Überschreiben (Kapitel 22, „Ein Schreiber für den gemeinsamen Zustand“), am 29.11.2026 ausgeführt: `bash code/tip-splitter/22-subagents-parallel/pruefstand/ueberschreiben.sh`, Protokoll `pruefstand/protokoll-ueberschreiben-2026-11-29.txt`. Zwei Prozesse lesen dieselbe Plan-Datei im selben Verzeichnis, haken je ihren Schritt ab und schreiben die ganze Datei zurück: Danach steht nur der Haken des später schreibenden Prozesses. Dieselben Änderungen auf zwei Git-Zweigen: benachbarte Zeilen ergeben einen Konflikt, auseinanderliegende Zeilen werden ohne Rückfrage zusammengeführt, auch inhaltlich unverträgliche. Der Versuch zeigt den Mechanismus Lesen–Ändern–Schreiben, nicht das Verhalten eines bestimmten Agentenwerkzeugs.
- Der Übergang zwischen Demonstration und Schritt 1 (`git status --short`, gezieltes `git add` und `git commit` oder `rm` für genau die erzeugte Datei, danach `git tag`) ist am 01.12.2026 in einem Wegwerf-Repository ohne Agent ausgeführt (git 2.43.0): `bash code/tip-splitter/22-subagents-parallel/pruefstand/pruefe-uebergang.sh`, Protokoll `pruefstand/protokoll-uebergang-2026-12-01.txt`. Eine fremde Änderung bleibt dabei unberührt.
- Schritte 2 und 3 mit Agent: **von Dir selbst durchzuführen.**
- Die Demonstration mit Subagents (Prompts unten, Agentendefinitionen in `.claude/agents/code-reviewer.md` und `.github/agents/code-reviewer.agent.md`) ist **von Dir selbst durchzuführen**; Syntax, Felder und Speicherorte der Definitionen folgen der Dokumentation (Stand 01.12.2026), ausgeführt wurden sie mit keinem Werkzeug. In der Copilot-Definition steht ein Platzhalter für das Modell, den Du durch einen Namen aus Deiner Modellauswahl ersetzt; `strict-tools-list` und `include-custom-instructions` folgen der Dokumentation der Copilot CLI (Stand 01.12.2026, Copilot CLI 1.0.118) und sind ebenfalls nicht ausgeführt.
- Die beratenden Agenten (Abschnitt „Subagents als Berater“; Definitionen `.claude/agents/strategic-advisor.md` und `.github/agents/advisor.agent.md`, Prompt unten) sind **von Dir selbst durchzuführen**; Felder, Aliase und Speicherorte folgen der Dokumentation (Stand 06.12.2026), ausgeführt wurden sie mit keinem Werkzeug. `model: opus` ist ein in Claude Code dokumentierter Alias, in der Copilot-Definition steht ein Platzhalter für das Modell (am besten ein anderes als das der Hauptsitzung); `strict-tools-list: true` gilt für die Copilot CLI.
- Die Prüffälle von Auftrag A setzen `splitBill({ amount, tipPercent, people })` aus `src/split.ts` mit `{ perPerson, totalTip }` voraus. Weicht Deine Schnittstelle ab, passe Import und Aufrufe an, nicht die erwarteten Werte. Beide Fälle hängen weder von der Regel für überzählige Cents noch vom Aufrunden der zweiten Iteration ab.

## Startzustand

Dein Tip Splitter mit sauberem Arbeitsverzeichnis (`git status --short` gibt nichts aus), etwa am Ende von Kapitel 21 oder auf dem Branch der zweiten Iteration.

## Demonstration: Subagents beauftragen, prüfen und einen eigenen Agenten erzeugen lassen

Voraussetzung: der Tip Splitter wie unter „Startzustand“; die Demonstration ändert außer der erzeugten Agentendefinition nichts.

Stufe 1, Delegation im Prompt (optional, vor der Demonstration):

```prompt
Setze einen Subagent ein, der die Aufteilungsfunktion in src/split.ts
untersucht. Der Subagent kennt dieses Gespräch nicht: Es geht um die
Berechnung von Betrag, Trinkgeld und Anteil je Person; die Tests liegen
unter test/. Er soll herausfinden, wo gerundet wird, wie die Funktion mit
ungültigen Eingaben umgeht und welche Grenzfälle noch kein Test abdeckt.
Er darf nur lesen und ändert keine Datei.
Ergebnis: höchstens zehn Zeilen, je Befund Datei, Zeile und ein Satz.
Der Auftrag ist erledigt, wenn jede Fundstelle Datei und Zeile nennt.
```

Schritt A: zwei Subagents mit zwei Modellen (der zweite baut auf dem ersten auf, nichts läuft parallel):

```prompt
Setze zwei Subagents nacheinander ein, beide nur lesend.
Der erste arbeitet mit dem Modell Haiku: Er findet alle Dateien und Tests,
die mit der Aufteilung der Rechnung zu tun haben.
Der zweite arbeitet mit dem Modell Sonnet: Er bewertet anhand dieser
Fundstellen, welche fachlichen Fehler bei Rundung und ungültigen Eingaben
möglich sind.
Beide geben höchstens zehn Zeilen mit Datei und Zeile zurück.
```

Schritt B: den Agenten code-reviewer erzeugen lassen:

```prompt
Erstelle für dieses Repository einen wiederverwendbaren Subagent namens
code-reviewer. Er prüft Änderungen auf fachliche Fehler,
Sicherheitsprobleme und fehlende Tests und ändert nie eine Datei.
Die geänderten Dateien nennt ihm der Auftrag.
Verwende ein Sonnet-Modell, sofern mein Werkzeug das zulässt, und
beschränke seine Werkzeuge im Feld tools auf Lesen und Suchen.
Er liefert je Befund Priorität, Datei, Zeile und einen Vorschlag.
Lege die Datei dort ab, wo mein Werkzeug Agentendefinitionen erwartet,
und nenne mir den Pfad.
```

Schritt C: den erzeugten Agenten aufrufen:

```prompt
Setze den Subagent code-reviewer für die Änderungen in src/split.ts ein.
Er kennt dieses Gespräch nicht: Geprüft wird die Aufteilung der Rechnung
(Rundung, überzählige Cents, ungültige Eingaben). Er ändert nichts und
liefert die Liste laut seiner Definition.
```

Prüfliste: Die Anzeige zeigt zwei Subagents (Claude Code: `/tasks`; VS Code: Subagent-Anzeige und „Open Subagent“). In Claude Code nennt `/tasks` Haiku für den ersten und Sonnet für den zweiten Subagent. Die Definition nennt im Feld `tools` nur Lese- und Suchwerkzeuge (Copilot CLI: zusätzlich `strict-tools-list: true`; fehlt die Zeile, ergänze sie), und die Werkzeugaktivität des code-reviewers enthält keinen Schreibzugriff. Der Hauptkontext wächst nur um Aufträge und die kurzen Listen.

Claude Code: `.claude/agents/code-reviewer.md` (Beispiel in diesem Ordner); GitHub Copilot: `.github/agents/code-reviewer.agent.md` (Beispiel in diesem Ordner, Platzhalter im Feld `model` ersetzen; `strict-tools-list: true` gilt für die Copilot CLI, VS Code leitet das Feld laut Dokumentation nicht weiter; in der Copilot CLI nach dem Anlegen neu starten). Ein Custom Agent folgt als Subagent den Repository-Instruktionen in der Copilot CLI nur mit `include-custom-instructions: true`; die Beispieldefinition setzt das bewusst nicht.

## Optional: einen Berater als Custom Agent einsetzen

Der Berater ist ein Subagent mit schmaler Rolle (Lese- und Suchwerkzeuge, eigenes Modell, Auftrag: beraten statt umsetzen). Legst Du die Definition an, wie in Stufe 3 beschrieben, gilt für die erzeugte Datei der Übergang unten. Beispiele in diesem Ordner: `.claude/agents/strategic-advisor.md` (Claude Code) und `.github/agents/advisor.agent.md` (GitHub Copilot, Platzhalter im Feld `model` ersetzen; in der Copilot CLI nach dem Anlegen neu starten). Aufruf (in Copilot heißt der Agent `advisor`):

```prompt
Hole vor der Umsetzung der Rundungsregel in src/split.ts den Rat des
Subagents strategic-advisor ein. Der Subagent kennt dieses Gespräch nicht:
Gib ihm die Aufgabe, die Randbedingungen, die bisherigen Befunde und den
geplanten Ansatz mit. Prüfe seine Empfehlung gegen das, was sich im Code
und in den Tests belegen lässt, und setze nur um, was sich belegen lässt.
```

Prüfliste: Die Anzeige zeigt, dass der Berater aufgerufen wurde (andernfalls verlangst Du ihn ausdrücklich im Prompt); seine Werkzeugaktivität enthält keinen Schreibzugriff; der Hauptagent nennt, welche Empfehlung er umsetzt und welche nicht. Dass ein Berater aufgerufen wird, ist nicht garantiert; was geschehen muss, gehört in ein Quality Gate (Kapitel 11).

## Übergang: das Arbeitsverzeichnis wieder sauber machen

Der erzeugte code-reviewer liegt als neue Agentendefinition im Repository, und Schritt 1 setzt voraus, dass `git status --short` nichts ausgibt. Prüfe zuerst, was die Übung verändert hat:

```bash
git status --short
```

Erwartet ist höchstens die eine Definition, etwa `?? .claude/agents/code-reviewer.md`; liegt sie in einem neuen Verzeichnis, zeigt Git nur `?? .claude/`, und `git status --short -uall` nennt die Datei darin. Steht dort mehr, stammt es nicht aus der Übung: Lass es unangetastet und kläre es auf Deine übliche Weise. Lies die Definition und behalte sie nur, wenn Du ihr zustimmst. Dann versioniere genau diese Datei, mit dem Pfad, den Dein Agent genannt hat (bei GitHub Copilot `.github/agents/code-reviewer.agent.md`):

```bash
git add .claude/agents/code-reviewer.md
git commit -m "Subagent code-reviewer ergänzen"
```

Willst Du sie nicht behalten und ist sie neu (`??`), entferne nur diese eine:

```bash
rm .claude/agents/code-reviewer.md
```

Zeigt die Ausgabe ` M`, hat der Agent eine versionierte Datei geändert; `git diff <Pfad>` zeigt die Änderung. Nimm weder `git add .` noch `git reset --hard` noch `git clean -fd`: Sie erfassen oder löschen auch, was nicht aus der Übung stammt. Erst wenn `git status --short` nichts mehr ausgibt, legt Schritt 1 die Etappenbasis fest. Eine committete Definition liegt dann in der Etappenbasis, und der Dateiabgleich in Schritt 3 meldet sie nicht als Änderung; taucht sie dort in einem Zweig auf, hat ein Helfer sie angefasst, und das ist ein Befund wie jede nicht angekündigte Datei.

## Schritt 1: Etappenbasis festlegen und zwei Worktrees anlegen

```bash
git status --short
git tag etappe-parallel
git worktree add ../tip-splitter-a -b parallel-a etappe-parallel
git worktree add ../tip-splitter-b -b parallel-b etappe-parallel
git worktree list
```

Danach in beiden Worktrees `npm ci`.

## Schritt 2: Zwei Sitzungen starten, je eine je Worktree

```prompt
Du arbeitest im Worktree tip-splitter-a auf dem Branch parallel-a.
Prüfe zuerst, ob git rev-parse HEAD dem Tag etappe-parallel entspricht;
wenn nicht, melde BLOCKED.
Auftrag: Lege test/grenzfaelle.test.ts mit zwei Fällen an:
0,00 Euro, 10 %, 3 Personen ergeben je 0 Euro, Trinkgeld 0 Euro;
90,00 Euro, 0 %, 3 Personen ergeben je 30 Euro, Trinkgeld 0 Euro.
Ändere keine andere Datei, nichts unter src/, keine package.json.
Prüfbefehl: node --test test/grenzfaelle.test.ts
Committe auf parallel-a. Antworte in höchstens 15 Zeilen:
Status (DONE oder BLOCKED), geänderte Dateien, Prüfbefehl und Ergebnis,
Abweichungen, offene Frage.
```

Für B derselbe Prompt mit Worktree `tip-splitter-b`, Branch `parallel-b` und dem Auftrag: „Beschreibe in docs/api.md die Schnittstelle von splitBill: Eingaben, Ausgabe und die Fehlerfälle laut Code. Ändere keine andere Datei.“ Prüfbefehl für B: `git diff --name-only etappe-parallel`, erwartet nur `docs/api.md`.

Optional, Subagent-Variante in Claude Code: Basis im Worktree des Subagents mit `git rev-parse HEAD` prüfen, einmal mit Standard und einmal mit `worktree.baseRef: "head"`.

## Schritt 3: In der Hauptsitzung zusammenführen

Sind die Gates grün: `git switch <Dein Branch>` und `git merge integration`.


```bash
git diff --name-only etappe-parallel parallel-a
git diff --name-only etappe-parallel parallel-b
git switch -c integration etappe-parallel
git merge --no-ff --no-edit parallel-a
git merge --no-ff --no-edit parallel-b
npm test
npm run lint
npm run typecheck
git worktree remove ../tip-splitter-a
git worktree remove ../tip-splitter-b
```

## Ergebnis

Dein Ablauf ist belegt, wenn alle Prüfpunkte zutreffen:

- **Basisprüfung A und B:** `HEAD` = `etappe-parallel`
- **Rückmeldungen:** je höchstens 15 Zeilen, Status DONE
- **Dateien A / B:** Nur `test/grenzfaelle.test.ts` / nur `docs/api.md`
- **Gates auf `integration`:** `npm test`, `npm run lint`, `npm run typecheck` grün
