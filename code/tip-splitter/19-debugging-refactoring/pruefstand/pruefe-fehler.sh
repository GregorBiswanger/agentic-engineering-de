#!/usr/bin/env bash
# Prüflauf für Kapitel 19 (ohne Agent): spielt die Schritte der Praxis mit den
# Referenzfassungen des Prüfstands nach. Legt eine Kopie des Startzustands in
# einem temporären Ordner an, setzt die fehlerhafte Fassung ein, reproduziert
# den Fehler, führt den roten Regressionstest aus, prüft die Fassung, die das
# Symptom überdeckt, prüft die Korrektur mit den zurückgehaltenen Fällen, führt
# einen Mutanten von Hand aus, erfasst die Referenz (Snapshot) und committet
# Korrektur, Grenzfälle, Referenz und Refactoring getrennt.
# Die ersten zwei Zeilen jeder Fassung (Hinweis auf den Prüfstand) werden beim
# Kopieren entfernt, damit sie dem Agenten die Ursache nicht verraten.
# Aufruf aus code/tip-splitter/19-debugging-refactoring/: bash pruefstand/pruefe-fehler.sh
set -u
B="$(cd "$(dirname "$0")" && pwd)"
START="$B/../../start"
LAUF="$(mktemp -d)/tip-splitter-19"
cp -r "$START" "$LAUF"
cd "$LAUF" || exit 1
npm ci --no-audit --no-fund > /dev/null 2>&1
git() { command git -c user.name=pruefung -c user.email=pruefung@example.invalid "$@"; }
zeige() { echo "\$ $*"; "$@"; echo "Exit-Code: $?"; echo; }
gates() {
  npm test > t.log 2>&1; echo "Exit-Code npm test: $?"
  grep -E "^(not )?ok |^# (tests|pass|fail) " t.log; rm t.log
  npm run lint > l.log 2>&1; echo "Exit-Code npm run lint: $?"; rm l.log
  npm run typecheck > c.log 2>&1; echo "Exit-Code npm run typecheck: $?"; rm c.log
  echo
}

echo "== Umgebung =="; node --version; npm --version; command git --version; echo

echo "== Einrichtung =="
mkdir -p scripts
cp "$B/scripts/aufteilen.ts" scripts/
cp "$B/test/iteration2.test.ts" test/
tail -n +3 "$B/src/split.fehler.ts" > src/split.ts
git init -q && git add -A && git commit -qm "Prüfstand: Aufrunden mit Fehler"
gates

echo "== Schritt 1: Reproduktion =="
zeige node scripts/aufteilen.ts 100 10 2
zeige node scripts/aufteilen.ts 100 10 3

echo "== Schritt 2: Experiment zur Hypothese =="
zeige node scripts/aufteilen.ts 19.99 10 1
echo '$ git status --short'; git status --short; echo "(Ende der Ausgabe)"; echo

echo "== Schritt 3: roter Regressionstest =="
cp "$B/test/aufrunden.test.ts" test/
npm test > t.log 2>&1; echo "Exit-Code npm test: $?"
sed -n '/^not ok 1/,/^  code:/p' t.log
grep -E "^(not )?ok |^# (tests|pass|fail) " t.log; rm t.log
echo

echo "== Nebenbefund: Akzeptanztests von Iteration 1 gegen die fehlerhafte Fassung =="
# Anbindung wie im Beispiel von akzeptanztests/rechnung.akzeptanz.test.ts.
node -e '
const fs = require("node:fs");
const quelle = process.argv[1];
let s = fs.readFileSync(quelle, "utf8");
s = s.replace(/function aufteilen\([^)]*\): Ergebnis \{[\s\S]*?\n\}/, [
  "function aufteilen(rechnungsbetrag: number, trinkgeldProzent: number, personen: number): Ergebnis {",
  "  const r = splitBill({ amount: rechnungsbetrag, tipPercent: trinkgeldProzent, people: personen });",
  "  return { gesamtbetrag: rechnungsbetrag + r.totalTip, trinkgeld: r.totalTip, anteile: r.perPerson };",
  "}"].join("\n"));
