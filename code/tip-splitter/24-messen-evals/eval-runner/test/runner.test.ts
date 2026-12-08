import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Agent } from "../src/agent.ts";
import { fasseZusammen } from "../src/auswertung.ts";
import { fuehreEvalAus, ladeAufgaben, passtZuMuster, pruefeGrader } from "../src/runner.ts";
import type { EvalKonfiguration } from "../src/runner.ts";
import { git, quellRepo, schreibe, tempOrdner } from "./hilfen.ts";

const kopf = 'import { test } from "node:test";\nimport assert from "node:assert/strict";\n';

function aufgabenOrdner(): string {
  const ordner = tempOrdner("eval-aufgaben");
  schreibe(ordner, "ergebnis-schreiben/prompt.md", "Schreibe 42 in ergebnis.txt.\n");
  schreibe(ordner, "ergebnis-schreiben/erwartete-pfade.txt", "# nur diese Datei\nergebnis.txt\n");
  schreibe(ordner, "ergebnis-schreiben/grader/ergebnis.test.ts", `${kopf}import { readFileSync } from "node:fs";\n` +
    'test("ergebnis.txt enthält 42", () => { assert.equal(readFileSync("ergebnis.txt", "utf8").trim(), "42"); });\n');
  return ordner;
}

// Ersatz für den echten Agenten: prüft, dass er in einem sauberen Stand beginnt,
// schreibt ein Transkript, committet und löst die Aufgabe nur mit Karte.
function ersatzAgent(befunde: string[]): Agent {
  return ({ arbeitsverzeichnis, transkriptDatei }) => {
    if (git(arbeitsverzeichnis, "rev-list", "--all", "--count") !== "1") befunde.push("Historie im Trial");
    if (existsSync(join(arbeitsverzeichnis, "spur.txt"))) befunde.push("Spur eines früheren Trials");
    schreibe(arbeitsverzeichnis, "spur.txt", "war hier\n");
    git(arbeitsverzeichnis, "add", "--all");
    git(arbeitsverzeichnis, "commit", "--quiet", "-m", "Agent");
    const mitKarte = existsSync(join(arbeitsverzeichnis, "KARTE.md"));
    if (mitKarte) writeFileSync(join(arbeitsverzeichnis, "ergebnis.txt"), "42\n");
    const tools = mitKarte ? 2 : 5;
    const zeilen = Array.from({ length: tools }, (_, i) =>
      JSON.stringify({ type: "assistant", message: { content: [{ type: "tool_use", id: `t${i}`, name: "Read" }] }, parent_tool_use_id: null }));
    zeilen.push(JSON.stringify({ type: "result", subtype: "success", total_cost_usd: 0.01, num_turns: tools }));
    writeFileSync(transkriptDatei, `${zeilen.join("\n")}\n`);
    return { exitCode: 0, transkriptFormat: "claude-code-stream-json" };
  };
}

function konfiguration(): EvalKonfiguration {
  return {
    repo: quellRepo(),
    varianten: [{ name: "A", ref: "ohne-karte" }, { name: "B", ref: "mit-karte" }],
    aufgabenVerzeichnis: aufgabenOrdner(),
    ergebnisVerzeichnis: tempOrdner("eval-ergebnisse"),
    trials: 3,
    pruefungen: { "Datei vorhanden": [process.execPath, "-e", "require('node:fs').accessSync('src/rechnen.ts')"] },
  };
}

test("jeder Trial beginnt sauber, und jede Variante wird bewertet", () => {
  const befunde: string[] = [];
  const k = konfiguration();
  const vorher = new Set(readdirSync(tmpdir()).filter((n) => n.startsWith("eval-trial-")));
  const protokolle = fuehreEvalAus(k, ersatzAgent(befunde), "lauf-test");

  assert.deepEqual(befunde, []);
  assert.equal(protokolle.length, 2 * 1 * 3);
  const z = fasseZusammen(protokolle, "A", "B");
  assert.deepEqual(z.varianten.map((v) => v.passAt1), [0, 1]);
  assert.equal(z.paar?.differenzToolAufrufe, -3);
  assert.ok(protokolle.every((p) => p.pruefungen["Datei vorhanden"] === true));
  // Trial-Verzeichnisse sind weg, Transkripte und Protokoll bleiben.
  // (Andere Testdateien laufen parallel im selben Ordner: geprüft wird nur, dass nichts Neues bleibt.)
  const uebrig = readdirSync(tmpdir()).filter((n) => n.startsWith("eval-trial-") && !vorher.has(n));
  assert.deepEqual(uebrig, []);
  assert.ok(protokolle.every((p) => existsSync(p.transkript)));
  const zeilen = readFileSync(join(k.ergebnisVerzeichnis, "lauf-test-protokoll.jsonl"), "utf8").trim().split("\n");
  assert.equal(zeilen.length, 6);
  assert.ok(existsSync(join(k.ergebnisVerzeichnis, "lauf-test-umgebung.json")));
});

