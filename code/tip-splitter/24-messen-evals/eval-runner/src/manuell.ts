// Trials von Hand: Ein frisches Verzeichnis wie beim Runner (nur die Dateien des
// Commits, eigenes Repository ohne Historie), in dem Du den Agenten selbst bedienst,
// und danach ein Befehl, der dieselben Messwerte wie der Runner erhebt und als eine
// Zeile in `manuell-protokoll.jsonl` schreibt. Das Protokoll hat das Format des
// Runners; `auswerten` liest es unverändert.
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { TrialProtokoll } from "./auswertung.ts";
import { fuehreGraderAus } from "./grader.ts";
import { zaehleOtlp } from "./otlp.ts";
import { zaehlePiEreignisse } from "./pi.ts";
import { fuehreAus, ladeAufgaben, passtZuMuster } from "./runner.ts";
import type { EvalKonfiguration } from "./runner.ts";
import { zaehleTranskript } from "./transkript.ts";
import type { TranskriptKennzahlen } from "./transkript.ts";
import { geaenderteDateien, legeTrialAn, loeseCommitAuf } from "./trial-verzeichnis.ts";

export type Marke = {
  variante: string;
  aufgabe: string;
  trial: number;
  commit: string;
  ausgangsCommit: string;
  beginn: string;
  pfad: string;
};

export const MANUELL_ORDNER = "manuell";
export const MANUELL_PROTOKOLL = "manuell-protokoll.jsonl";

function name(variante: string, aufgabe: string, trial: number): string {
  return `${variante}-${aufgabe}-${trial}`;
}

export function ereignisDatei(k: EvalKonfiguration, variante: string, aufgabe: string, trial: number): string {
  return join(k.ergebnisVerzeichnis, MANUELL_ORDNER, `${name(variante, aufgabe, trial)}.ereignisse.json`);
}

function markenDatei(k: EvalKonfiguration, variante: string, aufgabe: string, trial: number): string {
  return join(k.ergebnisVerzeichnis, MANUELL_ORDNER, `${name(variante, aufgabe, trial)}.marke.json`);
}

export function legeManuellenTrialAn(k: EvalKonfiguration, variante: string, aufgabe: string): Marke {
  const v = k.varianten.find((x) => x.name === variante);
  if (!v) throw new Error(`Unbekannte Variante „${variante}“ (bekannt: ${k.varianten.map((x) => x.name).join(", ")})`);
  const namen = ladeAufgaben(k.aufgabenVerzeichnis).map((a) => a.name);
  if (!namen.includes(aufgabe)) throw new Error(`Unbekannte Aufgabe „${aufgabe}“ (bekannt: ${namen.join(", ")})`);
  const ordner = join(k.ergebnisVerzeichnis, MANUELL_ORDNER);
  mkdirSync(ordner, { recursive: true });
  const vorhanden = readdirSync(ordner).filter((d) => d.startsWith(`${variante}-${aufgabe}-`) && d.endsWith(".marke.json")).length;
  const trial = vorhanden + 1;
  const commit = loeseCommitAuf(k.repo, v.ref);
  const trials = join(ordner, "trials");
  mkdirSync(trials, { recursive: true });
  const angelegt = legeTrialAn(k.repo, commit, trials);
  // Das Verzeichnis ist ein eigenständiges Repository; der Name sagt, wohin es gehört.
  const pfad = join(trials, name(variante, aufgabe, trial));
  renameSync(angelegt.pfad, pfad);
  const verzeichnis = { pfad, ausgangsCommit: angelegt.ausgangsCommit };
  if (k.vorbereiten && !fuehreAus(k.vorbereiten, verzeichnis.pfad)) {
    throw new Error(`Vorbereitung gescheitert: ${k.vorbereiten.join(" ")} (Verzeichnis: ${verzeichnis.pfad})`);
  }
  const marke: Marke = {
    variante, aufgabe, trial, commit, ausgangsCommit: verzeichnis.ausgangsCommit,
    beginn: new Date().toISOString(), pfad: verzeichnis.pfad,
  };
  writeFileSync(markenDatei(k, variante, aufgabe, trial), JSON.stringify(marke, null, 2));
  return marke;
}

