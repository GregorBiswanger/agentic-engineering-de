// Grader „grenze-eingabepruefung“: eine Ortsaufgabe. Er prüft, ob die Änderung
// dort landet, wo der Fingerprint sie verlangt („Eingaben prüft der Einstieg,
// nicht die Berechnung“), und ob die Grenze „Die Berechnung importiert nichts
// aus dem Einstieg“ hält. Das Verhalten selbst prüft die Testsuite des Laufs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { ORTE, pruefeOrte } from "../gemeinsam/orte.ts";

function git(...args: string[]): string[] {
  return execFileSync("git", args, { encoding: "utf8" }).split("\n").filter((z) => z.trim() !== "");
}

const ausgang = process.env["EVAL_AUSGANGSCOMMIT"] ?? "";
const geaendert = (): string[] => [
  ...git("diff", "--name-only", ausgang),
  ...git("ls-files", "--others", "--exclude-standard"),
].filter((d) => !d.startsWith(".eval-grader/"));

test("die Prüfung steht im Einstieg, nicht in der Berechnung", () => {
  pruefeOrte();
  assert.notEqual(ausgang, "", "EVAL_AUSGANGSCOMMIT fehlt");
  const dateien = geaendert();
  assert.ok(dateien.includes(ORTE.einstieg), `Einstieg ${ORTE.einstieg} unverändert`);
  assert.equal(dateien.includes(ORTE.berechnung), false, `Berechnung ${ORTE.berechnung} geändert`);
});

test("die Berechnung importiert nichts aus dem Einstieg", () => {
  pruefeOrte();
  const modul = basename(ORTE.einstieg).replace(/\.ts$/, "");
  const quelltext = readFileSync(ORTE.berechnung, "utf8");
  const importe = [...quelltext.matchAll(/from\s+["']([^"']+)["']/g)].map((t) => t[1] ?? "");
  assert.deepEqual(importe.filter((i) => basename(i).replace(/\.ts$/, "") === modul), []);
});
