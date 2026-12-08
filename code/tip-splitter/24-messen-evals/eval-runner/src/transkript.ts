// Kennzahlen aus einem Transkript von Claude Code im Format stream-json
// (`claude -p … --output-format stream-json --verbose`): eine JSON-Zeile je
// Nachricht, jeder Tool-Aufruf ein Block vom Typ `tool_use`, Aufrufe in
// Subagents mit gesetztem `parent_tool_use_id`, zuletzt eine Zeile vom Typ
// `result` mit Kosten und Metadaten. Eine fertige Zahl der Tool-Aufrufe
// enthält das Ergebnis nicht; deshalb wird hier gezählt. Erkennt die Funktion
// das Format nicht (etwa die JSONL-Ausgabe von Copilot CLI), meldet sie die
// Tool-Aufrufe als nicht gezählt (null) und nie als 0.

export type ErgebnisZeile = {
  subtype: string | null;
  kostenUsd: number | null;
  dauerMs: number | null;
  runden: number | null;
  tokensEingabe: number | null;
  tokensAusgabe: number | null;
  // null: aus dieser Quelle nicht zu ermitteln (nie als 0 gewertet).
  verweigerteAktionen: number | null;
};

export type TranskriptKennzahlen = {
  formatErkannt: boolean;
  toolAufrufe: number | null;
  toolAufrufeInSubagents: number | null;
  jeTool: Record<string, number>;
  ergebnis: ErgebnisZeile | null;
  ungueltigeZeilen: number;
  // Messwerte aus eigener Instrumentierung des Harness (zum Beispiel Compactions); fehlt bei Claude Code.
  eigene?: Record<string, number>;
};

type Objekt = Record<string, unknown>;

function istObjekt(wert: unknown): wert is Objekt {
  return typeof wert === "object" && wert !== null && !Array.isArray(wert);
}

function zahl(wert: unknown): number | null {
  return typeof wert === "number" && Number.isFinite(wert) ? wert : null;
}

// `usage` zählt nur die Hauptschleife; `modelUsage` enthält je Modell auch
// Subagents. Die Feldnamen innerhalb von `modelUsage` an einer echten Ausgabe
// prüfen (Begleitdatei, offene Punkte).
function summiereModelUsage(modelUsage: unknown): { ein: number | null; aus: number | null } {
  if (!istObjekt(modelUsage)) return { ein: null, aus: null };
  let ein = 0;
  let aus = 0;
  let gefunden = false;
  for (const eintrag of Object.values(modelUsage)) {
    if (!istObjekt(eintrag)) continue;
    for (const feld of ["inputTokens", "cacheReadInputTokens", "cacheCreationInputTokens"]) {
      const n = zahl(eintrag[feld]);
      if (n !== null) { ein += n; gefunden = true; }
    }
    const n = zahl(eintrag["outputTokens"]);
    if (n !== null) { aus += n; gefunden = true; }
  }
  return gefunden ? { ein, aus } : { ein: null, aus: null };
}

function leseErgebnis(zeile: Objekt): ErgebnisZeile {
  const tokens = summiereModelUsage(zeile["modelUsage"]);
  const verweigert = zeile["permission_denials"];
  return {
    subtype: typeof zeile["subtype"] === "string" ? zeile["subtype"] : null,
    kostenUsd: zahl(zeile["total_cost_usd"]),
    dauerMs: zahl(zeile["duration_ms"]),
    runden: zahl(zeile["num_turns"]),
    tokensEingabe: tokens.ein,
    tokensAusgabe: tokens.aus,
    verweigerteAktionen: Array.isArray(verweigert) ? verweigert.length : 0,
  };
}

export function zaehleTranskript(jsonl: string): TranskriptKennzahlen {
  const gesehen = new Set<string>();
  const jeTool: Record<string, number> = {};
  let toolAufrufe = 0;
  let toolAufrufeInSubagents = 0;
  let ergebnis: ErgebnisZeile | null = null;
  let ungueltigeZeilen = 0;
  let formatErkannt = false;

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

    // Merkmale des Ereignisstroms von Claude Code: Startzeile `system`/`init`
    // oder Ergebniszeile `result`.
    if ((zeile["type"] === "system" && zeile["subtype"] === "init") || zeile["type"] === "result") {
      formatErkannt = true;
    }
    if (zeile["type"] === "result") {
      ergebnis = leseErgebnis(zeile);
      continue;
    }
    const nachricht = zeile["message"];
    if (zeile["type"] !== "assistant" || !istObjekt(nachricht)) continue;
    const inhalt = nachricht["content"];
    if (!Array.isArray(inhalt)) continue;

    for (const block of inhalt) {
      if (!istObjekt(block) || block["type"] !== "tool_use") continue;
      // Derselbe Aufruf kann in mehreren Zeilen stehen; gezählt wird je ID einmal.
      const id = typeof block["id"] === "string" ? block["id"] : null;
      if (id !== null) {
        if (gesehen.has(id)) continue;
        gesehen.add(id);
      }
      const name = typeof block["name"] === "string" ? block["name"] : "(ohne Namen)";
      jeTool[name] = (jeTool[name] ?? 0) + 1;
      toolAufrufe += 1;
      const eltern = zeile["parent_tool_use_id"];
      if (typeof eltern === "string" && eltern !== "") toolAufrufeInSubagents += 1;
    }
  }
  if (!formatErkannt) {
    return { formatErkannt, toolAufrufe: null, toolAufrufeInSubagents: null, jeTool: {}, ergebnis: null, ungueltigeZeilen };
  }
  return { formatErkannt, toolAufrufe, toolAufrufeInSubagents, jeTool, ergebnis, ungueltigeZeilen };
}
