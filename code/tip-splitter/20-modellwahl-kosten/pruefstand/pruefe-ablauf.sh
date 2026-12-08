#!/usr/bin/env bash
# Prüflauf ohne Agent für Kapitel 20: spielt die Git-Befehle und die verdeckte Prüfung der Praxis nach.
# Statt zweier Agentenläufe stehen die Referenzfassungen aus Kapitel 19 (nur gelesen) in den beiden Zweigen;
# die verdeckten Fälle stammen aus pruefstand/test/verdeckt.test.ts dieses Kapitels:
# umsetzen-stark = split.korrigiert.ts, umsetzen-klein = split.fehler.ts (Stellvertreter, kein Modellvergleich).
# Aufruf aus dem Buchordner: bash code/tip-splitter/20-modellwahl-kosten/pruefstand/pruefe-ablauf.sh
set -u
BUCH="$(cd "$(dirname "$0")/../../../.." && pwd)"
B19="$BUCH/code/tip-splitter/19-debugging-refactoring/pruefstand"
B="$BUCH/code/tip-splitter/20-modellwahl-kosten/pruefstand"
W="$(mktemp -d)"
echo "== Umgebung =="; node --version; npm --version; git --version
cp -r "$BUCH/code/tip-splitter/start" "$W/p"; cd "$W/p"
npm ci --silent >/dev/null 2>&1; echo "Exit-Code npm ci: $?"
git init -q; git config user.email pruefstand@example.invalid; git config user.name Pruefstand
mkdir -p .specs/active; printf '# Plan (Platzhalter)\n' > .specs/active/0001-aufteilen.plan.md
git add -A; git commit -qm "Plan freigegeben (Platzhalter)"
echo; echo "== Schritt 1 =="
echo '$ git tag plan-geprueft'; git tag plan-geprueft; echo "Exit-Code: $?"
echo; echo "== Schritt 2 (Stellvertreter: korrigierte Fassung) =="
echo '$ git switch -c umsetzen-stark plan-geprueft'; git switch -c umsetzen-stark plan-geprueft
tail -n +3 "$B19/src/split.korrigiert.ts" > src/split.ts; git add -A; git commit -qm "Umsetzung stark (Stellvertreter)"
echo; echo "== Schritt 3 (Stellvertreter: fehlerhafte Fassung) =="
echo '$ git switch -c umsetzen-klein plan-geprueft'; git switch -c umsetzen-klein plan-geprueft
tail -n +3 "$B19/src/split.fehler.ts" > src/split.ts; git add -A; git commit -qm "Umsetzung klein (Stellvertreter)"
echo; echo "== Schritt 4 =="
for z in umsetzen-stark umsetzen-klein; do
  echo "--- $z ---"
  git switch -q "$z"
  cp "$B/test/verdeckt.test.ts" test/
  node --test test/verdeckt.test.ts 2>&1 | grep -E "^# (tests|pass|fail)"; echo "Exit-Code node --test: ${PIPESTATUS[0]}"
  npm test --silent >/dev/null 2>&1; echo "Exit-Code npm test: $?"
  npm run lint --silent >/dev/null 2>&1; echo "Exit-Code npm run lint: $?"
  npm run typecheck --silent >/dev/null 2>&1; echo "Exit-Code npm run typecheck: $?"
  git diff --stat plan-geprueft "$z"
  git status --short
done
rm test/verdeckt.test.ts
echo "Arbeitsverzeichnis nach dem Löschen:"; git status --short; echo "(leer)"
rm -rf "$W"
