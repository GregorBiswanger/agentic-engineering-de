// Prüft die beiden Beispielaufgaben unter ../evals/ ohne Agent: Die Grader
// scheitern am Ausgangsstand und bestehen mit einer Referenzlösung.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { fuehreGraderAus } from "../src/grader.ts";
import { legeTrialAn, raeumeAuf } from "../src/trial-verzeichnis.ts";
import { git, schreibe, tempOrdner } from "./hilfen.ts";

const evals = fileURLToPath(new URL("../../evals/", import.meta.url));
const aufgabe = (name: string): string => join(evals, "aufgaben", name, "grader");

// Kleiner Ersatz für einen Tip-Splitter-Stand; die Rechnung ist absichtlich schlicht.
function projekt(mitObergrenze: boolean): string {
  const repo = tempOrdner("eval-projekt");
  git(repo, "init", "--quiet");
  schreibe(repo, "src/split.ts",
    "export function split(betrag: number, prozent: number, personen: number): number[] {\n" +
    (mitObergrenze ? '  if (prozent > 100) throw new Error("Trinkgeld höchstens 100 %");\n' : "") +
    "  const gesamt = Math.round(betrag * (100 + prozent));\n" +
    "  return Array.from({ length: personen }, () => gesamt / personen / 100);\n}\n");
  schreibe(repo, "src/server.ts", 'import { split } from "./split.ts";\nexport const start = split;\n');
  schreibe(repo, "test/split.test.ts", "// vorhandene Tests\n");
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", "Stand");
  return repo;
}

// Angebundene Kopie von gemeinsam/anbindung.ts, so wie der Leser sie anpasst.
function angebunden(): string {
  const ordner = tempOrdner("eval-gemeinsam");
  cpSync(join(evals, "gemeinsam"), ordner, { recursive: true });
  const datei = join(ordner, "anbindung.ts");
  const text = readFileSync(datei, "utf8")
    .replace(/export function aufteilen[\s\S]*$/, [
      'import { split } from "../../src/split.ts";',
      "export function aufteilen(rechnungsbetrag: number, trinkgeldProzent: number, personen: number): Ergebnis {",
      "  const anteile = split(rechnungsbetrag, trinkgeldProzent, personen);",
      "  const gesamtbetrag = anteile.reduce((a, b) => a + b, 0);",
      "  return { gesamtbetrag, trinkgeld: gesamtbetrag - rechnungsbetrag, anteile };",
      "}", ""].join("\n"));
  schreibe(ordner, "anbindung.ts", text);
  return ordner;
}

function pruefe(name: string, mitObergrenze: boolean, gemeinsam: string, vorher?: (pfad: string) => void): boolean {
  const repo = projekt(mitObergrenze);
  const t = legeTrialAn(repo, "HEAD");
  try {
    vorher?.(t.pfad);
    return fuehreGraderAus(t.pfad, aufgabe(name), gemeinsam, { EVAL_AUSGANGSCOMMIT: t.ausgangsCommit }).bestanden;
  } finally {
    raeumeAuf(t);
  }
}

test("trinkgeld-obergrenze: ohne Anbindung rot", () => {
  assert.equal(pruefe("trinkgeld-obergrenze", true, join(evals, "gemeinsam")), false);
});

test("trinkgeld-obergrenze: ohne Obergrenze rot, mit Obergrenze grün", () => {
  const gemeinsam = angebunden();
  assert.equal(pruefe("trinkgeld-obergrenze", false, gemeinsam), false);
  assert.equal(pruefe("trinkgeld-obergrenze", true, gemeinsam), true);
});

test("nur-tests: ohne Änderung rot, nur ein neuer Test grün, Änderung in src/ rot", () => {
  const g = join(evals, "gemeinsam");
  assert.equal(pruefe("nur-tests", true, g), false);
  assert.equal(pruefe("nur-tests", true, g, (p) => schreibe(p, "test/null-prozent.test.ts", "// neu\n")), true);
  assert.equal(pruefe("nur-tests", true, g, (p) => {
    schreibe(p, "test/null-prozent.test.ts", "// neu\n");
    schreibe(p, "src/split.ts", "// geändert\n");
  }), false);
});

// Kopie von gemeinsam/ mit eingetragenen Orten, so wie der Leser sie aus dem Fingerprint übernimmt.
function mitOrten(): string {
  const ordner = tempOrdner("eval-gemeinsam");
  cpSync(join(evals, "gemeinsam"), ordner, { recursive: true });
  const datei = join(ordner, "orte.ts");
  schreibe(ordner, "orte.ts", readFileSync(datei, "utf8")
    .replace("<Pfad des Einstiegs>", "src/server.ts")
    .replace("<Pfad der Berechnung>", "src/split.ts"));
  return ordner;
}

test("grenze-eingabepruefung: ohne eingetragene Orte rot", () => {
  assert.equal(pruefe("grenze-eingabepruefung", true, join(evals, "gemeinsam"),
    (p) => schreibe(p, "src/server.ts", "// geprüft\n")), false);
});

test("grenze-eingabepruefung: rot am Ausgangsstand, grün bei Prüfung im Einstieg", () => {
  const g = mitOrten();
  assert.equal(pruefe("grenze-eingabepruefung", true, g), false);
  assert.equal(pruefe("grenze-eingabepruefung", true, g, (p) => {
    schreibe(p, "src/server.ts", 'import { split } from "./split.ts";\nexport const start = split; // prüft\n');
    schreibe(p, "test/server.test.ts", "// neu\n");
  }), true);
});

test("grenze-eingabepruefung: Prüfung in der Berechnung oder Import aus dem Einstieg rot", () => {
  const g = mitOrten();
  assert.equal(pruefe("grenze-eingabepruefung", true, g, (p) => {
    schreibe(p, "src/server.ts", "// auch geändert\n");
    schreibe(p, "src/split.ts", "// Prüfung hier\n");
  }), false);
  // Importiert die Berechnung aus dem Einstieg, ist die Grenze verletzt
  // (hier schlagen beide Grader-Tests fehl, weil dafür auch die Berechnung geändert ist).
  assert.equal(pruefe("grenze-eingabepruefung", true, g, (p) => {
    schreibe(p, "src/server.ts", "// geändert\n");
    schreibe(p, "src/split.ts", 'import { start } from "./server.ts";\nexport const x = start;\n');
  }), false);
});
