// Aufruf (die Konfiguration ist optional und steht dann in ../mein-eval/eval.config.json
// oder in der Umgebungsvariable EVAL_CONFIG; Dateien mit der Endung .json gelten als Konfiguration):
//   node src/cli.ts lauf [<eval.config.json>]
//   node src/cli.ts grader-pruefen [<eval.config.json>] <Ausgangsstand> [<Präfix der Referenz-Branches>] [--aufgabe|-a <Name>]
//   node src/cli.ts trial-anlegen [<eval.config.json>] <Variante> <Aufgabe>
//   node src/cli.ts starte [<eval.config.json>] <Variante> <Aufgabe> <Trial>
//   node src/cli.ts erfassen [<eval.config.json>] <Variante> <Aufgabe> <Trial> [<Ereignisdatei>]
//   node src/cli.ts auswerten [<eval.config.json>] <Protokoll.jsonl | manuell | neuester> <Variante A> <Variante B>
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { claudeCode, copilotCli, piCodingAgent } from "./agent.ts";
import type { Agent } from "./agent.ts";
import { alsMarkdown, fasseZusammen } from "./auswertung.ts";
import type { TrialProtokoll } from "./auswertung.ts";
import { ereignisDatei, erfasseManuellenTrial, legeManuellenTrialAn, liesMarke, MANUELL_ORDNER, MANUELL_PROTOKOLL } from "./manuell.ts";
import { fuehreEvalAus, ladeAufgaben, pruefeGrader } from "./runner.ts";
import type { EvalKonfiguration } from "./runner.ts";

type Datei = EvalKonfiguration & { agent: "claude-code" | "copilot-cli" | "pi"; agentArgumente?: string[] };

const STANDARD_KONFIGURATION = resolve(import.meta.dirname, "..", "..", "mein-eval", "eval.config.json");

function ladeKonfiguration(pfad: string): Datei {
  const roh = JSON.parse(readFileSync(pfad, "utf8")) as Datei;
  const ort = dirname(resolve(pfad));
  return {
    ...roh,
    repo: resolve(ort, roh.repo),
    aufgabenVerzeichnis: resolve(ort, roh.aufgabenVerzeichnis),
    ergebnisVerzeichnis: resolve(ort, roh.ergebnisVerzeichnis),
    ...(roh.gemeinsamVerzeichnis ? { gemeinsamVerzeichnis: resolve(ort, roh.gemeinsamVerzeichnis) } : {}),
  };
}

// Trennt eine ausdrücklich genannte Konfigurationsdatei von den übrigen Argumenten.
function konfigurationUndArgumente(rest: string[]): [Datei, string[]] {
  const [erstes, ...uebrige] = rest;
  if (erstes?.endsWith(".json")) return [ladeKonfiguration(erstes), uebrige];
  const pfad = process.env["EVAL_CONFIG"] ?? STANDARD_KONFIGURATION;
  if (!existsSync(pfad)) {
    throw new Error(`Keine Konfiguration gefunden: ${pfad} (Ordner evals/ nach mein-eval/ kopieren, siehe README)`);
  }
  return [ladeKonfiguration(pfad), rest];
}

function agentAus(k: Datei): Agent {
  if (k.agent === "copilot-cli") return copilotCli(k.agentArgumente);
  if (k.agent === "pi") return piCodingAgent(k.agentArgumente);
  return claudeCode(k.agentArgumente);
}

function ladeProtokolle(datei: string): TrialProtokoll[] {
  return readFileSync(datei, "utf8").split("\n").filter((z) => z.trim() !== "")
    .map((z) => JSON.parse(z) as TrialProtokoll);
}

function protokollDatei(k: Datei, angabe: string): string {
  if (angabe === "manuell") return join(k.ergebnisVerzeichnis, MANUELL_PROTOKOLL);
  if (angabe !== "neuester") return angabe;
  const laeufe = existsSync(k.ergebnisVerzeichnis)
    ? readdirSync(k.ergebnisVerzeichnis).filter((d) => d.endsWith("-protokoll.jsonl") && d !== MANUELL_PROTOKOLL).sort()
    : [];
  const letzter = laeufe.at(-1);
  if (letzter === undefined) throw new Error(`Kein Laufprotokoll in ${k.ergebnisVerzeichnis}`);
  return join(k.ergebnisVerzeichnis, letzter);
}

function trialNummer(text: string | undefined): number {
  const n = Number(text);
  if (!Number.isInteger(n) || n < 1) throw new Error(`Trial-Nummer erwartet, bekommen: ${String(text)}`);
  return n;
}

