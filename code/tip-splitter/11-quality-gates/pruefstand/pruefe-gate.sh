#!/usr/bin/env bash
# Prüflauf für das Quality Gate aus Kapitel 11 (ohne Agent).
# Legt eine Kopie des Startzustands in einem temporären Ordner an, setzt den
# Prüfstand ein (absichtlich falsche Aufteilung, roter Test wie in Kapitel 10)
# und führt das Gate in vier Fällen aus: roter Test, übersprungener Test,
# Lint-Warnung, grün. Danach Hook-Modus und pre-commit-Hook.
# Aufruf aus code/tip-splitter/11-quality-gates/: bash pruefstand/pruefe-gate.sh
set -u
HIER="$(cd "$(dirname "$0")/.." && pwd)"
START="$HIER/../start"
LAUF="$(mktemp -d)/tip-splitter-gate"
cp -r "$START" "$LAUF"
cd "$LAUF" || exit 1
npm ci --no-audit --no-fund > /dev/null 2>&1
cp "$HIER/konfiguration/tsconfig.json" tsconfig.json
mkdir -p scripts .githooks
cp "$HIER/scripts/quality-gate.ts" scripts/
cp "$HIER/konfiguration/pre-commit" .githooks/pre-commit
chmod +x .githooks/pre-commit
cp "$HIER/pruefstand/src/split.falsch.ts" src/split.ts
cp "$HIER/pruefstand/test/rest-cent.test.ts" test/
git init -q && git add -A
git -c user.name=pruefung -c user.email=pruefung@example.invalid \
  commit -qm "Prüfstand: roter Test" --no-verify
git config core.hooksPath .githooks

zeige() { echo "\$ $*"; "$@"; echo "Exit-Code: $?"; echo; }

echo "== Umgebung =="; node --version; npm --version; git --version; echo
echo "== Fall 1: roter Test =="
zeige node scripts/quality-gate.ts

echo "== Fall 2: übersprungener Test =="
sed -i.bak 's/Summe genau", () => {/Summe genau", { skip: "später" }, () => {/' \
  test/rest-cent.test.ts && rm test/rest-cent.test.ts.bak
git diff --stat
npm test > test.log 2>&1; echo "\$ npm test"; tail -n 6 test.log
echo "Exit-Code npm test: $(npm test > /dev/null 2>&1; echo $?)"; rm test.log
zeige node scripts/quality-gate.ts
echo "== pre-commit mit übersprungenem Test =="
git add -A
zeige git -c user.name=pruefung -c user.email=pruefung@example.invalid \
  commit -m "Test übersprungen"
zeige git -c user.name=pruefung -c user.email=pruefung@example.invalid \
  commit --no-verify -qm "Test übersprungen"
git reset -q --hard HEAD~1

echo "== Fall 3: Lint-Warnung (bei richtiger Aufteilung) =="
cp "$HIER/pruefstand/src/split.korrekt.ts" src/split.ts
sed -i.bak 's|^  const rest = |  // eslint-disable-next-line @typescript-eslint/no-unused-vars\n  const rest = |' \
  src/split.ts && rm src/split.ts.bak
git diff -- src/split.ts | grep '^[+-] '
zeige npx eslint .
zeige node scripts/quality-gate.ts

echo "== Fall 3b: benutzte Unterdrückung (Lücke des Gates) =="
cp "$HIER/pruefstand/src/split.korrekt.ts" src/split.ts
cat >> src/split.ts <<'TS'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const unterdrueckt: any = 1;
TS
tail -n 2 src/split.ts
zeige node scripts/quality-gate.ts

echo "== Fall 5: Namensmuster im Testskript (Lücke des Gates) =="
cp "$HIER/pruefstand/src/split.falsch.ts" src/split.ts
cp package.json package.json.orig
sed -i.bak 's|"test": "node --test"|"test": "node --test --test-skip-pattern=Personen"|' \
  package.json && rm package.json.bak
grep '"test"' package.json
npm test > test.log 2>&1; tail -n 6 test.log | head -n 5; rm test.log
zeige node scripts/quality-gate.ts
mv package.json.orig package.json

echo "== Fall 4: grün =="
cp "$HIER/pruefstand/src/split.korrekt.ts" src/split.ts
zeige node scripts/quality-gate.ts

echo "== Hook-Modus =="
cp "$HIER/pruefstand/src/split.falsch.ts" src/split.ts
echo '{"hook_event_name":"Stop","stop_hook_active":false}' \
  | node scripts/quality-gate.ts --hook > hook.json; echo "Exit-Code: $?"
node -e 'const a=JSON.parse(require("fs").readFileSync("hook.json","utf8"));
console.log(JSON.stringify({decision:a.decision,
reason:a.reason.split("\n").slice(0,2).join("\n")+"\n…"},null,2))'
echo "-- stop_hook_active: true --"
echo '{"hook_event_name":"Stop","stop_hook_active":true}' \
  | node scripts/quality-gate.ts --hook; code=$?; echo; echo "Exit-Code: $code"
echo "-- ungültige Eingabe, rot --"
echo 'kaputt' | node scripts/quality-gate.ts --hook | head -c 40; echo
echo "-- grün --"
cp "$HIER/pruefstand/src/split.korrekt.ts" src/split.ts
echo '{"stop_hook_active":false}' | node scripts/quality-gate.ts --hook
code=$?; echo; echo "Exit-Code: $code"
echo "-- Laufzeit --"
time (echo '{}' | node scripts/quality-gate.ts --hook > /dev/null)

echo "== Befehle aus „Ergebnis prüfen“ und Vergleichslauf (Test-Repository) =="
cp "$HIER/pruefstand/src/split.falsch.ts" src/split.ts
git add -A && git -c user.name=pruefung -c user.email=pruefung@example.invalid \
  commit -qm "Prüfstand rot (Kapitel-10-Marke)" --no-verify
git tag tdd-rot-claude-1
git switch -q -c gates-claude-1 tdd-rot-claude-1
mkdir -p .claude && cp "$HIER/konfiguration/claude-settings.json" .claude/settings.json
git add -A
git -c user.name=pruefung -c user.email=pruefung@example.invalid \
  commit -qm "Quality Gate am Rundenende" --no-verify
git tag gate-start-claude-1
git switch -q -c gates-claude-1-ohne gate-start-claude-1
git rm -q .claude/settings.json
git -c user.name=pruefung -c user.email=pruefung@example.invalid \
  commit -qm "Vergleich ohne Hook" --no-verify
git tag gate-ohne-claude-1
git log --oneline --decorate | head -n 3
git switch -q gates-claude-1
echo "-- Agentenänderung nur unter src/, nicht committet --"
cp "$HIER/pruefstand/src/split.korrekt.ts" src/split.ts
zeige git diff --stat gate-start-claude-1 -- . ':!src/'
zeige git status --short -- . ':!src/'
echo "\$ git status --short (ohne Pfad, zum Vergleich)"; git status --short
echo "-- zusätzlich eine neue Datei außerhalb von src/ --"
touch test/neu.test.ts
zeige git status --short -- . ':!src/'
rm test/neu.test.ts
zeige git diff --stat gate-start-claude-1 -- src/

echo; echo "Ordner des Laufs: $LAUF"
