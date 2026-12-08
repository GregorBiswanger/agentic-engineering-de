// Prüft die Antworten des Servers gegen das JSON-Schema der Spezifikation
// 2026-07-28 (testdaten/mcp-schema-2026-07-28.json, Repository
// modelcontextprotocol, Commit 1f91d49). Kein Netzzugriff.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Ajv2020 } from "ajv/dist/2020.js";
import { beantworte, type Sitzung } from "../src/server.ts";
import { ladeKurse } from "../src/kurse.ts";

const SCHEMA = JSON.parse(
  readFileSync(
    fileURLToPath(new URL("../testdaten/mcp-schema-2026-07-28.json", import.meta.url)),
    "utf8",
  ),
) as object;
const kurse = ladeKurse(
  fileURLToPath(new URL("../testdaten/ezb-testkurse.xml", import.meta.url)),
);
const ajv = new Ajv2020({ strict: false, logger: false });
ajv.addSchema(SCHEMA, "mcp");
const META = {
  "io.modelcontextprotocol/protocolVersion": "2026-07-28",
  "io.modelcontextprotocol/clientCapabilities": {},
};

function pruefe(definition: string, wert: unknown): void {
  const validiere = ajv.getSchema(`mcp#/$defs/${definition}`);
  assert.ok(validiere, `Definition ${definition} fehlt im Schema`);
  assert.equal(validiere(wert), true, JSON.stringify(validiere.errors));
}

function ergebnis(method: string, params: object = {}): Record<string, unknown> {
  const sitzung: Sitzung = { legacy: undefined };
  const antwort = beantworte(
    { jsonrpc: "2.0", id: 1, method, params: { _meta: META, ...params } },
    kurse,
    sitzung,
  );
  return antwort as Record<string, unknown>;
}

test("server/discover entspricht DiscoverResult", () => {
  pruefe("DiscoverResult", ergebnis("server/discover")["result"]);
});

test("tools/list entspricht ListToolsResult", () => {
  pruefe("ListToolsResult", ergebnis("tools/list")["result"]);
});

test("tools/call entspricht CallToolResult, auch im Fehlerfall", () => {
  const args = (zielwaehrung: string) => ({
    name: "ezb_euro_umrechnen",
    arguments: { betragCent: 5500, zielwaehrung },
  });
  pruefe("CallToolResult", ergebnis("tools/call", args("USD"))["result"]);
  pruefe("CallToolResult", ergebnis("tools/call", args("XYZ"))["result"]);
});

test("falsche Version entspricht UnsupportedProtocolVersionError", () => {
  const sitzung: Sitzung = { legacy: undefined };
  const antwort = beantworte(
    {
      jsonrpc: "2.0",
      id: 1,
      method: "tools/list",
      params: { _meta: { ...META, "io.modelcontextprotocol/protocolVersion": "1900-01-01" } },
    },
    kurse,
    sitzung,
  );
  pruefe("UnsupportedProtocolVersionError", antwort);
});