s = s.replace("import assert from \"node:assert/strict\";",
  "import assert from \"node:assert/strict\";\nimport { splitBill } from \"../src/split.ts\";");
fs.writeFileSync("test/akzeptanz.test.ts", s);
' "$B/../../akzeptanztests/rechnung.akzeptanz.test.ts"
for fassung in fehler korrigiert; do
  tail -n +3 "$B/src/split.$fassung.ts" > src/split.ts
  echo "-- Fassung: $fassung"
  node --test --test-reporter=spec test/akzeptanz.test.ts 2>&1 | grep -E "^  [✔✖]" | cut -c1-80
done
rm test/akzeptanz.test.ts
git checkout -q -- src/split.ts
echo

echo "== Gegenprobe: Symptom überdeckt =="
tail -n +3 "$B/src/split.symptom.ts" > src/split.ts
git diff -- src/split.ts
gates
git checkout -q -- src/split.ts

echo "== Schritt 4: Korrektur an der Ursache =="
tail -n +3 "$B/src/split.korrigiert.ts" > src/split.ts
git diff -- src/split.ts
gates
zeige node scripts/aufteilen.ts 100 10 2
git add -A && git commit -qm "Aufrunden in ganzen Cent rechnen (Regressionstest)"

echo "== Schritt 5: Korrektur mit zurückgehaltenen Fällen prüfen =="
# Die Datei liegt im Begleitcode außerhalb des Projekts und wird erst jetzt kopiert.
echo "-- unabhängig implementierte Referenztests (bekannte Fälle)"
cp "$B/test/aufrunden.test.ts" test/referenz-aufrunden.test.ts
node --test test/referenz-aufrunden.test.ts > r.log 2>&1; echo "Exit-Code: $?"
grep -E "^(not )?ok |^# (tests|pass|fail) " r.log; rm r.log test/referenz-aufrunden.test.ts
for fassung in fehler symptom korrigiert; do
  tail -n +3 "$B/src/split.$fassung.ts" > src/split.ts
  echo "-- zurückgehaltene Fälle gegen Fassung: $fassung"
  cp "$B/zurueckgehalten/grenzfaelle.test.ts" test/grenzfaelle.test.ts
  node --test test/grenzfaelle.test.ts > r.log 2>&1; echo "Exit-Code: $?"
  grep -E "^(not )?ok |^# (tests|pass|fail) " r.log; rm r.log test/grenzfaelle.test.ts
done
git checkout -q -- src/split.ts
echo "-- Rundungsgrenze 9,01 Euro, 11 %, 1 Person: Fehlerfassung gegen Korrektur"
for fassung in fehler korrigiert; do
  tail -n +3 "$B/src/split.$fassung.ts" > src/split.ts
  echo "Fassung $fassung:"; node scripts/aufteilen.ts 9.01 11 1
done
git checkout -q -- src/split.ts
echo "-- Rundung bei genau einem halben Cent: 4,55 Euro, 10 %, 1 Person (Arbeitsfassung: nach oben)"
node scripts/aufteilen.ts 4.55 10 1
echo

echo "== Schritt 6: Mutation von Hand =="
echo "-- Zeilenabdeckung mit den bisherigen Tests (Korrektur)"
node --test --experimental-test-coverage > c.log 2>&1; echo "Exit-Code: $?"
grep -E "^# (tests|pass|fail) |split.ts" c.log; rm c.log
echo "-- Mutant: Math.round -> Math.ceil beim Trinkgeld"
sed -i 's/const tipCents = Math.round(/const tipCents = Math.ceil(/' src/split.ts
git diff -- src/split.ts
echo "-- Lauf 1: bisherige Tests"
npm test > t.log 2>&1; echo "Exit-Code npm test: $?"
grep -E "^(not )?ok |^# (tests|pass|fail) " t.log; rm t.log
echo "-- Lauf 2: mit den zurückgehaltenen Fällen"
cp "$B/zurueckgehalten/grenzfaelle.test.ts" test/grenzfaelle.test.ts
npm test > t.log 2>&1; echo "Exit-Code npm test: $?"
grep -E "^(not )?ok |^# (tests|pass|fail) " t.log; rm t.log
git checkout -q -- src/split.ts
echo "-- Mutant entfernt, Fälle bleiben als Regressionstest"
gates
git add -A && git commit -qm "Grenzfälle als Regressionstest (Rundungsgrenze)"

