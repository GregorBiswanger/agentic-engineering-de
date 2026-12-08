// Der Agentenaufruf ist austauschbar: Der Runner kennt nur den Typ `Agent`.
// UNGEPRÜFT: Beide Aufrufe unten sind nicht mit einem echten Agenten gelaufen
// (Lauf beim Autor). Freigabemodus und erlaubte Tools für den unbeaufsichtigten
// Lauf ergänzt Du über `zusatzArgumente`; sie stehen hier bewusst nicht fest.
import { spawnSync } from "node:child_process";
import { closeSync, openSync } from "node:fs";

export type AgentAufruf = {
  arbeitsverzeichnis: string;
  prompt: string;
  transkriptDatei: string;
  fehlerDatei: string;
};

// `transkriptFormat` sagt dem Runner, ob er Tool-Aufrufe und Tokens aus dem
// Transkript zählen kann. Bei "unbekannt" bleiben sie „nicht gezählt“.
export type TranskriptFormat = "claude-code-stream-json" | "pi-json" | "unbekannt";
export type AgentErgebnis = { exitCode: number | null; transkriptFormat: TranskriptFormat };
export type Agent = (aufruf: AgentAufruf) => AgentErgebnis;

function starte(
  programm: string, argumente: string[], aufruf: AgentAufruf, transkriptFormat: TranskriptFormat,
): AgentErgebnis {
  const aus = openSync(aufruf.transkriptDatei, "w");
  const fehler = openSync(aufruf.fehlerDatei, "w");
  try {
    const lauf = spawnSync(programm, argumente, {
      cwd: aufruf.arbeitsverzeichnis,
      stdio: ["ignore", aus, fehler],
    });
    // status null: Programm nicht gestartet oder abgebrochen.
    return { exitCode: lauf.status, transkriptFormat };
  } finally {
    closeSync(aus);
    closeSync(fehler);
  }
}

// Claude Code: Ereignisstrom als JSON-Zeilen; das Transkript bleibt erhalten
// (kein --no-session-persistence), die letzte Zeile ist das Ergebnis.
export function claudeCode(zusatzArgumente: string[] = []): Agent {
  return (aufruf) =>
    starte("claude", ["-p", aufruf.prompt, "--output-format", "stream-json", "--verbose", ...zusatzArgumente], aufruf,
      "claude-code-stream-json");
}

// Copilot CLI: Lauf als JSONL. Welche Felder Tool-Aufrufe und Tokens tragen,
// nennt die Befehlsreferenz nicht; der Runner zählt sie deshalb nicht. Für Copilot
// liefert in VS Code die Telemetrie die Zahl der Tool-Aufrufe (Kapitel 24).
export function copilotCli(zusatzArgumente: string[] = []): Agent {
  return (aufruf) =>
    starte("copilot", ["-p", aufruf.prompt, "--output-format", "json", ...zusatzArgumente], aufruf,
      "unbekannt");
}

// Pi Coding Agent: Ereignisstrom im JSON-Modus (`pi --mode json "<Prompt>"`, JSON Lines).
// Der Modus beendet den Prozess auch dann mit 0, wenn die letzte Antwort fehlschlug
// (docs/cli-integration.md); ob der Trial gelungen ist, entscheidet der Grader.
export function piCodingAgent(zusatzArgumente: string[] = []): Agent {
  return (aufruf) =>
    starte("pi", ["--mode", "json", ...zusatzArgumente, aufruf.prompt], aufruf, "pi-json");
}
