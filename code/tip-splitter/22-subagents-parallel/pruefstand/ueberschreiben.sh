#!/usr/bin/env bash
# Versuch ohne Agent für Kapitel 22: Zwei Prozesse arbeiten im selben Verzeichnis an derselben Plan-Datei.
# Jeder liest die Datei, ändert seine eigene Zeile und schreibt die ganze Datei zurück (Lesen, Ändern, Schreiben).
# Prozess A schreibt nach 1 s, Prozess B nach 2 s; beide haben vor dem ersten Schreiben gelesen.
# Zweiter Teil: dieselben Änderungen auf zwei Git-Zweigen zusammengeführt: benachbarte Zeilen, auseinanderliegende Zeilen,
# auseinanderliegende, aber inhaltlich unverträgliche Zeilen.
# Aufruf aus dem Buchordner: bash code/tip-splitter/22-subagents-parallel/pruefstand/ueberschreiben.sh
set -u
W="$(mktemp -d)"; cd "$W"
echo "== Umgebung =="; node --version; git --version
printf '%s\n' '# Plan' '- [ ] Schritt A: Grenzfälle als Tests' '- [ ] Schritt B: Schnittstelle dokumentieren' > plan.md
cat > schreibe.mjs <<'JS'
import { readFileSync, writeFileSync } from "node:fs";
const [, , schritt, wartenMs] = process.argv;
const inhalt = readFileSync("plan.md", "utf8");            // lesen
await new Promise((r) => setTimeout(r, Number(wartenMs)));   // arbeiten
const neu = inhalt.replace(`- [ ] Schritt ${schritt}`, `- [x] Schritt ${schritt}`);
writeFileSync("plan.md", neu);                               // ganze Datei zurückschreiben
console.log(`Prozess ${schritt} hat geschrieben`);
JS
echo; echo "== Teil 1: zwei Prozesse, dieselbe Datei, dasselbe Verzeichnis =="
node schreibe.mjs A 1000 & node schreibe.mjs B 2000 & wait
echo "--- plan.md danach ---"; cat plan.md

echo; echo "== Teil 2: dieselben zwei Änderungen auf zwei Git-Zweigen =="
git init -q -b main r; cd r; git config user.email p@example.invalid; git config user.name P
neu_basis() { printf '%s\n' "$@" > plan.md; git add -A; git commit -qm basis; }
merge_beide() {  # $1 $2: sed-Ausdrücke für Zweig x und y
  git switch -q -c x basis; sed -i "$1" plan.md; git commit -qam x
  git switch -q -c y basis; sed -i "$2" plan.md; git commit -qam y
  git switch -q -c z basis; git merge -q --no-edit x
  git merge --no-edit y >/dev/null 2>&1; echo "Exit-Code git merge y: $?"
  if git diff --name-only --diff-filter=U | grep -q .; then echo "Konflikt in: $(git diff --name-only --diff-filter=U)"; git merge --abort; else cat plan.md; fi
  git switch -q main; git branch -q -D x y z; git tag -d basis >/dev/null
}
echo "--- 2a: benachbarte Zeilen ---"
neu_basis '# Plan' '- [ ] Schritt A: Grenzfälle als Tests' '- [ ] Schritt B: Schnittstelle dokumentieren'; git tag basis
merge_beide 's/- \[ \] Schritt A/- [x] Schritt A/' 's/- \[ \] Schritt B/- [x] Schritt B/'
echo "--- 2b: auseinanderliegende Zeilen (drei unveränderte Zeilen dazwischen) ---"
neu_basis '# Plan' '- [ ] Schritt A: Grenzfälle als Tests' '' 'Notizen' '' '- [ ] Schritt B: Schnittstelle dokumentieren'; git tag basis
merge_beide 's/- \[ \] Schritt A/- [x] Schritt A/' 's/- \[ \] Schritt B/- [x] Schritt B/'
echo "--- 2c: auseinanderliegende Zeilen, inhaltlich unverträglich ---"
neu_basis 'Rundung: kaufmännisch' '' 'Notizen' '' 'Beispiel: 33,335 wird zu 33,34'; git tag basis
merge_beide 's/kaufmännisch/immer abrunden/' 's/33,34/33,34 (bestätigt)/'
cd ..
cd /; rm -rf "$W"
