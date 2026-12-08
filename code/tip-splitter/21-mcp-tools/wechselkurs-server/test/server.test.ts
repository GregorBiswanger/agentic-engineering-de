// Protokolltest: startet den Server als Unterprozess über stdio, wie es ein
// MCP-Host tut, und prüft die Antworten. Kein Netzzugriff.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const SERVER = fileURLToPath(new URL("../src/server.ts", import.meta.url));
const DATEI = fileURLToPath(new URL("../testdaten/ezb-testkurse.xml", import.meta.url));
const META = {
  "io.modelcontextprotocol/protocolVersion": "2026-07-28",
  "io.modelcontextprotocol/clientInfo": { name: "test", version: "0" },
  "io.modelcontextprotocol/clientCapabilities": {},
};

type Antwort = {
  id: unknown;
  result?: Record<string, unknown>;
  error?: { code: number; data?: unknown };
};

async function sprich(
  nachrichten: object[],
): Promise<{ antworten: Antwort[]; stdout: string }> {
  const prozess = spawn(process.execPath, [SERVER], {
    env: { ...process.env, KURSE_DATEI: DATEI },
    stdio: ["pipe", "pipe", "pipe"],
  });
  let stdout = "";
  prozess.stdout.setEncoding("utf8").on("data", (teil: string) => (stdout += teil));
  for (const n of nachrichten) {
    prozess.stdin.write(`${JSON.stringify(n)}\n`);
  }
  prozess.stdin.end();
  await new Promise((fertig) => prozess.on("close", fertig));
  const antworten = stdout
    .split("\n")
    .filter((zeile) => zeile !== "")
    .map((zeile) => JSON.parse(zeile) as Antwort);
  return { antworten, stdout };
}

test("server/discover, tools/list und tools/call über stdio", async () => {
  const { antworten } = await sprich([
    { jsonrpc: "2.0", id: 1, method: "server/discover", params: { _meta: META } },
    { jsonrpc: "2.0", id: 2, method: "tools/list", params: { _meta: META } },
    {
      jsonrpc: "2.0",
      id: 3,
      method: "tools/call",
      params: {
        _meta: META,
        name: "ezb_euro_umrechnen",
        arguments: { betragCent: 5500, zielwaehrung: "USD" },
      },
    },
  ]);
  assert.equal(antworten.length, 3);
  const [discover, liste, aufruf] = antworten;
  assert.deepEqual(discover?.result?.["supportedVersions"], ["2026-07-28"]);
  const tools = liste?.result?.["tools"] as { name: string }[];
  assert.deepEqual(
    tools.map((t) => t.name),
    ["ezb_euro_umrechnen"],
  );
  assert.equal(aufruf?.result?.["isError"], false);
  const inhalt = aufruf?.result?.["content"] as { text: string }[];
  assert.match(
    inhalt[0]?.text ?? "",
    /^55\.00 EUR = 60\.50 USD \(Referenzkurs 1\.1 vom 2026-11-27\)/,
  );
});

test("Ausführungsfehler mit isError, Protokollfehler als JSON-RPC-Fehler", async () => {
  const { antworten } = await sprich([
    {
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
      params: {
        _meta: META,
        name: "ezb_euro_umrechnen",
        arguments: { betragCent: 5500, zielwaehrung: "XYZ" },
      },
    },
    {
      jsonrpc: "2.0",
      id: 2,
      method: "tools/call",
      params: { _meta: META, name: "gibt_es_nicht", arguments: {} },
    },
  ]);
  assert.equal(antworten[0]?.result?.["isError"], true);
  const inhalt = antworten[0]?.result?.["content"] as { text: string }[];
  assert.match(inhalt[0]?.text ?? "", /Verfügbar: CHF, GBP, JPY, USD/);
  assert.equal(antworten[1]?.error?.code, -32602);
});

test("fremde Version abgelehnt, Anfrage ohne Version vor initialize auch", async () => {
  const { antworten } = await sprich([
    {
      jsonrpc: "2.0",
      id: 1,
      method: "tools/list",
      params: { _meta: { ...META, "io.modelcontextprotocol/protocolVersion": "2025-11-25" } },
    },
    { jsonrpc: "2.0", id: 2, method: "tools/list", params: {} },
  ]);
  assert.equal(antworten[0]?.error?.code, -32022);
  assert.deepEqual(antworten[0]?.error?.data, {
    supported: ["2026-07-28"],
    requested: "2025-11-25",
  });
  assert.equal(antworten[1]?.error?.code, -32602);
});

test("stdout enthält nur JSON-RPC-Nachrichten, Protokolle gehen nach stderr", async () => {
  const { stdout } = await sprich([
    { jsonrpc: "2.0", id: 1, method: "server/discover", params: { _meta: META } },
    { jsonrpc: "2.0", method: "notifications/irgendwas", params: { _meta: META } },
  ]);
  const zeilen = stdout.split("\n").filter((z) => z !== "");
  assert.equal(zeilen.length, 1);
  assert.equal((JSON.parse(zeilen[0] ?? "") as { jsonrpc: string }).jsonrpc, "2.0");
});

test("ältere Hosts: initialize, dann tools/list und tools/call ohne _meta", async () => {
  const { antworten } = await sprich([
    {
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: { protocolVersion: "2025-06-18", capabilities: {} },
    },
    { jsonrpc: "2.0", method: "notifications/initialized" },
    { jsonrpc: "2.0", id: 2, method: "tools/list" },
    {
      jsonrpc: "2.0",
      id: 3,
      method: "tools/call",
      params: {
        name: "ezb_euro_umrechnen",
        arguments: { betragCent: 5500, zielwaehrung: "USD" },
      },
    },
  ]);
  assert.equal(antworten.length, 3);
  assert.equal(antworten[0]?.result?.["protocolVersion"], "2025-06-18");
  const tools = antworten[1]?.result?.["tools"] as { name: string }[];
  assert.equal(tools[0]?.name, "ezb_euro_umrechnen");
  assert.equal(antworten[1]?.result?.["resultType"], undefined);
  assert.equal(antworten[2]?.result?.["isError"], false);
});

test("Anfrage ohne Pflichtfeld clientCapabilities wird mit -32602 abgewiesen", async () => {
  const { antworten } = await sprich([
    {
      jsonrpc: "2.0",
      id: 1,
      method: "tools/list",
      params: { _meta: { "io.modelcontextprotocol/protocolVersion": "2026-07-28" } },
    },
  ]);
  assert.equal(antworten[0]?.error?.code, -32602);
});
