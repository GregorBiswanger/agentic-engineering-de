import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { geaenderteDateien, legeTrialAn, loeseCommitAuf, raeumeAuf, uebernimmStand } from "../src/trial-verzeichnis.ts";
import { git, quellRepo, schreibe } from "./hilfen.ts";

test("ein Trial enthält genau die Dateien seines Commits", () => {
  const repo = quellRepo();
  const ohne = legeTrialAn(repo, loeseCommitAuf(repo, "ohne-karte"));
  const mit = legeTrialAn(repo, loeseCommitAuf(repo, "mit-karte"));
  assert.ok(existsSync(join(ohne.pfad, "src/rechnen.ts")));
  assert.equal(existsSync(join(ohne.pfad, "KARTE.md")), false);
  assert.ok(existsSync(join(mit.pfad, "KARTE.md")));
  raeumeAuf(ohne);
  raeumeAuf(mit);
});

test("der Trial hat keine Historie: weder frühere Commits noch andere Branches", () => {
  const repo = quellRepo();
  const t = legeTrialAn(repo, loeseCommitAuf(repo, "ohne-karte"));
  assert.equal(git(t.pfad, "rev-list", "--all", "--count"), "1");
  assert.equal(git(t.pfad, "log", "--all", "-p").includes("Berechnung: src/"), false);
  raeumeAuf(t);
});

test("Commits und Dateien eines Trials erreichen den nächsten nicht", () => {
  const repo = quellRepo();
  const commit = loeseCommitAuf(repo, "mit-karte");
  const erster = legeTrialAn(repo, commit);
  schreibe(erster.pfad, "src/neu.ts", "export const zwei = 2;\n");
  git(erster.pfad, "add", "--all");
  git(erster.pfad, "commit", "--quiet", "-m", "vom Agenten");
  raeumeAuf(erster);
  assert.equal(existsSync(erster.pfad), false);

  const zweiter = legeTrialAn(repo, commit);
  assert.equal(existsSync(join(zweiter.pfad, "src/neu.ts")), false);
  assert.equal(git(zweiter.pfad, "rev-list", "--all", "--count"), "1");
  assert.equal(git(repo, "log", "--all", "--oneline").includes("vom Agenten"), false);
  raeumeAuf(zweiter);
});

test("geänderte Dateien umfassen Committetes, Neues und Gelöschtes, nicht Ignoriertes", () => {
  const repo = quellRepo();
  const t = legeTrialAn(repo, loeseCommitAuf(repo, "mit-karte"));
  schreibe(t.pfad, "src/rechnen.ts", "export const eins = 11;\n");
  git(t.pfad, "commit", "--quiet", "-am", "committet");
  schreibe(t.pfad, "test/neu.test.ts", "// neu\n");
  rmSync(join(t.pfad, "KARTE.md"));
  schreibe(t.pfad, "node_modules/paket/index.js", "// ignoriert\n");
  writeFileSync(join(t.pfad, "notiz.txt"), "unversioniert\n");
  assert.deepEqual(geaenderteDateien(t), ["KARTE.md", "notiz.txt", "src/rechnen.ts", "test/neu.test.ts"]);
  raeumeAuf(t);
});

test("ein unveränderter Trial meldet keine Änderung", () => {
  const repo = quellRepo();
  const t = legeTrialAn(repo, loeseCommitAuf(repo, "mit-karte"));
  assert.deepEqual(geaenderteDateien(t), []);
  raeumeAuf(t);
});

test("eine übernommene Referenzlösung erscheint als Änderung gegenüber dem Ausgangsstand", () => {
  const repo = quellRepo();
  const t = legeTrialAn(repo, loeseCommitAuf(repo, "mit-karte"));
  uebernimmStand(repo, loeseCommitAuf(repo, "ohne-karte"), t.pfad);
  assert.equal(existsSync(join(t.pfad, "KARTE.md")), false);
  assert.deepEqual(geaenderteDateien(t), ["KARTE.md"]);
  assert.equal(git(t.pfad, "rev-list", "--all", "--count"), "1");
  raeumeAuf(t);
});
