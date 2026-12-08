# Kapitel 13 – FeatherSpec am Tip Splitter einrichten

Begleitdatei zum Praxisabschnitt von Kapitel 13 („Warum eine Spezifikation besser steuert als ein Prompt“). Die Schritte entsprechen den Schritten 1 bis 4 und „Ergebnis prüfen“ im Kapitel; die Befehle stehen dort wortgleich.

**Status:**

- Schritt 1 ist am 01.12.2026 ohne Agent in der Fassung dieser Datei ausgeführt (Linux, Node.js 22.23.5, npm 10.9.9, GNU cp 9.4, Git 2.43.0): `npx degit GregorBiswanger/featherspec#v1.10.0` in ein Zielverzeichnis mit Leerzeichen im Pfad, Kopie des Startzustands aus einem Buchordner mit Leerzeichen im Pfad, `npm ci`, `npm test` (1 bestanden), `npm run lint` und `npm run typecheck` fehlerfrei, `git init`, Commit mit 73 Dateien, `node_modules/` nicht im Index, `FeatherSpecVersion: 1.10.0` in der `AGENTS.md`. Der Lauf vom 28.11.2026 mit der früheren, längeren Befehlsfolge (sechs einzelne Einträge) hatte dasselbe Ergebnis. Nicht geprüft: macOS, Windows (Git Bash, PowerShell).
- Die Vorlage hat vor dem Setup genau 200 Zeilen in der `AGENTS.md` (`wc -l`).
- Schritte 2 bis 4 brauchen einen Agenten: **ungeprüft – führst Du selbst mit einem Agenten durch.** Im Copilot-Harness ist offen, wie die `/sdd-*`-Befehle erreichbar sind (Kapitel 8 und 13, Kasten „In GitHub Copilot“).

## Startzustand

- `code/tip-splitter/start/` (Gerüst ohne fachlichen Code, ein Beispieltest) plus FeatherSpec 1.10.0.
- Offen beim Autor: Ob Iteration 1 in diesem frischen Projekt beginnt (wie im SDD-Crashkurs) oder FeatherSpec in den Stand von Kapitel 12 übernommen wird.

## Bedingungen

Wähle das Modell fest, nicht „Auto“. FeatherSpec: 1.10.0 (`#v1.10.0`).

## Schritt 1: Vorlage holen und Startzustand einbringen

`BUCH` steht für den Ordner mit dem Begleitcode; ersetze den Beispielwert durch Deinen Pfad. Ein Pfad mit Leerzeichen funktioniert, solange er in Anführungszeichen steht.

```bash
npx degit GregorBiswanger/featherspec#v1.10.0 ~/tip-splitter-sdd
cd ~/tip-splitter-sdd
git init
BUCH="$HOME/agentic-engineering-buch"
cp -R "$BUCH/code/tip-splitter/start/"* .
echo "node_modules/" >> .gitignore
npm ci
npm test && npm run lint && npm run typecheck
git add -A
git commit -m "Startzustand mit FeatherSpec 1.10.0"
```

Das `*` hinter dem Verzeichnis überspringt versteckte Dateien. Die `.gitignore` des Startzustands (ein einziger Eintrag, `node_modules/`) wird deshalb nicht kopiert und überschreibt die `.gitignore` der Vorlage nicht, die auch lokale Agent-Einstellungen ausschließt; `node_modules/` fehlt in der Vorlage und wird angehängt. In PowerShell kopierst Du den Inhalt des Startzustands entsprechend mit `Copy-Item -Recurse` (ungeprüft).

## Schritt 2: Projekt im Agenten öffnen

- Claude Code: `claude` im Projektordner, dann `/` tippen.
- GitHub Copilot: Projektordner selbst öffnen, Agent-Modus, `/` tippen. Im Copilot-Harness laufen Prompt-Dateien nicht; Weg in Deinem Lauf klären.

## Schritt 3: `/sdd-setup`

Antworten: Sprache `Deutsch` · neues Projekt · „Tip Splitter: teilt eine Rechnung samt Trinkgeld fair auf mehrere Personen auf.“ · kleiner Dienst ohne externe Frameworks, Rechenlogik in eigenem Modul unter `src/` · Quality Gate `npm run lint` → `npm run typecheck` → `npm test` · TDD-Voreinstellung bestätigen · Ticketsystem `none`.

## Schritt 4: neue Sitzung, Stand prüfen

```bash
git status --short
grep -E "DocLanguage|FeatherSpecVersion|IssueTracker" AGENTS.md
wc -l AGENTS.md
npm test && npm run lint && npm run typecheck
```

Danach `git add -A` und `git commit -m "FeatherSpec eingerichtet"`.

## Ergebnis

Das Projekt ist eingerichtet, wenn alle Prüfpunkte zutreffen:

- **Befehle nach `/` sichtbar:** 13 Befehle `/sdd-*`
- **Einstellungen in `AGENTS.md`:** `DocLanguage: Deutsch`, `IssueTracker: none`
- **Quality Gate in `.memory-bank/techContext.md`:** `npm run lint`, `npm run typecheck`, `npm test`
- **Geänderte Dateien:** Nur Dokumentation, kein Code
- **Zeilen der `AGENTS.md`:** Knapp über 200 oder Kürzungsvorschlag
- **Gates nach dem Setup:** Alle drei grün