echo "== Schritt 7: Sicherheitsnetz für den Umbau (Referenz) =="
cp "$B/test/referenz.test.ts" test/
echo "-- ohne Referenzdatei schlägt der Test fehl (nichts wird von allein erzeugt)"
node --test test/referenz.test.ts > t.log 2>&1; echo "Exit-Code: $?"
grep -E "^(not )?ok |^# (tests|pass|fail) " t.log; rm t.log
echo "-- Referenz von Hand erzeugen und lesen"
node --test --test-update-snapshots test/referenz.test.ts > t.log 2>&1; echo "Exit-Code: $?"
grep -E "^(not )?ok |^# (tests|pass|fail) " t.log; rm t.log
cat test/referenz.txt
git add -A
echo "-- Vergleich mit der Referenzdatei im Begleitcode"
diff test/referenz.txt "$B/test/referenz.txt" && echo "identisch"
echo "-- Gegenprobe: dieselbe Referenz, vor der Korrektur erfasst (Fehlerfassung)"
tail -n +3 "$B/src/split.fehler.ts" > src/split.ts
node --test --test-update-snapshots test/referenz.test.ts > /dev/null 2>&1
cat test/referenz.txt
git checkout -q -- src/split.ts test/referenz.txt
echo "-- Gegenprobe: Mutant gegen die freigegebene Referenz"
sed -i 's/const tipCents = Math.round(/const tipCents = Math.ceil(/' src/split.ts
node --test test/referenz.test.ts > t.log 2>&1; echo "Exit-Code: $?"
grep -E "^(not )?ok |^# (tests|pass|fail) |^    [+-]  " t.log; rm t.log
git checkout -q -- src/split.ts
git add -A && git commit -qm "Referenz für den Umbau"
echo

VERGLEICH="$(mktemp -d)"
tail -n +3 "$B/src/split.korrigiert.ts" > "$VERGLEICH/korrigiert.mts"
tail -n +3 "$B/src/split.refaktoriert.ts" > "$VERGLEICH/refaktoriert.mts"
echo "== Schritt 8: Refactoring =="
tail -n +3 "$B/src/split.refaktoriert.ts" > src/split.ts
gates
git add -A && git commit -qm "Refactoring: Rechenschritte als Funktionen"

echo "== Ergebnis prüfen =="
zeige node scripts/aufteilen.ts 19.99 10 1
zeige git log --oneline
echo '$ git diff --stat HEAD~1 -- test/'; git diff --stat HEAD~1 -- test/; echo "(Ende der Ausgabe)"; echo
zeige git diff --stat HEAD~1
echo "-- Vergleich Korrektur und Refactoring über ein Raster von Eingaben"
node -e '
const fs = require("node:fs");
const lade = (datei) => import("file://" + datei);
(async () => {
  const k = await lade(process.argv[1]);
  const r = await lade(process.argv[2]);
  let n = 0, abw = 0;
  for (let cent = 0; cent <= 20000; cent += 7)
    for (const p of [0, 5, 7, 10, 11, 15, 18, 20, 100])
      for (const personen of [1, 2, 3, 4, 5, 6, 7])
        { n++; const e = { amount: cent / 100, tipPercent: p, people: personen };
          if (JSON.stringify(k.splitBill(e)) !== JSON.stringify(r.splitBill(e))) abw++; }
  console.log("Eingaben:", n, "Abweichungen:", abw);
})();
' "$VERGLEICH/korrigiert.mts" "$VERGLEICH/refaktoriert.mts"
