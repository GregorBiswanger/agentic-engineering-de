# Capability Policy – Tip Splitter

Stand: <Datum> · gilt für: GitHub Copilot (Copilot-Harness in VS Code) und Claude Code

| Stufe | Aktionen | Durchsetzung |
|---|---|---|
| Ohne Rückfrage | Dateien in `src/` lesen und ändern; `npm test`, `npm run lint`, `npm run typecheck`; `git add`, `git commit` | Allow-Regeln, begrenzt durch die Sandbox |
| Nur mit Freigabe | Neue Abhängigkeiten über `npm install <paket>`, das dabei `package.json` und `package-lock.json` ändert; Netzzugriffe | Ask-Regel, Sandbox |
| Nie | Testdateien in `test/` ändern; Prüfdateien ändern (`scripts/`, `.github/`, `eslint.config.js`, `tsconfig.json`, `package.json` außer durch eine freigegebene Installation); Agenteneinstellungen und Kontextdateien ändern (`.claude/settings.json`, `.vscode/`, `AGENTS.md`, `CLAUDE.md`); `.env` lesen; `git push` | Deny-Regeln, Sandbox; Grenzen siehe Kapitel 12 |

Merge und Deployment stehen hier nicht: Sie bleiben beim Menschen.

Abgleich: Jede Zeile hat eine Regel in `.claude/settings.json` bzw. in den
Einstellungen von VS Code (`.vscode/settings.json` und, nur für den Lauf, die
Benutzereinstellungen), und jede Regel steht in dieser Tabelle. Im Copilot-Harness
ist „nie“ für die eingebauten Tools eine Rückfrage, kein Verbot; Verbote gibt es
dort nur als Richtlinie der Organisation. Was keine Schicht durchsetzt, steht als
Lücke mit zusätzlicher Maßnahme in Kapitel 12 (Tabelle „Was die Konfigurationen
des Tip Splitter durchsetzen“): Echte Geheimnisse liegen nicht in Dateien, die der
Agent erreicht, und die Sitzung des Agenten erreicht keine Zugangsdaten mit
Schreibrecht auf das Repository.
