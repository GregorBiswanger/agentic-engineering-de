// MCP-Server über stdio nach der Spezifikation 2026-07-28 (zustandslos,
// Pflicht-RPC server/discover, Version in _meta jeder Anfrage). Für Hosts,
// die noch eine ältere Revision sprechen, beantwortet er zusätzlich den
// Handshake initialize (Server für beide Epochen, „dual-era“ in der
// Spezifikation). Ein Tool: ezb_euro_umrechnen. Je Zeile auf stdin eine
// JSON-RPC-Nachricht, je Zeile auf stdout eine Antwort. Protokolle nur auf
// stderr: stdout gehört allein den MCP-Nachrichten.
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { ladeKurse, rechneUm, type Kurstabelle } from "./kurse.ts";

const VERSION = "2026-07-28";
const VERSION_KEY = "io.modelcontextprotocol/protocolVersion";
const CAPS_KEY = "io.modelcontextprotocol/clientCapabilities";
// Pflichtfelder cacheable Ergebnisse (tools/list, server/discover): wie lange und
// für wen der Client das Ergebnis cachen darf. Liste und Identität ändern sich
// nicht, solange der Server läuft, und enthalten keine Nutzerdaten.
const CACHE = { ttlMs: 3_600_000, cacheScope: "public" };
const LEGACY = ["2025-11-25", "2025-06-18", "2025-03-26"];
const SERVER_INFO = { name: "wechselkurs-server", version: "0.1.0" };
const ANWEISUNG =
  "Euro-Beträge in andere Währungen umrechnen, mit dem Referenzkurs der EZB " +
  "aus einer lokalen Kursdatei. Tool: ezb_euro_umrechnen.";

type Anfrage = {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: {
    _meta?: Record<string, unknown>;
    protocolVersion?: unknown;
    name?: unknown;
    arguments?: Record<string, unknown>;
  };
};

// Zustand nur für ältere Hosts: nach initialize gelten deren Regeln.
export type Sitzung = { legacy: string | undefined };

const WERKZEUG = {
  name: "ezb_euro_umrechnen",
  title: "Euro umrechnen (EZB-Referenzkurs)",
  description:
    "Rechnet einen Euro-Betrag mit dem Euro-Referenzkurs der EZB in eine andere " +
    "Währung um. Betrag in Cent angeben (5500 für 55,00 Euro). Liefert Betrag, " +
    "Kurs und Kursdatum. Referenzkurse dienen nur der Information, nicht für Zahlungen.",
  inputSchema: {
    type: "object",
    properties: {
      betragCent: {
        type: "integer",
        minimum: 0,
        description: "Euro-Betrag in Cent, etwa 5500 für 55,00 Euro",
      },
      zielwaehrung: {
        type: "string",
        pattern: "^[A-Z]{3}$",
        description: "ISO-4217-Code der Zielwährung, etwa USD",
      },
    },
    required: ["betragCent", "zielwaehrung"],
    additionalProperties: false,
  },
  annotations: { readOnlyHint: true, openWorldHint: false },
};

function log(text: string): void {
  process.stderr.write(`[wechselkurs-server] ${text}\n`);
}

function fehler(id: Anfrage["id"], code: number, message: string, data?: unknown) {
  return {
    jsonrpc: "2.0",
    id: id ?? null,
    error: data === undefined ? { code, message } : { code, message, data },
  };
}

function werkzeugAufruf(
  id: Anfrage["id"],
  anfrage: Anfrage,
  kurse: Kurstabelle,
  modern: boolean,
): object {
  const name = anfrage.params?.name;
  if (name !== WERKZEUG.name) {
    return fehler(id, -32602, `Unknown tool: ${String(name)}`);
  }
  const args = anfrage.params?.arguments ?? {};
  const ergebnis = rechneUm(kurse, args["betragCent"], args["zielwaehrung"]);
  const result = {
    content: [{ type: "text", text: ergebnis.ok ? ergebnis.text : ergebnis.fehler }],
    isError: !ergebnis.ok,
  };
  return {
    jsonrpc: "2.0",
    id,
    result: modern ? { resultType: "complete", ...result } : result,
  };
}

