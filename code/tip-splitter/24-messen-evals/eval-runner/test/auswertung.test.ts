import { test } from "node:test";
import assert from "node:assert/strict";
import { alsMarkdown, fasseZusammen, tFaktor95 } from "../src/auswertung.ts";
import type { TrialProtokoll } from "../src/auswertung.ts";

function trial(variante: string, aufgabe: string, nr: number, bestanden: boolean, tools: number, extra: Partial<TrialProtokoll> = {}): TrialProtokoll {
  return {
    lauf: "lauf-test", variante, commit: "c", aufgabe, trial: nr, beginn: "", dauerMs: 1,
    infrastrukturFehler: null, agentExitCode: 0, bestanden, graderGrund: "", pruefungen: {},
    geaenderteDateien: [], ausserhalbScope: [], transkript: "",
    kennzahlen: {
      formatErkannt: true, toolAufrufe: tools, toolAufrufeInSubagents: 0, jeTool: {}, ungueltigeZeilen: 0,
      ergebnis: { subtype: "success", kostenUsd: 0.1, dauerMs: 1, runden: 1, tokensEingabe: 100, tokensAusgabe: tools, verweigerteAktionen: 0 },
    },
    ...extra,
  };
}

// Zwei Aufgaben, drei Trials je Variante.
// A: t1 bestanden 3/3, t2 1/3. B: t1 3/3, t2 3/3.
const protokolle: TrialProtokoll[] = [
  trial("A", "t1", 1, true, 10), trial("A", "t1", 2, true, 12), trial("A", "t1", 3, true, 14),
  trial("A", "t2", 1, true, 20), trial("A", "t2", 2, false, 22), trial("A", "t2", 3, false, 24),
  trial("B", "t1", 1, true, 6), trial("B", "t1", 2, true, 8), trial("B", "t1", 3, true, 10),
  trial("B", "t2", 1, true, 9), trial("B", "t2", 2, true, 11), trial("B", "t2", 3, true, 13,
    { ausserhalbScope: ["package.json"] }),
  trial("B", "t2", 4, false, 0, { infrastrukturFehler: "Vorbereitung gescheitert" }),
];

test("pass@1, pass@k und pass^k je Aufgabe", () => {
  const [a] = fasseZusammen(protokolle, "A", "B").varianten;
  assert.ok(a);
  const t2 = a.aufgaben.find((x) => x.aufgabe === "t2");
  assert.deepEqual(t2 && { trials: t2.trials, bestanden: t2.bestanden, passAtK: t2.passAtK, passHochK: t2.passHochK },
    { trials: 3, bestanden: 1, passAtK: true, passHochK: false });
  assert.ok(Math.abs((t2?.passAt1 ?? 0) - 1 / 3) < 1e-9);
  assert.ok(Math.abs(a.passAt1 - (1 + 1 / 3) / 2) < 1e-9);
  assert.equal(a.anteilPassHochK, 0.5);
});

test("Infrastrukturfehler zählen nicht als Fehlschlag des Agenten", () => {
  const [, b] = fasseZusammen(protokolle, "A", "B").varianten;
  assert.equal(b?.infrastrukturFehler, 1);
  assert.equal(b?.aufgaben.find((x) => x.aufgabe === "t2")?.trials, 3);
  assert.equal(b?.passAt1, 1);
  assert.equal(b?.scopeVerletzungen, 1);
});

test("gepaarter Vergleich: Mittel und Standardfehler der Differenzen je Aufgabe", () => {
  const paar = fasseZusammen(protokolle, "A", "B").paar;
  assert.ok(paar);
  // Differenzen pass@1 (B − A): t1 0, t2 2/3 → Mittel 1/3, Standardfehler 1/3.
  assert.ok(Math.abs(paar.differenzPassAt1 - 1 / 3) < 1e-9);
  assert.ok(Math.abs((paar.standardfehlerPassAt1 ?? 0) - 1 / 3) < 1e-9);
  // Tool-Aufrufe im Mittel: A t1 12, t2 22; B t1 8, t2 11 → Differenzen −4, −11.
  assert.ok(Math.abs((paar.differenzToolAufrufe ?? 0) - -7.5) < 1e-9);
  assert.ok(Math.abs((paar.standardfehlerToolAufrufe ?? 0) - 3.5) < 1e-9);
});

test("Mediane und Mittel der Kennzahlen", () => {
  const [a] = fasseZusammen(protokolle, "A", "B").varianten;
  assert.equal(a?.toolAufrufeMedian, 17);
  assert.equal(a?.tokensMedian, 117);
  assert.ok(Math.abs((a?.kostenUsdMittel ?? 0) - 0.1) < 1e-9);
});

test("eine Aufgabe ohne Erfolg in beiden Varianten wird gemeldet", () => {
  const nie = [trial("A", "kaputt", 1, false, 1), trial("B", "kaputt", 1, false, 1), trial("B", "ok", 1, true, 1)];
  const z = fasseZusammen(nie, "A", "B");
  assert.deepEqual(z.aufgabenOhneErfolg, ["kaputt"]);
  assert.match(alsMarkdown(z), /Aufgabe und Grader prüfen: kaputt/);
});

test("mit einer einzigen Aufgabe gibt es keinen Standardfehler", () => {
  const eine = [trial("A", "t1", 1, true, 1), trial("B", "t1", 1, true, 1)];
  assert.equal(fasseZusammen(eine, "A", "B").paar?.standardfehlerPassAt1, null);
});

