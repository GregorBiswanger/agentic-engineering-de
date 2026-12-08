import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { zaehleTranskript } from "../src/transkript.ts";

// Die Beispieldatei ist erfunden (siehe ihre erste Zeile), keine Ausgabe eines echten Laufs.
const beispiel = readFileSync(new URL("./beispiele/stream-json-erfunden.jsonl", import.meta.url), "utf8");

test("zählt jeden tool_use-Block einmal, auch wenn er in zwei Zeilen steht", () => {
  const k = zaehleTranskript(beispiel);
  assert.equal(k.toolAufrufe, 8);
  assert.deepEqual(k.jeTool, { Glob: 1, Read: 3, Agent: 1, Grep: 1, Edit: 1, Bash: 1 });
});

test("zählt Aufrufe in Subagents getrennt über parent_tool_use_id", () => {
  assert.equal(zaehleTranskript(beispiel).toolAufrufeInSubagents, 2);
});

test("liest Kosten, Dauer, Runden, Tokens aus modelUsage und verweigerte Aktionen", () => {
  const e = zaehleTranskript(beispiel).ergebnis;
  assert.ok(e);
  assert.equal(e.subtype, "success");
  assert.equal(e.kostenUsd, 0.1234);
  assert.equal(e.dauerMs, 41000);
  assert.equal(e.runden, 7);
  assert.equal(e.tokensEingabe, 1200 + 5000 + 800 + 400);
  assert.equal(e.tokensAusgabe, 400);
  assert.equal(e.verweigerteAktionen, 1);
});

test("meldet ungültige Zeilen, statt abzubrechen", () => {
  assert.equal(zaehleTranskript(beispiel).ungueltigeZeilen, 1);
});

test("ohne Ergebniszeile bleibt das Ergebnis leer", () => {
  const ohneErgebnis = beispiel.split("\n").filter((z) => !z.includes('"type":"result"')).join("\n");
  assert.equal(zaehleTranskript(ohneErgebnis).ergebnis, null);
  // Die Startzeile system/init genügt, um das Format zu erkennen.
  assert.equal(zaehleTranskript(ohneErgebnis).toolAufrufe, 8);
});

test("ein fremdes JSONL-Format ergibt „nicht gezählt“, nicht 0", () => {
  // Zeilen, die nicht dem Ereignisstrom von Claude Code folgen (Aufbau erfunden).
  const fremd = [
    JSON.stringify({ event: "tool.call", name: "read_file" }),
    JSON.stringify({ event: "session.end", tokens: 1200 }),
  ].join("\n");
  const k = zaehleTranskript(fremd);
  assert.equal(k.formatErkannt, false);
  assert.equal(k.toolAufrufe, null);
  assert.equal(k.toolAufrufeInSubagents, null);
  assert.equal(k.ergebnis, null);
  assert.equal(zaehleTranskript("").toolAufrufe, null);
});