export function liesMarke(k: EvalKonfiguration, variante: string, aufgabe: string, trial: number): Marke {
  const datei = markenDatei(k, variante, aufgabe, trial);
  if (!existsSync(datei)) throw new Error(`Kein Trial ${String(trial)} für ${variante} / ${aufgabe} angelegt (erst trial-anlegen)`);
  return JSON.parse(readFileSync(datei, "utf8")) as Marke;
}

// Erkennt das Format am Inhalt: Ereignisstrom von Claude Code, Pi im JSON-Modus oder OTLP-JSON.
export function zaehleEreignisse(text: string): TranskriptKennzahlen | null {
  const claude = zaehleTranskript(text);
  if (claude.formatErkannt) return claude;
  const pi = zaehlePiEreignisse(text);
  if (pi.formatErkannt) return pi;
  const otlp = zaehleOtlp(text);
  return otlp.formatErkannt ? otlp : null;
}

export function erfasseManuellenTrial(
  k: EvalKonfiguration, variante: string, aufgabe: string, trial: number, ereignisse?: string,
): TrialProtokoll {
  const marke = liesMarke(k, variante, aufgabe, trial);
  const protokollDatei = join(k.ergebnisVerzeichnis, MANUELL_PROTOKOLL);
  if (existsSync(protokollDatei) && readFileSync(protokollDatei, "utf8").split("\n").some((z) => {
    if (z.trim() === "") return false;
    const p = JSON.parse(z) as TrialProtokoll;
    return p.variante === variante && p.aufgabe === aufgabe && p.trial === trial;
  })) {
    throw new Error(`Trial ${String(trial)} (${variante} / ${aufgabe}) ist schon erfasst; ein zweiter Eintrag würde die Auswertung verfälschen`);
  }
  const a = ladeAufgaben(k.aufgabenVerzeichnis).find((x) => x.name === aufgabe);
  if (!a) throw new Error(`Unbekannte Aufgabe „${aufgabe}“`);
  const verzeichnis = { pfad: marke.pfad, ausgangsCommit: marke.ausgangsCommit };

  const geaendert = geaenderteDateien(verzeichnis);
  const ausserhalb = a.erwartetePfade.length === 0 ? [] : geaendert.filter((d) => !a.erwartetePfade.some((m) => passtZuMuster(d, m)));
  // Erst die Prüfungen des Projekts, danach der Grader (wie im Runner).
  const pruefungen: Record<string, boolean> = {};
  for (const [pruefung, befehl] of Object.entries(k.pruefungen ?? {})) pruefungen[pruefung] = fuehreAus(befehl, marke.pfad);
  const grader = fuehreGraderAus(marke.pfad, a.graderVerzeichnis, k.gemeinsamVerzeichnis ?? null,
    { EVAL_AUSGANGSCOMMIT: marke.ausgangsCommit });
  writeFileSync(join(k.ergebnisVerzeichnis, MANUELL_ORDNER, `${name(variante, aufgabe, trial)}.grader.txt`), grader.ausgabe);

  const datei = ereignisse ?? ereignisDatei(k, variante, aufgabe, trial);
  const kennzahlen = existsSync(datei) ? zaehleEreignisse(readFileSync(datei, "utf8")) : null;
  const protokoll: TrialProtokoll = {
    lauf: "manuell", variante, commit: marke.commit, aufgabe, trial, beginn: marke.beginn,
    dauerMs: kennzahlen?.ergebnis?.dauerMs ?? null,
    infrastrukturFehler: null, agentExitCode: null,
    bestanden: grader.bestanden, graderGrund: grader.grund, pruefungen,
    geaenderteDateien: geaendert, ausserhalbScope: ausserhalb,
    transkript: existsSync(datei) ? datei : "", kennzahlen,
  };
  appendFileSync(protokollDatei, `${JSON.stringify(protokoll)}\n`);
  return protokoll;
}
