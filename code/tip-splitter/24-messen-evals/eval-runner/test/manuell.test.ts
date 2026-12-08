import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fasseZusammen } from "../src/auswertung.ts";
import type { TrialProtokoll } from "../src/auswertung.ts";
import { ereignisDatei, erfasseManuellenTrial, legeManuellenTrialAn, MANUELL_PROTOKOLL } from "../src/manuell.ts";
import type { EvalKonfiguration } from "../src/runner.ts";
import { git, quellRepo, schreibe, tempOrdner } from "./hilfen.ts";

const kopf = 'import { test } from "node:test";\nimport assert from "node:assert/strict";\n';

function konfiguration(): EvalKonfiguration {
  const aufgaben = tempOrdner("eval-aufgaben");
  schreibe(aufgaben, "ergebnis-schreiben/prompt.md", "Schreibe 42 in ergebnis.txt.\n");
  schreibe(aufgaben, "ergebnis-schreiben/erwartete-pfade.txt", "ergebnis.txt\n");
  schreibe(aufgaben, "ergebnis-schreiben/grader/ergebnis.test.ts", `${kopf}import { readFileSync } from "node:fs";\n` +
    'test("ergebnis.txt enthält 42", () => { assert.equal(readFileSync("ergebnis.txt", "utf8").trim(), "42"); });\n');
  return {
    repo: quellRepo(),
    varianten: [{ name: "A", ref: "ohne-karte" }, { name: "B", ref: "mit-karte" }],
    aufgabenVerzeichnis: aufgaben,
    ergebnisVerzeichnis: tempOrdner("eval-ergebnisse"),
    trials: 3,
    pruefungen: { "Datei vorhanden": [process.execPath, "-e", "require('node:fs').accessSync('src/rechnen.ts')"] },
  };
}

test("ein Trial von Hand beginnt sauber, ohne Historie und mit eigener Nummer", () => {
  const k = konfiguration();
  const eins = legeManuellenTrialAn(k, "B", "ergebnis-schreiben");
  const zwei = legeManuellenTrialAn(k, "B", "ergebnis-schreiben");
  assert.deepEqual([eins.trial, zwei.trial], [1, 2]);
  assert.notEqual(eins.pfad, zwei.pfad);
  assert.equal(git(eins.pfad, "rev-list", "--all", "--count"), "1");
  assert.ok(existsSync(join(eins.pfad, "KARTE.md")));
  assert.ok(!existsSync(join(legeManuellenTrialAn(k, "A", "ergebnis-schreiben").pfad, "KARTE.md")));
});

test("unbekannte Variante oder Aufgabe werden benannt", () => {
  const k = konfiguration();
  assert.throws(() => legeManuellenTrialAn(k, "C", "ergebnis-schreiben"), /Unbekannte Variante „C“ \(bekannt: A, B\)/);
  assert.throws(() => legeManuellenTrialAn(k, "A", "gibt-es-nicht"), /Unbekannte Aufgabe „gibt-es-nicht“/);
});

test("Erfassen bewertet den Endzustand mit dem Grader und liest die Ereignisdatei", () => {
  const k = konfiguration();
  const marke = legeManuellenTrialAn(k, "B", "ergebnis-schreiben");
  writeFileSync(join(marke.pfad, "ergebnis.txt"), "42\n");
  writeFileSync(join(marke.pfad, "nebenbei.txt"), "x\n");
  git(marke.pfad, "add", "--all");
  git(marke.pfad, "commit", "--quiet", "-m", "von Hand");
  const zeilen = [1, 2].map((i) => JSON.stringify({ type: "assistant", message: { content: [{ type: "tool_use", id: `t${String(i)}`, name: "Read" }] }, parent_tool_use_id: null }));
  zeilen.push(JSON.stringify({ type: "result", subtype: "success", total_cost_usd: 0.02, duration_ms: 4000, num_turns: 3 }));
  writeFileSync(ereignisDatei(k, "B", "ergebnis-schreiben", 1), `${zeilen.join("\n")}\n`);

  const p = erfasseManuellenTrial(k, "B", "ergebnis-schreiben", 1);
  assert.equal(p.bestanden, true);
  assert.deepEqual(p.geaenderteDateien, ["ergebnis.txt", "nebenbei.txt"]);
  assert.deepEqual(p.ausserhalbScope, ["nebenbei.txt"]);
  assert.equal(p.pruefungen["Datei vorhanden"], true);
  assert.equal(p.kennzahlen?.toolAufrufe, 2);
  assert.equal(p.dauerMs, 4000);
  const gespeichert = readFileSync(join(k.ergebnisVerzeichnis, MANUELL_PROTOKOLL), "utf8").trim().split("\n");
  assert.equal(gespeichert.length, 1);
  // Dasselbe Protokollformat wie beim Runner: die Auswertung liest es.
  const z = fasseZusammen(gespeichert.map((z) => JSON.parse(z) as TrialProtokoll), "A", "B");
  assert.equal(z.varianten[1]?.passAt1, 1);
});

test("ohne Ereignisdatei bleiben Tool-Aufrufe und Dauer nicht gezählt (null, nie 0)", () => {
  const k = konfiguration();
  legeManuellenTrialAn(k, "A", "ergebnis-schreiben");
  const p = erfasseManuellenTrial(k, "A", "ergebnis-schreiben", 1);
  assert.equal(p.bestanden, false);
  assert.equal(p.kennzahlen, null);
  assert.equal(p.dauerMs, null);
});

test("derselbe Trial lässt sich nicht zweimal erfassen", () => {
  const k = konfiguration();
  legeManuellenTrialAn(k, "A", "ergebnis-schreiben");
  erfasseManuellenTrial(k, "A", "ergebnis-schreiben", 1);
  assert.throws(() => erfasseManuellenTrial(k, "A", "ergebnis-schreiben", 1), /schon erfasst/);
  assert.throws(() => erfasseManuellenTrial(k, "A", "ergebnis-schreiben", 2), /Kein Trial 2/);
});
