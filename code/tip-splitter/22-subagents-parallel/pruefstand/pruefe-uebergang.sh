#!/usr/bin/env bash
# Prüflauf ohne Agent für den Übergang zwischen Demonstration und Schritt 1 (Kapitel 22).
# Ein Wegwerf-Repository stellt die Lage nach der Demonstration nach: eine neue, nicht versionierte
# Agentendefinition und eine fremde Änderung des Lesers. Es werden nur die Befehle des Kapitels
# ausgeführt; kein Agent, kein Aufruf eines Coding-Werkzeugs.
# Aufruf aus dem Buchordner: bash code/tip-splitter/22-subagents-parallel/pruefstand/pruefe-uebergang.sh
set -u
W="$(mktemp -d)"; cd "$W"
echo "== Umgebung =="; git --version
git init -q -b main; git config user.email pruefstand@example.invalid; git config user.name Pruefstand
printf 'export const a = 1;\n' > eigene-datei.ts; git add -A; git commit -qm "Startzustand"
neu() { mkdir -p .claude/agents; printf -- '---\nname: code-reviewer\ndescription: Prüft Änderungen (nur lesend)\ntools: Read, Grep, Glob\n---\nÄndere keine Datei.\n' > .claude/agents/code-reviewer.md; }

echo; echo "== Fall 1: Definition behalten (nur diese Datei versionieren) =="
neu; printf 'export const a = 2; // eigene, unfertige Änderung\n' > eigene-datei.ts
echo '$ git status --short'; git status --short
echo '$ git status --short -uall   (Dateien in neuen Verzeichnissen)'; git status --short -uall
echo '$ git add .claude/agents/code-reviewer.md'; git add .claude/agents/code-reviewer.md
echo '$ git commit -m "Subagent code-reviewer ergänzen"'; git commit -qm "Subagent code-reviewer ergänzen"; echo "Exit-Code: $?"
echo '$ git status --short   (nur die fremde Änderung bleibt, unberührt)'; git status --short
echo '$ git show --stat --oneline HEAD'; git show --stat --oneline HEAD | sed '/^$/d'
echo "Inhalt eigene-datei.ts: $(cat eigene-datei.ts)"

echo; echo "== Fall 2: Definition nicht behalten (nur diese Datei entfernen) =="
git checkout -q -- eigene-datei.ts; git rm -q -f .claude/agents/code-reviewer.md; git commit -qm "Aufräumen für Fall 2"
neu; printf 'export const a = 3; // eigene Änderung\n' > eigene-datei.ts
echo '$ git status --short'; git status --short
echo '$ rm .claude/agents/code-reviewer.md'; rm .claude/agents/code-reviewer.md; echo "Exit-Code: $?"
echo '$ git status --short   (nur die fremde Änderung bleibt)'; git status --short
echo "Inhalt eigene-datei.ts: $(cat eigene-datei.ts)"

echo; echo "== Fall 3: saubere Basis, danach Etappenbasis =="
git checkout -q -- eigene-datei.ts; neu; git add .claude/agents/code-reviewer.md; git commit -qm "Subagent code-reviewer ergänzen"
echo '$ git status --short   (erwartet: keine Ausgabe)'; git status --short; echo "Ausgabezeilen: $(git status --short | wc -l)"
echo '$ git tag etappe-parallel'; git tag etappe-parallel; echo "Exit-Code: $?"
echo '$ git diff --name-only etappe-parallel   (erwartet: keine Ausgabe; Definition liegt in der Basis)'; git diff --name-only etappe-parallel; echo "Ausgabezeilen: $(git diff --name-only etappe-parallel | wc -l)"
rm -rf "$W"
