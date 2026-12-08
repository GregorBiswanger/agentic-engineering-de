// Kennzahlen aus dem JSON-Modus des Pi Coding Agent (`pi --mode json "<Prompt>"`):
// eine JSON-Zeile je Ereignis, die erste vom Typ `session`. Gezählt wird nach
// docs/json.md des Pakets @earendil-works/pi-coding-agent 1.7.0:
// `tool_execution_end` je Tool-Aufruf, `message_end` mit Rolle `assistant` je Modellaufruf
// (mit `usage`), `turn_end` je Runde, `compaction_end` und `auto_retry_start`.
// Die Zähler für Compactions und Wiederholungen sind eigene Instrumentierung dieses
// Runners; Pi selbst liefert die Ereignisse, nicht die Kennzahlen.
import type { TranskriptKennzahlen } from "./transkript.ts";

type Objekt = Record<string, unknown>;

function istObjekt(wert: unknown): wert is Objekt {
  return typeof wert === "object" && wert !== null && !Array.isArray(wert);
}

function zahl(wert: unknown): number {
  return typeof wert === "number" && Number.isFinite(wert) ? wert : 0;
}

export function zaehlePiEreignisse(jsonl: string): TranskriptKennzahlen {
  const jeTool: Record<string, number> = {};
  let formatErkannt = false;
  let ungueltigeZeilen = 0;
  let toolAufrufe = 0;
  let toolFehler = 0;
  let modellAufrufe = 0;
  let runden = 0;
  let eingabe = 0;
  let ausgabe = 0;
  let compactions = 0;
  let wiederholungen = 0;
  let tokensVorCompaction = 0;

  for (const roh of jsonl.split("\n")) {
    if (roh.trim() === "") continue;
    let zeile: unknown;
    try {
      zeile = JSON.parse(roh);
    } catch {
      ungueltigeZeilen += 1;
      continue;
    }
    if (!istObjekt(zeile)) { ungueltigeZeilen += 1; continue; }
    switch (zeile["type"]) {
      case "session":
        formatErkannt = true;
        break;
      case "tool_execution_end": {
        toolAufrufe += 1;
        if (zeile["isError"] === true) toolFehler += 1;
        const name = typeof zeile["toolName"] === "string" ? zeile["toolName"] : "(ohne Namen)";
        jeTool[name] = (jeTool[name] ?? 0) + 1;
        break;
      }
      case "turn_end":
        runden += 1;
        break;
      case "message_end": {
        const nachricht = zeile["message"];
        if (!istObjekt(nachricht) || nachricht["role"] !== "assistant" || !istObjekt(nachricht["usage"])) break;
        const u = nachricht["usage"];
        modellAufrufe += 1;
        eingabe += zahl(u["input"]) + zahl(u["cacheRead"]) + zahl(u["cacheWrite"]);
        ausgabe += zahl(u["output"]);
        break;
      }
      case "compaction_end": {
        const ergebnis = zeile["result"];
        if (istObjekt(ergebnis)) {
          compactions += 1;
          tokensVorCompaction = Math.max(tokensVorCompaction, zahl(ergebnis["tokensBefore"]));
        }
        break;
      }
      case "auto_retry_start":
        wiederholungen += 1;
        break;
      default:
        break;
    }
  }
  if (!formatErkannt) {
    return { formatErkannt, toolAufrufe: null, toolAufrufeInSubagents: null, jeTool: {}, ergebnis: null, ungueltigeZeilen };
  }
  return {
    formatErkannt,
    toolAufrufe,
    toolAufrufeInSubagents: null,
    jeTool,
    ergebnis: {
      subtype: null,
      // Pis `usage.cost` beruht auf der hinterlegten Preistabelle des Modells; ohne Preise ist sie 0.
      kostenUsd: null,
      dauerMs: null,
      runden,
      tokensEingabe: modellAufrufe === 0 ? null : eingabe,
      tokensAusgabe: modellAufrufe === 0 ? null : ausgabe,
      verweigerteAktionen: null,
    },
    ungueltigeZeilen,
    eigene: { modellAufrufe, toolFehler, compactions, wiederholungen, hoechsteTokenzahlVorCompaction: tokensVorCompaction },
  };
}
