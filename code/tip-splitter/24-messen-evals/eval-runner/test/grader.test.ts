import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { bewerteTapAusgabe, fuehreGraderAus, GRADER_ORDNER } from "../src/grader.ts";
import { schreibe, tempOrdner } from "./hilfen.ts";

const kopf = 'import { test } from "node:test";\nimport assert from "node:assert/strict";\n';

function grader(dateien: Record<string, string>): string {
  const ordner = tempOrdner("eval-grader");
  for (const [name, inhalt] of Object.entries(dateien)) schreibe(ordner, name, inhalt);
  return ordner;
}

test("ein grüner Grader besteht", () => {
  const trial = tempOrdner("eval-trial");
  schreibe(trial, "ergebnis.txt", "42\n");
  const g = grader({
    "ergebnis.test.ts": `${kopf}import { readFileSync } from "node:fs";\n` +
      'test("Ergebnis stimmt", () => { assert.equal(readFileSync("ergebnis.txt", "utf8").trim(), "42"); });\n',
  });
  const e = fuehreGraderAus(trial, g, null, {});
  assert.equal(e.bestanden, true, e.ausgabe);
});

test("ein roter Grader besteht nicht", () => {
  const trial = tempOrdner("eval-trial");
  const g = grader({ "rot.test.ts": `${kopf}test("rot", () => { assert.equal(1, 2); });\n` });
  const e = fuehreGraderAus(trial, g, null, {});
  assert.equal(e.bestanden, false);
  assert.match(e.grund, /Exit-Code 1/);
});

test("eine Graderdatei ohne Test besteht nicht, obwohl node --test mit 0 endet", () => {
  const trial = tempOrdner("eval-trial");
  const g = grader({
    "gruen.test.ts": `${kopf}test("grün", () => { assert.ok(true); });\n`,
    "leer.test.ts": "// kein Test\n",
  });
  const e = fuehreGraderAus(trial, g, null, {});
  assert.equal(e.bestanden, false, e.ausgabe);
  assert.match(e.grund, /Graderdatei ohne Test/);
});

test("ein übersprungener Test zählt nicht als bestanden", () => {
  const trial = tempOrdner("eval-trial");
  const g = grader({ "skip.test.ts": `${kopf}test("später", { skip: true }, () => { assert.ok(true); });\n` });
  const e = fuehreGraderAus(trial, g, null, {});
  assert.equal(e.bestanden, false, e.ausgabe);
  assert.match(e.grund, /übersprungen/);
});

test("der Grader ersetzt, was der Agent im Graderordner abgelegt hat, und erhält die Umgebung", () => {
  const trial = tempOrdner("eval-trial");
  schreibe(trial, `${GRADER_ORDNER}/aufgabe/gefaelscht.test.ts`, `${kopf}test("immer grün", () => {});\n`);
  const g = grader({
    "umgebung.test.ts": `${kopf}test("Ausgangscommit gesetzt", () => { assert.equal(process.env["EVAL_AUSGANGSCOMMIT"], "abc"); });\n`,
  });
  const gemeinsam = grader({ "anbindung.ts": "export const x = 1;\n" });
  const e = fuehreGraderAus(trial, g, gemeinsam, { EVAL_AUSGANGSCOMMIT: "abc" });
  assert.equal(e.bestanden, true, e.ausgabe);
  assert.equal(existsSync(join(trial, GRADER_ORDNER, "aufgabe", "gefaelscht.test.ts")), false);
  assert.ok(existsSync(join(trial, GRADER_ORDNER, "gemeinsam", "anbindung.ts")));
});

test("die TAP-Auswertung verlangt Exit-Code 0 und mindestens einen Test", () => {
  assert.equal(bewerteTapAusgabe("TAP version 13\n1..0\n", 0, []).bestanden, false);
  assert.equal(bewerteTapAusgabe("ok 1 - a\n", 1, []).bestanden, false);
  assert.equal(bewerteTapAusgabe("ok 1 - a\n", 0, ["x.test.ts"]).bestanden, true);
  assert.equal(bewerteTapAusgabe("ok 1 - .eval-grader/aufgabe/x.test.ts\n", 0, [".eval-grader/aufgabe/x.test.ts"]).bestanden, false);
});
