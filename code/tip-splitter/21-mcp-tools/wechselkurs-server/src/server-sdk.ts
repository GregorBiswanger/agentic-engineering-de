// Dieselbe Umrechnung als MCP-Server mit dem offiziellen TypeScript-SDK v2
// (@modelcontextprotocol/server). Das SDK übernimmt Protokoll, Revisionen
// (2026-07-28 und ältere über serveStdio), Caching-Felder und Schemaprüfung.
import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import * as z from "zod";
import { ladeKurse, rechneUm } from "./kurse.ts";

const pfad = process.env["KURSE_DATEI"];
if (pfad === undefined || pfad === "") {
  process.stderr.write("[wechselkurs-server-sdk] Umgebungsvariable KURSE_DATEI fehlt.\n");
  process.exit(1);
}
const kurse = ladeKurse(pfad);

serveStdio(() => {
  const server = new McpServer(
    { name: "wechselkurs-server-sdk", version: "0.1.0" },
    {
      capabilities: { tools: {} },
      instructions:
        "Euro-Beträge in andere Währungen umrechnen, mit dem Referenzkurs der EZB " +
        "aus einer lokalen Kursdatei. Tool: ezb_euro_umrechnen.",
    },
  );
  server.registerTool(
    "ezb_euro_umrechnen",
    {
      title: "Euro umrechnen (EZB-Referenzkurs)",
      description:
        "Rechnet einen Euro-Betrag mit dem Euro-Referenzkurs der EZB in eine andere " +
        "Währung um. Betrag in Cent angeben (5500 für 55,00 Euro). Liefert Betrag, " +
        "Kurs und Kursdatum. Referenzkurse dienen nur der Information, nicht für Zahlungen.",
      inputSchema: z.object({
        betragCent: z.number().int().min(0).describe("Euro-Betrag in Cent, etwa 5500"),
        zielwaehrung: z
          .string()
          .regex(/^[A-Z]{3}$/)
          .describe("ISO-4217-Code der Zielwährung, etwa USD"),
      }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ betragCent, zielwaehrung }) => {
      const ergebnis = rechneUm(kurse, betragCent, zielwaehrung);
      return {
        content: [{ type: "text", text: ergebnis.ok ? ergebnis.text : ergebnis.fehler }],
        isError: !ergebnis.ok,
      };
    },
  );
  return server;
});
