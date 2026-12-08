// Kennzahlen aus einer OpenTelemetry-Datei im OTLP-JSON-Format, wie VS Code sie für
// Agentensitzungen exportiert (Agent Debug Logs: Export; OTel-Exporter `file`).
// Der Zähler sucht tolerant nach Spans (Objekte mit `name` und `startTimeUnixNano`)
// und kennt nur die Namen und Attribute, die die VS-Code-Dokumentation nennt:
// `execute_tool` je Tool-Aufruf (`gen_ai.tool.name`), `chat` je Modellaufruf und
// `invoke_agent` je Agentenlauf (`gen_ai.usage.input_tokens`, `gen_ai.usage.output_tokens`,
// `copilot_chat.turn_count`). Was nicht gefunden wird, bleibt null und nie 0.
import type { TranskriptKennzahlen } from "./transkript.ts";

type Objekt = Record<string, unknown>;
type Span = { name: string; start: bigint | null; ende: bigint | null; eltern: boolean; attribute: Map<string, number | string> };

function istObjekt(wert: unknown): wert is Objekt {
  return typeof wert === "object" && wert !== null && !Array.isArray(wert);
}

function nano(wert: unknown): bigint | null {
  if (typeof wert === "string" && /^\d+$/.test(wert)) return BigInt(wert);
  if (typeof wert === "number" && Number.isFinite(wert)) return BigInt(Math.trunc(wert));
  return null;
}

// OTLP/JSON schreibt 64-Bit-Zahlen als Zeichenkette: { "intValue": "1234" }.
function attributWert(wert: unknown): number | string | null {
  if (!istObjekt(wert)) return null;
  for (const feld of ["intValue", "doubleValue"]) {
    const v = wert[feld];
    const n = typeof v === "string" ? Number(v) : v;
    if (typeof n === "number" && Number.isFinite(n)) return n;
  }
  return typeof wert["stringValue"] === "string" ? wert["stringValue"] : null;
}

function sammleSpans(knoten: unknown, aus: Span[]): void {
  if (Array.isArray(knoten)) {
    for (const k of knoten) sammleSpans(k, aus);
    return;
  }
  if (!istObjekt(knoten)) return;
  if (typeof knoten["name"] === "string" && "startTimeUnixNano" in knoten) {
    const attribute = new Map<string, number | string>();
    if (Array.isArray(knoten["attributes"])) {
      for (const a of knoten["attributes"]) {
        if (!istObjekt(a) || typeof a["key"] !== "string") continue;
        const w = attributWert(a["value"]);
        if (w !== null) attribute.set(a["key"], w);
      }
    }
    const eltern = knoten["parentSpanId"];
    aus.push({
      name: knoten["name"], start: nano(knoten["startTimeUnixNano"]), ende: nano(knoten["endTimeUnixNano"]),
      eltern: typeof eltern === "string" && eltern !== "", attribute,
    });
    return;
  }
  for (const k of Object.values(knoten)) sammleSpans(k, aus);
}

function liesJson(text: string): unknown[] {
  try {
    return [JSON.parse(text)];
  } catch {
    // JSON Lines: eine Nachricht je Zeile
    const teile: unknown[] = [];
    for (const zeile of text.split("\n")) {
      if (zeile.trim() === "") continue;
      try { teile.push(JSON.parse(zeile)); } catch { /* ungültige Zeile */ }
    }
    return teile;
  }
}

function summe(spans: Span[], attribut: string): number | null {
  const werte = spans.map((s) => s.attribute.get(attribut)).filter((w): w is number => typeof w === "number");
  return werte.length === 0 ? null : werte.reduce((a, b) => a + b, 0);
}

export function zaehleOtlp(text: string): TranskriptKennzahlen {
  const spans: Span[] = [];
  sammleSpans(liesJson(text), spans);
  if (spans.length === 0) {
    return { formatErkannt: false, toolAufrufe: null, toolAufrufeInSubagents: null, jeTool: {}, ergebnis: null, ungueltigeZeilen: 0 };
  }
  const werkzeuge = spans.filter((s) => s.name.startsWith("execute_tool"));
  const modelle = spans.filter((s) => s.name.startsWith("chat"));
  const laeufe = spans.filter((s) => s.name.startsWith("invoke_agent"));
  const jeTool: Record<string, number> = {};
  for (const w of werkzeuge) {
    const name = String(w.attribute.get("gen_ai.tool.name") ?? "(ohne Namen)");
    jeTool[name] = (jeTool[name] ?? 0) + 1;
  }
  // Der äußerste Agentenlauf (ohne Elternspan, sonst der längste) liefert die Dauer.
  const dauer = (s: Span): bigint | null => (s.start !== null && s.ende !== null ? s.ende - s.start : null);
  const aussen = [...laeufe.filter((s) => !s.eltern), ...laeufe]
    .map(dauer).filter((d): d is bigint => d !== null)[0] ?? null;
  return {
    formatErkannt: true,
    // Ohne einen einzigen execute_tool-Span ist nicht erkennbar, ob die Zählung vollständig ist.
    toolAufrufe: werkzeuge.length === 0 ? null : werkzeuge.length,
    toolAufrufeInSubagents: null,
    jeTool,
    ergebnis: {
      subtype: null,
      kostenUsd: null,
      dauerMs: aussen === null ? null : Number(aussen / 1_000_000n),
      runden: summe(laeufe.filter((s) => !s.eltern), "copilot_chat.turn_count"),
      tokensEingabe: summe(modelle, "gen_ai.usage.input_tokens"),
      tokensAusgabe: summe(modelle, "gen_ai.usage.output_tokens"),
      verweigerteAktionen: null,
    },
    ungueltigeZeilen: 0,
  };
}
