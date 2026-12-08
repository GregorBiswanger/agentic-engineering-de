# Kapitel 17 – Einen Pull Request für den Tip Splitter prüfen

Begleitdatei zum Praxisabschnitt von Kapitel 17 („Review und Pull Request“). Die Schritte entsprechen den Schritten 1 bis 5 und „Ergebnis prüfen“ im Kapitel; Prompts und Befehle stehen dort wortgleich.

**Status:**

- `git diff --stat main...HEAD`, `git diff main...HEAD -- test/`, `git diff main...HEAD`, `git diff main...HEAD > review.diff` mit anschließendem `git status --short` (zeigt `?? review.diff`), `git push -u origin <zweig>` gegen ein lokales Bare-Repository sowie `git merge --squash` mit `git log -1 --format=%B` (Nachricht beginnt mit „Squashed commit of the following:“ und enthält die Einzelnachrichten mit Schritt-Kennung) sind am 29.11.2026 ohne Agent in einem temporären Git-Repository ausgeführt (git 2.43.0).
- `gh pr create --base main --title … --body-file …`: Optionen mit `gh pr create --help` (gh 2.89.0) geprüft, gegen GitHub **nicht ausgeführt – das ist Teil Deiner Übung.** `--reviewer @copilot` laut GitHub-Doku (Belegpaket F17-38).
- Schritte 2 bis 5 brauchen einen Agenten bzw. GitHub: **ungeprüft – diese Schritte führst Du selbst durch.**
- Offen beim Autor: Weg für einen roten Befund nach abgeschlossenem Lebenszyklus; Rückführung per Squash-Merge oder Merge mit erhaltenen Schritt-Commits (mit Einstellung der Squash-Nachricht); Auswahl der Reviewer-Agenten in VS Code, ob `tools` dort tatsächlich sperrt und ob die eingebauten Copilot-CLI-Agenten im Tarif verfügbar sind; ob und wie ein Agentic Workflow als Pflichtprüfung eingerichtet wird.
- Die beiden Prompts in Schritt 2 sind ungeprüft: Sie wurden mit keinem Agenten ausgeführt – das ist Teil Deiner Übung.

## Startzustand

Stand am Ende von Kapitel 16 (`code/tip-splitter/16-umsetzen-belegen/README.md`), aber vor der Rückführung: Iteration 1 umgesetzt, Readiness-Urteil `READY`, abgenommen, `/sdd-lifecycle` durchlaufen (Spec in `.specs/done/`, Plan in `.specs/plan-archive/`), Arbeitszweig `feature/0001-<kurzname>` mit einem Commit je Schritt, noch nicht in den Hauptzweig zurückgeführt. Für Schritt 4 braucht das Repository einen Remote `origin` auf GitHub. Verwendet wird FeatherSpec 1.10.0.

## Schritt 1: Den Diff selbst lesen

```bash
git diff --stat main...HEAD
git diff main...HEAD -- test/
git diff main...HEAD
```

Eigene Befunde notieren, bevor das KI-Review läuft.

## Schritt 2: Zwei spezialisierte Reviewer in neuen Sitzungen

```bash
git diff main...HEAD > review.diff
```

Zwei Reviewer anlegen (Copilot: `.github/agents/security-reviewer.agent.md` und `.github/agents/spec-reviewer.agent.md` mit `name`, `description`, `tools: ['read', 'search']`; Claude Code: `.claude/agents/security-reviewer.md` und `.claude/agents/spec-reviewer.md` mit `name`, `description`, `tools: Read, Grep, Glob`) und jedem seinen Auftrag geben. Security Reviewer:

```prompt
Du bist der Security Reviewer. Prüfe den Diff in review.diff nur auf
Sicherheitsprobleme: unzureichende Eingabevalidierung, Daten in
Fehlermeldungen und Logs, unsichere Abhängigkeiten, fehlende
Berechtigungsprüfungen. Fachliche Regeln, Tests und Stil gehören nicht
zu Deinem Auftrag.
Nenne jeden Befund mit Datei, Zeile und dem Beleg im Code und gib an,
ob er neu eingeführt, verschärft oder vorbestehend ist. Bewerte ihn mit
Rot (ausnutzbare Schwachstelle) oder Orange (relevanter
Verbesserungsbedarf). Ohne relevante Befunde lautet Dein Ergebnis Grün
(kein relevanter Handlungsbedarf).
„Keine Befunde“ ist ein gültiges Ergebnis. Ändere nichts.
```

Spec Reviewer:

```prompt
Du bist der Spec Reviewer. Prüfe den Diff in review.diff gegen die Spec
unter .specs/done/. Melde nur Lücken in der Korrektheit und in den
Akzeptanzkriterien, Code ohne zugehöriges Kriterium und gelöschte oder
abgeschwächte Tests. Sicherheit und Stil gehören nicht zu Deinem
Auftrag.
Nenne jeden Befund mit Datei, Zeile und dem Beleg im Code. Bewerte ihn
mit Rot (ein Akzeptanzkriterium ist verletzt oder nicht erfüllt) oder
Orange (relevanter Verbesserungsbedarf). Ohne relevante Befunde lautet
Dein Ergebnis Grün (kein relevanter Handlungsbedarf).
„Keine Befunde“ ist ein gültiges Ergebnis. Ändere nichts.
```

