// Protokolltest der SDK-Variante (src/server-sdk.ts): startet sie als
// Unterprozess über stdio und prüft die Antworten gegen das JSON-Schema der
// Spezifikation 2026-07-28. Kein Netzzugriff.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { Ajv2020 } from "ajv/dist/2020.js";

const SERVER = fileURLToPath(new URL("../src/server-sdk.ts", import.meta.url));
const DATEI = fileURLToPath(new URL("../testdaten/ezb-testkurse.xml", import.meta.url));
const SCHEMA = JSON.parse(
  readFileSync(
    fileURLToPath(new URL("../testdaten/mcp-schema-2026-07-28.json", import.meta.url)),
    "utf8",
  ),
) as object;
const ajv = new Ajv2020({ strict: false, logger: false });
ajv.addSchema(SCHEMA, "mcp");
const META = {
  "io.modelcontextprotocol/protocolVersion": "2026-07-28",
  "io.modelcontextprotocol/clientInfo": { name: "test", version: "0" },
  "io.modelcontextprotocol/clientCapabilities": {},
};

type Antwort = { id: unknown; result?: Record<string, unknown>; error?: { code: number } };

// Schickt die Anfragen und schließt stdin erst, wenn alle Antworten da sind.
async function sprich(anfragen: object[]): Promise<Antwort[]> {
  const prozess = spawn(process.execPath, [SERVER], {
    env: { ...process.env, KURSE_DATEI: DATEI },
    stdio: ["pipe", "pipe", "pipe"],
  });
  const antworten: Antwort[] = [];
  const fertig = new Promise<void>((ende) => {
    createInterface({ input: prozess.stdout }).on("line", (zeile) => {
      antworten.push(JSON.parse(zeile) as Antwort);
      if (antworten.length === anfragen.length) {
        prozess.stdin.end();
        ende();
      }
    });
  });
  for (const a of anfragen) {
    prozess.stdin.write(`${JSON.stringify(a)}\n`);
  }
  await fertig;
  await new Promise((zu) => prozess.on("close", zu));
  return antworten.sort((a, b) => Number(a.id) - Number(b.id));
}

function pruefe(definition: string, wert: unknown): void {
  const validiere = ajv.getSchema(`mcp#/$defs/${definition}`);
  assert.ok(validiere, `Definition ${definition} fehlt im Schema`);
  assert.equal(validiere(wert), true, JSON.stringify(validiere.errors));
}

test("SDK-Variante: discover, tools/list und tools/call entsprechen dem Schema", async () => {
  const aufruf = (id: number, zielwaehrung: string) => ({
    jsonrpc: "2.0",
    id,
    method: "tools/call",
    params: {
      _meta: META,
      name: "ezb_euro_umrechnen",
      arguments: { betragCent: 5500, zielwaehrung },
    },
  });
  const [discover, liste, ok, fehler] = await sprich([
    { jsonrpc: "2.0", id: 1, method: "server/discover", params: { _meta: META } },
    { jsonrpc: "2.0", id: 2, method: "tools/list", params: { _meta: META } },
    aufruf(3, "USD"),
    aufruf(4, "XYZ"),
  ]);
  pruefe("DiscoverResult", discover?.result);
  pruefe("ListToolsResult", liste?.result);
  pruefe("CallToolResult", ok?.result);
  pruefe("CallToolResult", fehler?.result);
  const inhalt = ok?.result?.["content"] as { text: string }[];
  assert.match(inhalt[0]?.text ?? "", /^55\.00 EUR = 60\.50 USD/);
  assert.equal(fehler?.result?.["isError"], true);
});

test("SDK-Variante: ältere Hosts mit initialize", async () => {
  const [init, liste] = await sprich([
    {
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: "2025-11-25",
        capabilities: {},
        clientInfo: { name: "test", version: "0" },
      },
    },
    { jsonrpc: "2.0", id: 2, method: "tools/list" },
  ]);
  assert.equal(init?.result?.["protocolVersion"], "2025-11-25");
  const tools = liste?.result?.["tools"] as { name: string }[];
  assert.equal(tools[0]?.name, "ezb_euro_umrechnen");
});
