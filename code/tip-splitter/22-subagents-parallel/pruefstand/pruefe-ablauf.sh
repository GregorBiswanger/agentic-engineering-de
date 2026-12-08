#!/usr/bin/env bash
# Prüflauf ohne Agent für Kapitel 22: spielt die Git-Befehle der Praxis nach.
# Statt zweier Agentenläufe legen Stellvertreter die Ergebnisse der Aufträge A und B ab
# (pruefstand/test/grenzfaelle.test.ts, pruefstand/docs/api.md). Als Arbeitsstand dient die
# korrigierte Fassung aus Kapitel 19 (nur gelesen) auf einem Feature-Branch.
# Aufruf aus dem Buchordner: bash code/tip-splitter/22-subagents-parallel/pruefstand/pruefe-ablauf.sh
set -u
BUCH="$(cd "$(dirname "$0")/../../../.." && pwd)"
B19="$BUCH/code/tip-splitter/19-debugging-refactoring/pruefstand"
B="$BUCH/code/tip-splitter/22-subagents-parallel/pruefstand"
W="$(mktemp -d)"
echo "== Umgebung =="; node --version; npm --version; git --version
cp -r "$BUCH/code/tip-splitter/start" "$W/tip-splitter"; cd "$W/tip-splitter"
npm ci --silent >/dev/null 2>&1; echo "Exit-Code npm ci: $?"
git init -q -b main; git config user.email pruefstand@example.invalid; git config user.name Pruefstand
git add -A; git commit -qm "Startzustand"
git switch -q -c iteration-2
tail -n +3 "$B19/src/split.korrigiert.ts" > src/split.ts
git add -A; git commit -qm "Iteration 2 (Stellvertreter: korrigierte Fassung aus Kapitel 19)"
printf 'nicht committet\n' > notiz.txt

echo; echo "== Schritt 1: Etappenbasis und zwei Worktrees =="
echo '$ git status --short'; git status --short
echo '$ git tag etappe-parallel'; git tag etappe-parallel; echo "Exit-Code: $?"
for x in a b; do
  echo "\$ git worktree add ../tip-splitter-$x -b parallel-$x etappe-parallel"
  git worktree add -q "../tip-splitter-$x" -b "parallel-$x" etappe-parallel; echo "Exit-Code: $?"
done
echo '$ git worktree list'; git worktree list | sed "s|$W|<tmp>|"
cd ../tip-splitter-a
echo "--- im Worktree A ---"
echo "src/split.ts vorhanden: $(test -f src/split.ts && echo ja || echo nein)"
echo "notiz.txt (nicht committet) vorhanden: $(test -f notiz.txt && echo ja || echo nein)"
echo "node_modules vorhanden: $(test -d node_modules && echo ja || echo nein)"
echo "Basisprüfung: HEAD = etappe-parallel? $([ "$(git rev-parse HEAD)" = "$(git rev-parse etappe-parallel)" ] && echo ja || echo nein)"
echo "--- Gegenprobe: Worktree vom Default-Branch main statt von der Etappenbasis ---"
git worktree add -q ../tip-splitter-falsch -b falsche-basis main
echo "src/split.ts im Worktree von main vorhanden: $(test -f ../tip-splitter-falsch/src/split.ts && echo ja || echo nein)"
git worktree remove ../tip-splitter-falsch; git branch -q -D falsche-basis

echo; echo "== Schritt 2: Stellvertreter für die Aufträge A und B =="
cd ../tip-splitter-a
npm ci --silent >/dev/null 2>&1; echo "Exit-Code npm ci (A): $?"
cp "$B/test/grenzfaelle.test.ts" test/
node --test test/grenzfaelle.test.ts >/dev/null 2>&1; echo "Exit-Code node --test test/grenzfaelle.test.ts (A): $?"
git add -A; git commit -qm "A: Grenzfälle als Tests"
cd ../tip-splitter-b
mkdir -p docs; cp "$B/docs/api.md" docs/
git add -A; git commit -qm "B: Schnittstelle dokumentiert"

echo; echo "== Schritt 3: Integration in der Hauptsitzung =="
cd ../tip-splitter
for x in a b; do
  echo "\$ git diff --name-only etappe-parallel parallel-$x"; git diff --name-only etappe-parallel "parallel-$x"
done
echo '$ git switch -c integration etappe-parallel'; git switch -q -c integration etappe-parallel; echo "Exit-Code: $?"
for x in a b; do
  echo "\$ git merge --no-ff --no-edit parallel-$x"; git merge -q --no-ff --no-edit "parallel-$x"; echo "Exit-Code: $?"
done
echo '$ git diff --name-only etappe-parallel integration'; git diff --name-only etappe-parallel integration
npm test --silent >/dev/null 2>&1; echo "Exit-Code npm test: $?"
node --test 2>&1 | grep -E "^(# |ℹ )(tests|pass|fail)"
npm run lint --silent >/dev/null 2>&1; echo "Exit-Code npm run lint: $?"
npm run typecheck --silent >/dev/null 2>&1; echo "Exit-Code npm run typecheck: $?"
for x in a b; do git worktree remove "../tip-splitter-$x"; echo "Exit-Code git worktree remove ($x): $?"; done
echo '$ git worktree list'; git worktree list | sed "s|$W|<tmp>|"
rm -rf "$W"