Jeder Reviewer läuft in einer neuen Sitzung, möglichst mit einem Modell einer anderen Familie als der Entwicklungsagent. Claude Code: „Lass die Subagents security-reviewer und spec-reviewer review.diff prüfen.“ Copilot: Agent in neuer Sitzung wählen (Weg offen). Stil prüft das Lint-Gate (`npm run lint`). Weitere Reviewer, etwa für Performance, nach demselben Muster anlegen. Danach `git status --short`: erwartet nur `?? review.diff` und die neu angelegten Reviewer-Dateien.

## Schritt 3: Befunde einordnen

Jeden Befund an der genannten Stelle nachprüfen (bestätigt oder Fehlalarm; neu eingeführt, verschärft oder vorbestehend) und nach der Review-Policy der Übung entscheiden: Rote Befunde beider Reviewer blockieren den Merge, orange Befunde umsetzen oder begründet verwerfen. Prüffall selbst nachrechnen: 110,00 Euro auf drei Personen → 36,67 / 36,67 / 36,66. „Keine Befunde“ ist ein gültiges Ergebnis. Danach `review.diff` löschen.

## Schritt 4: Beschreibung und Pull Request

```prompt
Schreibe eine Beschreibung für den Pull Request von
feature/0001-<kurzname> nach main mit drei Abschnitten: Ziel (mit
Verweis auf die Spec), Testnachweis (npm test, npm run typecheck und
npm run lint mit ihren Ergebnissen aus den Verified-Einträgen und dem
Readiness-Urteil) und Offene Punkte. Schreibe nichts, was nicht in
Spec, Plan oder Diff steht. Speichere sie als pr-body.md und committe
sie nicht.
```

```bash
git push -u origin feature/0001-<kurzname>
gh pr create --base main --title "<Titel>" --body-file pr-body.md
```

Optional KI-Review im Pull Request (Copilot als Reviewer, Claude Code Review bei Team/Enterprise); Befundliste und Stufen mit dem lokalen Review vergleichen.

## Schritt 5: Zusammenführen

Nur ohne offenen roten Befund und nach menschlichem Lesen des Diffs. Methode und Einstellung: offen beim Autor.

## Ergebnis prüfen

```bash
git switch main
git pull
git log -1 --format=%B
```

Dein Review und Dein Pull Request sind in Ordnung, wenn alle Prüfpunkte zutreffen:

- **Selbst-Review:** Eigene Befunde notiert, bevor das KI-Review lief
- **Reviewer ohne Schreibrechte:** Außer `review.diff` und den Dateien der Reviewer nichts neu oder geändert
- **Spezialisierung:** Zwei Reviewer mit eigenem Auftrag und eigenen Kriterien, jeder nur für seine Kategorie
- **Modellfamilie:** Reviewer aus einer anderen Modellfamilie als der Entwicklungsagent, sofern ein geeignetes Modell verfügbar war
- **Befundliste:** Jeder Befund mit Datei, Zeile und Stufe, oder „Keine Befunde“
- **Einordnung:** Jeder Befund als bestätigt, Fehlalarm, vorbestehend oder neu eingeführt eingeordnet, mit seiner Folge für den Merge nach der Review-Policy
- **PR-Beschreibung:** Ziel, Testnachweis, offene Punkte; jede Aussage in Spec, Plan oder Diff belegt
- **Historie:** Schritt-Kennungen auf dem Hauptzweig, als Commits oder in der Squash-Nachricht

## Zusatz: Eigenen Review-Workflow mit GitHub Agentic Workflows aufsetzen

Zum Abschnitt „Eigenen Review-Workflow mit GitHub Agentic Workflows aufsetzen“ im Kapitel (Public Preview). Befehle laut Dokumentation, gegen kein Repository ausgeführt. Voraussetzungen: Repository auf github.com mit Schreibrecht und aktivierten Actions, GitHub CLI ab 2.0.0, Coding Agent mit Zugangsdaten der gewählten Engine.

```bash
gh auth login --scopes repo,workflow
gh extension install github/gh-aw
gh aw init
```

Auftrag an den Coding Agent (Slash Command als Beispiel für GitHub Copilot dokumentiert):

```prompt
/agentic-workflows Erstelle einen Workflow mit einem Test Reviewer, der
bei jedem geöffneten oder aktualisierten Pull Request läuft. Er prüft
nur, ob Tests fehlen oder abgeschwächt wurden: gelöschte Tests, weichere
Zusicherungen, neues Verhalten ohne Test. Sicherheit, Performance und
Stil gehören nicht zu seinem Auftrag. Er darf nur lesen und
veröffentlicht seine Befunde mit Datei, Zeile und Beleg im Code als
Review-Kommentare über Safe Outputs. Ohne Befunde lautet sein Ergebnis
„Keine Befunde“.
```

Danach `gh aw compile`, beide Dateien (`.github/workflows/<name>.md` und `<name>.lock.yml`) committen und pushen; Ausführung per Pull Request oder `gh aw run <name>`.
