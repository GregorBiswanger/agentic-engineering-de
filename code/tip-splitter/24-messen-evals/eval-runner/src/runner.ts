// Der Eval-Runner: je Trial ein frisches Verzeichnis, Agent, Transkript sichern,
// Prüfungen und Grader, eine Zeile Laufprotokoll, Verzeichnis löschen.
import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Agent, TranskriptFormat } from "./agent.ts";
import type { TrialProtokoll } from "./auswertung.ts";
import { fuehreGraderAus } from "./grader.ts";
import { zaehlePiEreignisse } from "./pi.ts";
import { zaehleTranskript } from "./transkript.ts";
import type { TranskriptKennzahlen } from "./transkript.ts";
import { geaenderteDateien, legeTrialAn, loeseCommitAuf, raeumeAuf, uebernimmStand } from "./trial-verzeichnis.ts";

export type Variante = { name: string; ref: string };

export type EvalKonfiguration = {
  repo: string;
  varianten: [Variante, Variante];
  aufgabenVerzeichnis: string;
  gemeinsamVerzeichnis?: string;
  ergebnisVerzeichnis: string;
  trials: number;
  vorbereiten?: string[];
  pruefungen?: Record<string, string[]>;
  umgebung?: Record<string, string>;
};

export type Aufgabe = {
  name: string;
  prompt: string;
  graderVerzeichnis: string;
  erwartetePfade: string[];
};

