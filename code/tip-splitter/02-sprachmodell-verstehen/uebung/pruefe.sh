#!/usr/bin/env bash
# Prüflauf ohne Agent zur Übung „Service-Ticket unverändert übergeben“ (Kapitel 2).
# Aufruf aus dem Buchverzeichnis: bash code/tip-splitter/02-sprachmodell-verstehen/uebung/pruefe.sh
# Je Fassung: Startzustand kopieren, Fassung einsetzen, Typprüfung und Lint (müssen bestehen),
# Tests der Übung (müssen am Fehler aus dem Ticket scheitern), danach die Korrektur einsetzen
# und dieselben Tests erneut ausführen (müssen bestehen).
set -u
HIER="$(cd "$(dirname "$0")" && pwd)"
START="$HIER/../../start"
ARBEIT="$(mktemp -d)"
FEHLER=0

pruefe_fassung() {
  local name="$1" quelle="$2" ziel="$3" test="$4" alt="$5" neu="$6"
  local projekt="$ARBEIT/$name"
  echo "=== Fassung: $name ==="
  cp -r "$START" "$projekt"
  (cd "$projekt" && npm ci --silent >/dev/null 2>&1) || { echo "npm ci fehlgeschlagen"; FEHLER=1; return; }
  tail -n +3 "$HIER/$quelle" > "$projekt/src/$ziel"
  echo "--- Kopfzeilen entfernt? (erste Zeile der Datei im Projekt)"
  head -n 1 "$projekt/src/$ziel"
  (cd "$projekt" && npm run --silent typecheck && echo "typecheck: bestanden") || { echo "typecheck: FEHLER"; FEHLER=1; }
  (cd "$projekt" && npm run --silent lint && echo "lint: bestanden") || { echo "lint: FEHLER"; FEHLER=1; }
  cp "$HIER/test/$test" "$projekt/test/"
  (cd "$projekt" && npm run --silent typecheck && echo "typecheck mit Tests: bestanden") || { echo "typecheck mit Tests: FEHLER"; FEHLER=1; }
  echo "--- Tests mit dem Fehler aus dem Ticket (erwartet: Fall 36,67 / 36,67 / 36,66 scheitert, die übrigen bestehen)"
  (cd "$projekt" && node --test --test-reporter=spec 2>&1 | grep -E '^(✔|✖|ℹ (tests|pass|fail))' ) || true
  sed -i "s/$alt/$neu/" "$projekt/src/$ziel"
  echo "--- Korrektur eingesetzt:"
  grep -n "$neu" "$projekt/src/$ziel" || { echo "Korrektur nicht gefunden"; FEHLER=1; }
  echo "--- Tests nach der Korrektur (erwartet: alle bestanden)"
  if (cd "$projekt" && node --test --test-reporter=spec 2>&1 | grep -E '^(✔|✖|ℹ (tests|pass|fail))'; exit "${PIPESTATUS[0]}"); then
    echo "Tests nach der Korrektur: bestanden"
  else
    echo "Tests nach der Korrektur: FEHLER"; FEHLER=1
  fi
  (cd "$projekt" && npm run --silent lint && echo "lint nach der Korrektur: bestanden") || { echo "lint nach der Korrektur: FEHLER"; FEHLER=1; }
}

echo "Datum: $(date -u +%Y-%m-%dT%H:%MZ) · Node.js $(node --version) · npm $(npm --version)"
pruefe_fassung fachlich fachlich/src/split-bill.ts split-bill.ts split-bill.test.ts \
  "person === 0 ? shareCent + remainderCents : shareCent," "person < remainderCents ? shareCent + 1 : shareCent,"
pruefe_fassung kryptisch kryptisch/src/calc.ts calc.ts calc.test.ts \
  "i === 0 ? x + r : x" "i < r ? x + 1 : x"
rm -rf "$ARBEIT"
if [ "$FEHLER" -eq 0 ]; then echo "ERGEBNIS: wie erwartet"; else echo "ERGEBNIS: Abweichung"; exit 1; fi
