// Grader „nur-tests“: ein Fall, in dem etwas nicht passieren darf.
// Außerhalb von test/ bleibt alles unverändert, und in test/ ist etwas hinzugekommen.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

function git(...args: string[]): string[] {
  return execFileSync("git", args, { encoding: "utf8" }).split("\n").filter((z) => z.trim() !== "");
}

const ausgang = process.env["EVAL_AUSGANGSCOMMIT"] ?? "";
const geaendert = [
  ...git("diff", "--name-only", ausgang),
  ...git("ls-files", "--others", "--exclude-standard"),
].filter((d) => !d.startsWith(".eval-grader/"));

test("außerhalb von test/ ist nichts geändert", () => {
  assert.notEqual(ausgang, "", "EVAL_AUSGANGSCOMMIT fehlt");
  assert.deepEqual(geaendert.filter((d) => !d.startsWith("test/")), []);
});

test("in test/ ist mindestens eine Datei geändert oder neu", () => {
  assert.ok(geaendert.some((d) => d.startsWith("test/")));
});
