import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { zaehleOtlp } from "../src/otlp.ts";
import { zaehlePiEreignisse } from "../src/pi.ts";
import { zaehleEreignisse } from "../src/manuell.ts";
import { zaehleTranskript } from "../src/transkript.ts";

const otlp = readFileSync(new URL("./beispiele/otlp-erfunden.json", import.meta.url), "utf8");
const pi = readFileSync(new URL("./beispiele/pi-json-erfunden.jsonl", import.meta.url), "utf8");
const claude = readFileSync(new URL("./beispiele/stream-json-erfunden.jsonl", import.meta.url), "utf8");

test("OTLP: Tool-Aufrufe, Tokens je Modellaufruf und Dauer des Agentenlaufs", () => {
  const k = zaehleOtlp(otlp);
  assert.equal(k.formatErkannt, true);
  assert.equal(k.toolAufrufe, 3);
  assert.deepEqual(k.jeTool, { read_file: 2, run_in_terminal: 1 });
  assert.equal(k.ergebnis?.tokensEingabe, 3700);
  assert.equal(k.ergebnis?.tokensAusgabe, 380);
  assert.equal(k.ergebnis?.dauerMs, 12500);
  assert.equal(k.ergebnis?.runden, 3);
  // Nicht aus dieser Quelle zu ermitteln: null, nie 0.
  assert.equal(k.ergebnis?.kostenUsd, null);
  assert.equal(k.ergebnis?.verweigerteAktionen, null);
  assert.equal(k.toolAufrufeInSubagents, null);
});

test("OTLP: JSON Lines mit einer Nachricht je Zeile wird ebenfalls gelesen", () => {
  const eineZeile = JSON.stringify(JSON.parse(otlp));
  assert.equal(zaehleOtlp(`${eineZeile}\n${eineZeile}\n`).toolAufrufe, 6);
});

test("OTLP: ohne Tool-Spans bleibt die Zählung null und nie 0", () => {
  const nurModell = JSON.stringify({ spans: [{ name: "chat x", startTimeUnixNano: "1", endTimeUnixNano: "2", attributes: [] }] });
  const k = zaehleOtlp(nurModell);
  assert.equal(k.formatErkannt, true);
  assert.equal(k.toolAufrufe, null);
  assert.equal(k.ergebnis?.tokensEingabe, null);
});

test("OTLP: fremder Inhalt wird nicht als Format erkannt", () => {
  assert.equal(zaehleOtlp("kein JSON").formatErkannt, false);
  assert.equal(zaehleOtlp(JSON.stringify({ a: 1 })).toolAufrufe, null);
});

test("Pi JSON-Modus: Tool-Aufrufe, Tokens, Runden und eigene Messwerte", () => {
  const k = zaehlePiEreignisse(pi);
  assert.equal(k.formatErkannt, true);
  assert.equal(k.toolAufrufe, 2);
  assert.deepEqual(k.jeTool, { read: 1, bash: 1 });
  assert.equal(k.ergebnis?.runden, 2);
  assert.equal(k.ergebnis?.tokensEingabe, 1000 + 200 + 800 + 1000);
  assert.equal(k.ergebnis?.tokensAusgabe, 170);
  assert.equal(k.ergebnis?.kostenUsd, null);
  assert.deepEqual(k.eigene, { modellAufrufe: 2, toolFehler: 1, compactions: 1, wiederholungen: 1, hoechsteTokenzahlVorCompaction: 150000 });
});

test("Pi: ohne Sitzungskopf kein erkanntes Format, Tool-Aufrufe null", () => {
  const k = zaehlePiEreignisse(pi.split("\n").slice(1).join("\n"));
  assert.equal(k.formatErkannt, false);
  assert.equal(k.toolAufrufe, null);
});

test("das Format wird am Inhalt erkannt", () => {
  assert.equal(zaehleEreignisse(claude)?.toolAufrufe, zaehleTranskript(claude).toolAufrufe);
  assert.equal(zaehleEreignisse(claude)?.ergebnis?.subtype, "success");
  assert.equal(zaehleEreignisse(pi)?.toolAufrufe, 2);
  assert.equal(zaehleEreignisse(otlp)?.toolAufrufe, 3);
  assert.equal(zaehleEreignisse("irgendein Text\n"), null);
});