export function beantworte(
  anfrage: Anfrage,
  kurse: Kurstabelle,
  sitzung: Sitzung,
): object | undefined {
  const id = anfrage.id;
  if (id === undefined) {
    return undefined; // Benachrichtigung (etwa notifications/initialized): keine Antwort
  }
  const angefragt = anfrage.params?._meta?.[VERSION_KEY];
  if (angefragt === undefined) {
    return beantworteLegacy(anfrage, kurse, sitzung);
  }
  if (angefragt !== VERSION) {
    return fehler(id, -32022, "Unsupported protocol version", {
      supported: [VERSION],
      requested: String(angefragt),
    });
  }
  const caps = anfrage.params?._meta?.[CAPS_KEY];
  if (typeof caps !== "object" || caps === null) {
    return fehler(id, -32602, `Missing required _meta field ${CAPS_KEY}`);
  }
  switch (anfrage.method) {
    case "server/discover":
      return {
        jsonrpc: "2.0",
        id,
        result: {
          resultType: "complete",
          ...CACHE,
          supportedVersions: [VERSION],
          capabilities: { tools: {} },
          _meta: { "io.modelcontextprotocol/serverInfo": SERVER_INFO },
          instructions: ANWEISUNG,
        },
      };
    case "tools/list":
      return {
        jsonrpc: "2.0",
        id,
        result: { resultType: "complete", ...CACHE, tools: [WERKZEUG] },
      };
    case "tools/call":
      return werkzeugAufruf(id, anfrage, kurse, true);
    default:
      return fehler(id, -32601, `Method not found: ${String(anfrage.method)}`);
  }
}

// Ältere Revisionen (bis 2025-11-25): erst initialize, dann Anfragen ohne _meta.
function beantworteLegacy(anfrage: Anfrage, kurse: Kurstabelle, sitzung: Sitzung): object {
  const id = anfrage.id;
  if (anfrage.method === "initialize") {
    const gewuenscht = anfrage.params?.protocolVersion;
    const version =
      typeof gewuenscht === "string" && LEGACY.includes(gewuenscht) ? gewuenscht : LEGACY[0];
    sitzung.legacy = version;
    log(`Host spricht eine ältere Revision; ausgehandelt: ${String(version)}`);
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: version,
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO,
        instructions: ANWEISUNG,
      },
    };
  }
  if (sitzung.legacy === undefined) {
    return fehler(id, -32602, `Missing required _meta field ${VERSION_KEY}`);
  }
  switch (anfrage.method) {
    case "ping":
      return { jsonrpc: "2.0", id, result: {} };
    case "tools/list":
      return { jsonrpc: "2.0", id, result: { tools: [WERKZEUG] } };
    case "tools/call":
      return werkzeugAufruf(id, anfrage, kurse, false);
    default:
      return fehler(id, -32601, `Method not found: ${String(anfrage.method)}`);
  }
}

function starte(): void {
  const pfad = process.env["KURSE_DATEI"];
  if (pfad === undefined || pfad === "") {
    log("Umgebungsvariable KURSE_DATEI fehlt (Pfad zur Kursdatei im XML-Format der EZB).");
    process.exit(1);
  }
  const kurse = ladeKurse(pfad);
  log(`Kursdatei ${pfad}, Kursdatum ${kurse.datum}, ${kurse.kurse.size} Währungen`);
  const sitzung: Sitzung = { legacy: undefined };
  let modernGemeldet = false;
  const zeilen = createInterface({ input: process.stdin });
  zeilen.on("line", (zeile) => {
    if (zeile.trim() === "") {
      return;
    }
    let antwort: object | undefined;
    try {
      antwort = beantworte(JSON.parse(zeile) as Anfrage, kurse, sitzung);
    } catch {
      antwort = fehler(null, -32700, "Parse error");
    }
    if (
      !modernGemeldet &&
      sitzung.legacy === undefined &&
      antwort !== undefined &&
      "result" in antwort
    ) {
      modernGemeldet = true;
      log("Host spricht Revision 2026-07-28");
    }
    if (antwort !== undefined) {
      process.stdout.write(`${JSON.stringify(antwort)}\n`);
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  starte();
}