const aufruf = "Aufruf: node src/cli.ts lauf | grader-pruefen <ref> [<präfix>] [--aufgabe|-a <name>] | trial-anlegen <variante> <aufgabe> | starte <variante> <aufgabe> <trial> | erfassen <variante> <aufgabe> <trial> [<datei>] | auswerten <protokoll.jsonl|manuell|neuester> <A> <B>";

try {
  const [befehl, ...rest] = process.argv.slice(2);
  if (befehl === "lauf") {
    const [k] = konfigurationUndArgumente(rest);
    const protokolle = fuehreEvalAus(k, agentAus(k));
    console.log(alsMarkdown(fasseZusammen(protokolle, k.varianten[0].name, k.varianten[1].name)));
  } else if (befehl === "auswerten") {
    // Mit ausdrücklicher .jsonl-Datei braucht die Auswertung keine Konfiguration.
    const [angabe, a, b] = rest.filter((x) => !x.endsWith(".json"));
    if (!angabe || !a || !b) throw new Error(aufruf);
    const datei = angabe.endsWith(".jsonl") ? angabe : protokollDatei(konfigurationUndArgumente(rest)[0], angabe);
    console.log(alsMarkdown(fasseZusammen(ladeProtokolle(datei), a, b)));
  } else if (befehl === "grader-pruefen") {
    // Mit --aufgabe <Name> (kurz -a) prüft der Befehl nur diese Aufgabe (Referenz-Branches nur für sie nötig).
    const pos = rest.findIndex((x) => x === "--aufgabe" || x === "-a");
    const nurAufgabe = pos >= 0 ? rest[pos + 1] : undefined;
    if (pos >= 0 && !nurAufgabe) throw new Error(aufruf);
    const ohneOption = pos >= 0 ? rest.filter((_, i) => i !== pos && i !== pos + 1) : rest;
    const [k, [basis, praefix]] = konfigurationUndArgumente(ohneOption);
    if (!basis) throw new Error(aufruf);
    for (const e of pruefeGrader(k, basis, praefix, nurAufgabe)) {
      console.log(`${e.bestanden ? "grün" : "rot "}  ${e.aufgabe}  (${e.grund})`);
    }
  } else if (befehl === "trial-anlegen") {
    const [k, [variante, aufgabe]] = konfigurationUndArgumente(rest);
    if (!variante || !aufgabe) throw new Error(aufruf);
    const marke = legeManuellenTrialAn(k, variante, aufgabe);
    console.log(`Trial ${String(marke.trial)} angelegt. Arbeitsverzeichnis des Agenten:\n${marke.pfad}`);
    console.log(`Ereignisdatei (optional):\n${ereignisDatei(k, variante, aufgabe, marke.trial)}`);
  } else if (befehl === "starte") {
    const [k, [variante, aufgabe, trial]] = konfigurationUndArgumente(rest);
    if (!variante || !aufgabe) throw new Error(aufruf);
    const nr = trialNummer(trial);
    const marke = liesMarke(k, variante, aufgabe, nr);
    const a = ladeAufgaben(k.aufgabenVerzeichnis).find((x) => x.name === aufgabe);
    if (!a) throw new Error(`Unbekannte Aufgabe „${aufgabe}“`);
    const datei = ereignisDatei(k, variante, aufgabe, nr);
    const ergebnis = agentAus(k)({
      arbeitsverzeichnis: marke.pfad, prompt: a.prompt, transkriptDatei: datei,
      fehlerDatei: join(k.ergebnisVerzeichnis, MANUELL_ORDNER, `${variante}-${aufgabe}-${String(nr)}.stderr.txt`),
    });
    writeFileSync(join(k.ergebnisVerzeichnis, MANUELL_ORDNER, `${variante}-${aufgabe}-${String(nr)}.exit.txt`), `${String(ergebnis.exitCode)}\n`);
    console.log(`Agent beendet (Exit-Status ${String(ergebnis.exitCode)}). Ereignisse: ${datei}`);
  } else if (befehl === "erfassen") {
    const [k, [variante, aufgabe, trial, datei]] = konfigurationUndArgumente(rest);
    if (!variante || !aufgabe) throw new Error(aufruf);
    const p = erfasseManuellenTrial(k, variante, aufgabe, trialNummer(trial), datei);
    const zaehlung = p.kennzahlen?.toolAufrufe;
    console.log(`${p.bestanden ? "bestanden" : "nicht bestanden"} (${p.graderGrund}); Dateien: ${p.geaenderteDateien.join(", ") || "keine"}; außerhalb des Scope: ${p.ausserhalbScope.join(", ") || "keine"}; Tool-Aufrufe: ${typeof zaehlung === "number" ? String(zaehlung) : "nicht gezählt"}`);
  } else {
    console.error(aufruf);
    process.exitCode = 2;
  }
} catch (fehler) {
  console.error(fehler instanceof Error ? fehler.message : String(fehler));
  process.exitCode = 1;
}
