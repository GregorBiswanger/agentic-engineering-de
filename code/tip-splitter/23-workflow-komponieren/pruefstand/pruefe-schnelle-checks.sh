#!/usr/bin/env bash
# Prüflauf ohne Agent für Kapitel 23: Wie lassen sich die drei Gates des Tip Splitter
# auf einen Baby Step verkleinern, und was erzeugen die schnellen Varianten?
# Arbeitsstand: Startzustand, korrigierte Fassung aus Kapitel 19 (nur gelesen) als src/split.ts,
# Tests aus Kapitel 19 und 22 (nur gelesen). Nichts davon ist Teil des Tip Splitter.
# Aufruf aus dem Buchordner: bash code/tip-splitter/23-workflow-komponieren/pruefstand/pruefe-schnelle-checks.sh
set -u
BUCH="$(cd "$(dirname "$0")/../../../.." && pwd)"
B19="$BUCH/code/tip-splitter/19-debugging-refactoring/pruefstand"
B22="$BUCH/code/tip-splitter/22-subagents-parallel/pruefstand"
W="$(mktemp -d)"
zeit() { local s e; s=$(date +%s%N); "$@" >/tmp/k23-out.txt 2>&1; local rc=$?; e=$(date +%s%N); echo "Exit-Code: $rc · Dauer: $(( (e-s)/1000000 )) ms"; }
echo "== Umgebung =="; node --version; npm --version; git --version; date -u +%Y-%m-%dT%H:%MZ
cp -r "$BUCH/code/tip-splitter/start" "$W/tip-splitter"; cd "$W/tip-splitter"
npm ci --silent >/dev/null 2>&1; echo "Exit-Code npm ci: $?"
npx tsc --version
tail -n +3 "$B19/src/split.korrigiert.ts" > src/split.ts
cp "$B19/test/iteration2.test.ts" "$B22/test/grenzfaelle.test.ts" test/
git init -q -b main; git config user.email pruefstand@example.invalid; git config user.name Pruefstand
git add -A; git commit -qm "Arbeitsstand"

echo; echo "== 1. Voller Lauf (je zweimal, Dauer in ms) =="
for c in "npm test" "npm run lint" "npm run typecheck"; do
  for i in 1 2; do echo "\$ $c"; zeit $c; done
done

echo; echo "== 2. Tests verkleinern =="
echo '$ node --test test/grenzfaelle.test.ts'; zeit node --test test/grenzfaelle.test.ts
grep -E "^(# |ℹ )(tests|pass|fail)" /tmp/k23-out.txt
echo '$ node --test --test-name-pattern="90,00" '; zeit node --test --test-name-pattern="90,00"
grep -E "^(# |ℹ )(tests|pass|fail|skipped)" /tmp/k23-out.txt

echo "--- welche Tests liefen mit dem Muster ---"; node --test --test-name-pattern="90,00" 2>&1 | grep -E "^ok"
echo "--- Gegenprobe: Muster ohne Treffer, Pfad ohne Datei ---"
echo '$ node --test --test-name-pattern="gibt-es-nicht"'; zeit node --test --test-name-pattern="gibt-es-nicht"
grep -E "^(# |ℹ )(tests|pass|fail)" /tmp/k23-out.txt
echo '$ node --test test/gibt-es-nicht.test.ts'; zeit node --test test/gibt-es-nicht.test.ts
echo '$ node --test  (voll, zum Vergleich)'; zeit node --test; grep -E "^(# |ℹ )tests" /tmp/k23-out.txt

echo; echo "== 3. Lint verkleinern =="
echo '$ npx eslint --max-warnings 0 src/split.ts'; zeit npx eslint --max-warnings 0 src/split.ts
echo '$ npx eslint . --max-warnings 0 --cache  (erster Lauf)'; zeit npx eslint . --max-warnings 0 --cache
echo "Cache-Datei .eslintcache angelegt: $(test -f .eslintcache && echo ja || echo nein)"
echo '$ npx eslint . --max-warnings 0 --cache  (zweiter Lauf, nichts geändert)'; zeit npx eslint . --max-warnings 0 --cache
echo '$ git status --short'; git status --short

echo; echo "== 4. Typprüfung inkrementell (tsconfig: noEmit true) =="
echo '$ npx tsc --incremental  (erster Lauf)'; zeit npx tsc --incremental; cat /tmp/k23-out.txt
echo "Erzeugte .tsbuildinfo-Dateien: $(find . -name '*.tsbuildinfo' -not -path './node_modules/*' | tr '\n' ' ')"
echo "Erzeugte .js-Dateien in src/ und test/: $(find src test -name '*.js' | wc -l)"
echo '$ npx tsc --incremental  (zweiter Lauf, nichts geändert)'; zeit npx tsc --incremental
echo '$ git status --short'; git status --short
echo "--- Gegenprobe: Typfehler, dann inkrementell prüfen ---"
printf 'export const kaputt: number = "x";\n' >> src/split.ts
echo '$ npx tsc --incremental'; zeit npx tsc --incremental; head -3 /tmp/k23-out.txt
git checkout -q -- src/split.ts
echo '$ npx tsc --incremental  (nach Rücknahme)'; zeit npx tsc --incremental
rm -rf "$W" /tmp/k23-out.txt