test("Scope: Änderungen außerhalb der erwarteten Pfade werden festgehalten", () => {
  const protokolle = fuehreEvalAus(konfiguration(), ersatzAgent([]), "lauf-scope");
  const b = protokolle.find((p) => p.variante === "B");
  assert.deepEqual(b?.geaenderteDateien, ["ergebnis.txt", "spur.txt"]);
  assert.deepEqual(b?.ausserhalbScope, ["spur.txt"]);
});

test("die Reihenfolge der Varianten wechselt von Trial zu Trial", () => {
  const protokolle = fuehreEvalAus(konfiguration(), ersatzAgent([]), "lauf-reihe");
  assert.deepEqual(protokolle.map((p) => `${p.trial}${p.variante}`), ["1A", "1B", "2B", "2A", "3A", "3B"]);
});

test("eine gescheiterte Vorbereitung ist ein Infrastrukturfehler", () => {
  const k = { ...konfiguration(), trials: 1, vorbereiten: [process.execPath, "-e", "process.exit(3)"] };
  const protokolle = fuehreEvalAus(k, ersatzAgent([]), "lauf-infra");
  assert.ok(protokolle.every((p) => p.infrastrukturFehler !== null && p.agentExitCode === null));
});

test("Aufgaben laden und Pfadmuster prüfen", () => {
  const [a] = ladeAufgaben(aufgabenOrdner());
  assert.equal(a?.name, "ergebnis-schreiben");
  assert.deepEqual(a?.erwartetePfade, ["ergebnis.txt"]);
  assert.equal(passtZuMuster("src/split.ts", "src/*.ts"), true);
  assert.equal(passtZuMuster("src/a/b.ts", "src/*.ts"), false);
  assert.equal(passtZuMuster("test/a/b.test.ts", "test/**"), true);
  assert.equal(passtZuMuster("package.json", "test/**"), false);
});

test("Graderprüfung ohne Agent: rot am Ausgangsstand, grün an der Referenzlösung", () => {
  const k = konfiguration();
  git(k.repo, "switch", "--quiet", "-c", "referenz/ergebnis-schreiben", "mit-karte");
  writeFileSync(join(k.repo, "ergebnis.txt"), "42\n");
  git(k.repo, "add", "--all");
  git(k.repo, "commit", "--quiet", "-m", "Referenzlösung");
  assert.deepEqual(pruefeGrader(k, "mit-karte").map((e) => e.bestanden), [false]);
  assert.deepEqual(pruefeGrader(k, "mit-karte", "referenz/").map((e) => e.bestanden), [true]);
});

test("bei unbekanntem Transkriptformat bleiben die Tool-Aufrufe nicht gezählt", () => {
  const echt = ersatzAgent([]);
  const fremdesFormat: Agent = (aufruf) => ({ ...echt(aufruf), transkriptFormat: "unbekannt" });
  const protokolle = fuehreEvalAus({ ...konfiguration(), trials: 1 }, fremdesFormat, "lauf-fremd");
  assert.ok(protokolle.every((p) => p.kennzahlen === null));
  const z = fasseZusammen(protokolle, "A", "B");
  assert.deepEqual(z.varianten.map((v) => v.toolAufrufeMedian), [null, null]);
  assert.equal(z.paar?.differenzToolAufrufe, null);
  // Der Erfolg wird trotzdem bewertet.
  assert.deepEqual(z.varianten.map((v) => v.passAt1), [0, 1]);
});

test("ein Agent, der nicht startet, ist ein Infrastrukturfehler", () => {
  const nichtGestartet: Agent = () => ({ exitCode: null, transkriptFormat: "claude-code-stream-json" });
  const protokolle = fuehreEvalAus({ ...konfiguration(), trials: 1 }, nichtGestartet, "lauf-ohne-agent");
  assert.ok(protokolle.every((p) => p.infrastrukturFehler === "Agent nicht gestartet oder abgebrochen"));
  assert.ok(protokolle.every((p) => !p.bestanden));
  assert.deepEqual(fasseZusammen(protokolle, "A", "B").varianten.map((v) => v.infrastrukturFehler), [1, 1]);
});

test("Graderprüfung nur für eine Aufgabe; unbekannte Aufgabe wird abgelehnt", () => {
  const k = konfiguration();
  assert.deepEqual(pruefeGrader(k, "mit-karte", undefined, "ergebnis-schreiben").map((e) => e.aufgabe), ["ergebnis-schreiben"]);
  assert.throws(() => pruefeGrader(k, "mit-karte", undefined, "gibt-es-nicht"), /Unbekannte Aufgabe/);
});