export function ladeAufgaben(verzeichnis: string): Aufgabe[] {
  return readdirSync(verzeichnis, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort()
    .map((name) => {
      const ordner = join(verzeichnis, name);
      const pfade = join(ordner, "erwartete-pfade.txt");
      return {
        name,
        prompt: readFileSync(join(ordner, "prompt.md"), "utf8").trim(),
        graderVerzeichnis: join(ordner, "grader"),
        erwartetePfade: existsSync(pfade)
          ? readFileSync(pfade, "utf8").split("\n").map((z) => z.trim()).filter((z) => z !== "" && !z.startsWith("#"))
          : [],
      };
    });
}

// Einfache Muster: `*` innerhalb eines Pfadteils, `**` über Pfadteile hinweg.
export function passtZuMuster(pfad: string, muster: string): boolean {
  const regex = muster
    .split("**")
    .map((teil) => teil.split("*").map((s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join("[^/]*"))
    .join(".*");
  return new RegExp(`^${regex}$`).test(pfad);
}

export function fuehreAus(befehl: string[], cwd: string): boolean {
  const [programm, ...argumente] = befehl;
  if (programm === undefined) return true;
  const lauf = spawnSync(programm, argumente, { cwd, stdio: "ignore", shell: process.platform === "win32" });
  return lauf.status === 0;
}

// Bei ungeradem Trial A vor B, bei geradem B vor A: Drift über die Zeit
// trifft beide Varianten gleich.
function reihenfolge(trial: number, varianten: [Variante, Variante]): Variante[] {
  return trial % 2 === 1 ? [varianten[0], varianten[1]] : [varianten[1], varianten[0]];
}

export function fuehreEvalAus(k: EvalKonfiguration, agent: Agent, lauf = `lauf-${new Date().toISOString().replaceAll(":", "-")}`): TrialProtokoll[] {
  const ergebnisse = resolve(k.ergebnisVerzeichnis);
  mkdirSync(ergebnisse, { recursive: true });
  const commits = new Map(k.varianten.map((v) => [v.name, loeseCommitAuf(k.repo, v.ref)]));
  writeFileSync(join(ergebnisse, `${lauf}-umgebung.json`), JSON.stringify({
    lauf, node: process.version, plattform: process.platform,
    varianten: k.varianten.map((v) => ({ ...v, commit: commits.get(v.name) })),
    trials: k.trials, ...k.umgebung,
  }, null, 2));

  const aufgaben = ladeAufgaben(k.aufgabenVerzeichnis);
  const protokolle: TrialProtokoll[] = [];
  for (let trial = 1; trial <= k.trials; trial++) {
    for (const aufgabe of aufgaben) {
      for (const variante of reihenfolge(trial, k.varianten)) {
        const commit = commits.get(variante.name) ?? "";
        const p = fuehreTrialAus(k, agent, { lauf, variante: variante.name, commit, aufgabe, trial, ergebnisse });
        appendFileSync(join(ergebnisse, `${lauf}-protokoll.jsonl`), `${JSON.stringify(p)}\n`);
        protokolle.push(p);
      }
    }
  }
  return protokolle;
}

// Prüft die Grader ohne Agent. Ohne Referenz: am Ausgangsstand, wo jede Aufgabe,
// die etwas verlangt, rot sein soll. Mit Präfix: je Aufgabe der Stand des Branches
// `<präfix><aufgabe>` (Referenzlösung) gegenüber dem Ausgangsstand; er soll grün sein.
export function pruefeGrader(
  k: EvalKonfiguration, basis: string, referenzPraefix?: string, nurAufgabe?: string,
): { aufgabe: string; bestanden: boolean; grund: string }[] {
  const commit = loeseCommitAuf(k.repo, basis);
  const alle = ladeAufgaben(k.aufgabenVerzeichnis);
  if (nurAufgabe !== undefined && !alle.some((a) => a.name === nurAufgabe)) {
    throw new Error(`Unbekannte Aufgabe „${nurAufgabe}“ (bekannt: ${alle.map((a) => a.name).join(", ")})`);
  }
  return alle.filter((a) => nurAufgabe === undefined || a.name === nurAufgabe).map((aufgabe) => {
    const verzeichnis = legeTrialAn(k.repo, commit);
    try {
      if (referenzPraefix !== undefined) {
        uebernimmStand(k.repo, loeseCommitAuf(k.repo, `${referenzPraefix}${aufgabe.name}`), verzeichnis.pfad);
      }
      if (k.vorbereiten && !fuehreAus(k.vorbereiten, verzeichnis.pfad)) {
        return { aufgabe: aufgabe.name, bestanden: false, grund: "Vorbereitung gescheitert" };
      }
      const g = fuehreGraderAus(verzeichnis.pfad, aufgabe.graderVerzeichnis,
        k.gemeinsamVerzeichnis ?? null, { EVAL_AUSGANGSCOMMIT: verzeichnis.ausgangsCommit });
      return { aufgabe: aufgabe.name, bestanden: g.bestanden, grund: g.grund };
    } finally {
      raeumeAuf(verzeichnis);
    }
  });
}

// Nur bekannte Formate werden gezählt; sonst bleiben die Kennzahlen „nicht gezählt“ (null).
export function zaehleNachFormat(format: TranskriptFormat, text: string): TranskriptKennzahlen | null {
  if (format === "claude-code-stream-json") return zaehleTranskript(text);
  if (format === "pi-json") return zaehlePiEreignisse(text);
  return null;
}

type TrialAuftrag = { lauf: string; variante: string; commit: string; aufgabe: Aufgabe; trial: number; ergebnisse: string };

function fuehreTrialAus(k: EvalKonfiguration, agent: Agent, t: TrialAuftrag): TrialProtokoll {
  const basis = `${t.lauf}-${t.variante}-${t.aufgabe.name}-${t.trial}`;
  const transkript = join(t.ergebnisse, `${basis}.jsonl`);
  const protokoll: TrialProtokoll = {
    lauf: t.lauf, variante: t.variante, commit: t.commit, aufgabe: t.aufgabe.name, trial: t.trial,
    beginn: new Date().toISOString(), dauerMs: 0, infrastrukturFehler: null, agentExitCode: null,
    bestanden: false, graderGrund: "", pruefungen: {}, geaenderteDateien: [], ausserhalbScope: [],
    transkript, kennzahlen: null,
  };
  const verzeichnis = legeTrialAn(k.repo, t.commit);
  try {
    if (k.vorbereiten && !fuehreAus(k.vorbereiten, verzeichnis.pfad)) {
      protokoll.infrastrukturFehler = `Vorbereitung gescheitert: ${k.vorbereiten.join(" ")}`;
      return protokoll;
    }
    const start = Date.now();
    const lauf = agent({
      arbeitsverzeichnis: verzeichnis.pfad, prompt: t.aufgabe.prompt,
      transkriptDatei: transkript, fehlerDatei: join(t.ergebnisse, `${basis}.stderr.txt`),
    });
    protokoll.agentExitCode = lauf.exitCode;
    protokoll.dauerMs = Date.now() - start;
    if (lauf.exitCode === null) {
      // Der Agent ist nicht gestartet oder wurde abgebrochen: kein Fehlschlag des Agenten.
      protokoll.infrastrukturFehler = "Agent nicht gestartet oder abgebrochen";
      return protokoll;
    }

    protokoll.geaenderteDateien = geaenderteDateien(verzeichnis);
    protokoll.ausserhalbScope = t.aufgabe.erwartetePfade.length === 0 ? [] :
      protokoll.geaenderteDateien.filter((d) => !t.aufgabe.erwartetePfade.some((m) => passtZuMuster(d, m)));
    // Erst die Prüfungen des Projekts, danach der Grader: So sehen Lint und
    // Testsuite die hineinkopierten Graderdateien nicht.
    for (const [name, befehl] of Object.entries(k.pruefungen ?? {})) {
      protokoll.pruefungen[name] = fuehreAus(befehl, verzeichnis.pfad);
    }
    const grader = fuehreGraderAus(verzeichnis.pfad, t.aufgabe.graderVerzeichnis,
      k.gemeinsamVerzeichnis ?? null, { EVAL_AUSGANGSCOMMIT: verzeichnis.ausgangsCommit });
    writeFileSync(join(t.ergebnisse, `${basis}.grader.txt`), grader.ausgabe);
    protokoll.bestanden = grader.bestanden;
    protokoll.graderGrund = grader.grund;
    protokoll.kennzahlen = existsSync(transkript) ? zaehleNachFormat(lauf.transkriptFormat, readFileSync(transkript, "utf8")) : null;
    return protokoll;
  } finally {
    raeumeAuf(verzeichnis);
  }
}