test("nicht gezählte Tool-Aufrufe sind kein Wert 0: kein Median, keine Differenz", () => {
  const ohneZaehlung = (v: string, a: string, nr: number): TrialProtokoll =>
    trial(v, a, nr, true, 0, { kennzahlen: null });
  const z = fasseZusammen([
    ohneZaehlung("A", "t1", 1), ohneZaehlung("A", "t2", 1),
    ohneZaehlung("B", "t1", 1), ohneZaehlung("B", "t2", 1),
  ], "A", "B");
  assert.deepEqual(z.varianten.map((v) => v.toolAufrufeMedian), [null, null]);
  assert.deepEqual(z.varianten.map((v) => v.toolAufrufeNichtGezaehlt), [2, 2]);
  assert.equal(z.paar?.differenzToolAufrufe, null);
  assert.equal(z.paar?.standardfehlerToolAufrufe, null);
  const md = alsMarkdown(z);
  assert.match(md, /\| nicht gezählt \|/);
  assert.match(md, /Mittel ± Standardfehler\): pass@1 .*, Tool-Aufrufe nicht gezählt\./);
  assert.doesNotMatch(md, /Tool-Aufrufe 0\.0/);
});

test("fehlt die Zählung bei einer einzigen Aufgabe, entfällt die gepaarte Differenz ganz", () => {
  const z = fasseZusammen([
    trial("A", "t1", 1, true, 10), trial("A", "t2", 1, true, 10),
    trial("B", "t1", 1, true, 5), trial("B", "t2", 1, true, 0, { kennzahlen: null }),
  ], "A", "B");
  assert.equal(z.paar?.differenzToolAufrufe, null);
  assert.equal(z.varianten[1]?.toolAufrufeMedian, null);
  assert.equal(z.varianten[0]?.toolAufrufeMedian, 10);
});

test("Aufgaben mit weniger gültigen Trials als k werden gemeldet", () => {
  const z = fasseZusammen(protokolle, "A", "B");
  assert.equal(z.k, 3);
  assert.deepEqual(z.varianten.map((v) => v.unvollstaendig), [[], []]);
  const luecke = fasseZusammen([
    ...protokolle.filter((p) => !(p.variante === "A" && p.aufgabe === "t2" && p.trial === 3)),
    trial("A", "t2", 3, false, 0, { infrastrukturFehler: "Agent nicht gestartet oder abgebrochen" }),
  ], "A", "B");
  assert.deepEqual(luecke.varianten[0]?.unvollstaendig, ["t2"]);
  assert.match(alsMarkdown(luecke), /weniger als 3 gültige Trials bei t2/);
  assert.match(alsMarkdown(luecke), /Anteil pass\^3/);
});

test("95-%-Intervall der gepaarten Differenz: Mittel ± t · Standardfehler", () => {
  // Differenzen der Tool-Aufrufe je Aufgabe: −2, −1, −3, −2, −1 (fünf Aufgaben, vier Freiheitsgrade).
  const aufgaben = ["a", "b", "c", "d", "e"];
  const ohne = [6, 8, 11, 14, 9];
  const mit = [4, 7, 8, 12, 8];
  const alle = aufgaben.flatMap((a, i) => [
    trial("A", a, 1, true, ohne[i] ?? 0), trial("B", a, 1, true, mit[i] ?? 0),
  ]);
  const paar = fasseZusammen(alle, "A", "B").paar;
  assert.ok(paar?.intervallToolAufrufe);
  assert.ok(Math.abs((paar.differenzToolAufrufe ?? 0) - -1.8) < 1e-9);
  assert.ok(Math.abs((paar.standardfehlerToolAufrufe ?? 0) - Math.sqrt(0.7 / 5)) < 1e-9);
  const halb = 2.776 * Math.sqrt(0.7 / 5);
  assert.ok(Math.abs(paar.intervallToolAufrufe[0] - (-1.8 - halb)) < 1e-9);
  assert.ok(Math.abs(paar.intervallToolAufrufe[1] - (-1.8 + halb)) < 1e-9);
  assert.match(alsMarkdown(fasseZusammen(alle, "A", "B")), /Tool-Aufrufe -1\.8 ± 0\.4 \(95-%-Intervall -2\.8 bis -0\.8\)/);
});

test("t-Faktor: 4 Freiheitsgrade 2,776; über 30 Freiheitsgrade 2,0", () => {
  assert.equal(tFaktor95(4), 2.776);
  assert.equal(tFaktor95(30), 2.042);
  assert.equal(tFaktor95(31), 2.0);
});

test("Standardfehler 0 bei identischen Differenzen: kein Intervall [0, 0], sondern ein Hinweis", () => {
  // Beide Aufgaben: gleicher Erfolg, gleiche Differenz der Tool-Aufrufe (−2): Standardfehler 0.
  const gleich = [
    trial("A", "t1", 1, true, 10), trial("B", "t1", 1, true, 8),
    trial("A", "t2", 1, true, 6), trial("B", "t2", 1, true, 4),
  ];
  const z = fasseZusammen(gleich, "A", "B");
  assert.equal(z.paar?.standardfehlerToolAufrufe, 0);
  const md = alsMarkdown(z);
  assert.match(md, /alle Differenzen gleich; das ist keine Gewissheit/);
  assert.doesNotMatch(md, /95-%-Intervall -2\.0 bis -2\.0/);
  assert.doesNotMatch(md, /95-%-Intervall 0\.00 bis 0\.00/);
});
