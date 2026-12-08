// Auswertung des Laufprotokolls: Erfolg je Aufgabe und Variante, pass@1, pass@k
// und pass^k, Kennzahlen aus den Transkripten und der gepaarte Vergleich
// zweier Varianten auf denselben Aufgaben.
import type { TranskriptKennzahlen } from "./transkript.ts";

export type TrialProtokoll = {
  lauf: string;
  variante: string;
  commit: string;
  aufgabe: string;
  trial: number;
  beginn: string;
  // null: nicht gemessen (etwa bei einem Trial von Hand ohne Ereignisdatei), nie als 0 gewertet.
  dauerMs: number | null;
  infrastrukturFehler: string | null;
  agentExitCode: number | null;
  bestanden: boolean;
  graderGrund: string;
  pruefungen: Record<string, boolean>;
  geaenderteDateien: string[];
  ausserhalbScope: string[];
  transkript: string;
  kennzahlen: TranskriptKennzahlen | null;
};

export type AufgabenErgebnis = {
  aufgabe: string;
  trials: number;
  bestanden: number;
  passAt1: number;
  passAtK: boolean;
  passHochK: boolean;
  // null: in mindestens einem gültigen Trial nicht gezählt (nie als 0 gewertet).
  toolAufrufeMittel: number | null;
};

export type VariantenErgebnis = {
  variante: string;
  aufgaben: AufgabenErgebnis[];
  passAt1: number;
  anteilPassHochK: number;
  toolAufrufeMedian: number | null;
  toolAufrufeNichtGezaehlt: number;
  tokensMedian: number | null;
  kostenUsdMittel: number | null;
  scopeVerletzungen: number;
  infrastrukturFehler: number;
  // Aufgaben mit weniger gültigen Trials als k: dort ist pass^k strenggenommen pass^n mit n < k.
  unvollstaendig: string[];
};

export type Intervall = [untere: number, obere: number];

export type Paarvergleich = {
  aufgaben: number;
  differenzPassAt1: number;
  standardfehlerPassAt1: number | null;
  intervallPassAt1: Intervall | null;
  differenzToolAufrufe: number | null;
  standardfehlerToolAufrufe: number | null;
  intervallToolAufrufe: Intervall | null;
};

export type Zusammenfassung = {
  varianten: VariantenErgebnis[];
  paar: Paarvergleich | null;
  aufgabenOhneErfolg: string[];
  k: number;
};

function mittel(werte: number[]): number | null {
  return werte.length === 0 ? null : werte.reduce((a, b) => a + b, 0) / werte.length;
}

function median(werte: number[]): number | null {
  if (werte.length === 0) return null;
  const s = [...werte].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 === 1 ? (s[m] ?? null) : ((s[m - 1] ?? 0) + (s[m] ?? 0)) / 2;
}

// Mittel nur, wenn jeder Wert gezählt ist; ein einziger fehlender Wert macht es zu null.
function mittelVollstaendig(werte: (number | null | undefined)[]): number | null {
  if (werte.length === 0 || werte.some((w) => typeof w !== "number")) return null;
  return mittel(zahlen(werte));
}

// Standardfehler des Mittelwerts der Differenzen je Aufgabe (gepaarter Vergleich).
function standardfehler(differenzen: number[]): number | null {
  const n = differenzen.length;
  const m = mittel(differenzen);
  if (n < 2 || m === null) return null;
  const varianz = differenzen.reduce((s, d) => s + (d - m) ** 2, 0) / (n - 1);
  return Math.sqrt(varianz / n);
}

// Zweiseitiger Faktor der t-Verteilung für 95 % bei 1 bis 30 Freiheitsgraden
// (Freiheitsgrade = Zahl der Aufgaben − 1). Darüber genügt 2,0 als Näherung.
const T_95 = [
  12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228,
  2.201, 2.179, 2.160, 2.145, 2.131, 2.120, 2.110, 2.101, 2.093, 2.086,
  2.080, 2.074, 2.069, 2.064, 2.060, 2.056, 2.052, 2.048, 2.045, 2.042,
];

export function tFaktor95(freiheitsgrade: number): number {
  return T_95[freiheitsgrade - 1] ?? 2.0;
}

// Mittel der Differenzen ± t · Standardfehler.
function intervall95(differenzen: number[]): Intervall | null {
  const m = mittel(differenzen);
  const se = standardfehler(differenzen);
  if (m === null || se === null) return null;
  const halb = tFaktor95(differenzen.length - 1) * se;
  return [m - halb, m + halb];
}

function zahlen(werte: (number | null | undefined)[]): number[] {
  return werte.filter((w): w is number => typeof w === "number");
}

function tokens(p: TrialProtokoll): number | null {
  const e = p.kennzahlen?.ergebnis;
  if (!e || e.tokensEingabe === null || e.tokensAusgabe === null) return null;
  return e.tokensEingabe + e.tokensAusgabe;
}

function werteVarianteAus(variante: string, alle: TrialProtokoll[], k: number): VariantenErgebnis {
  const eigene = alle.filter((p) => p.variante === variante);
  const gueltig = eigene.filter((p) => p.infrastrukturFehler === null);
  const namen = [...new Set(gueltig.map((p) => p.aufgabe))].sort();
  const aufgaben = namen.map((aufgabe): AufgabenErgebnis => {
    const trials = gueltig.filter((p) => p.aufgabe === aufgabe);
    const bestanden = trials.filter((p) => p.bestanden).length;
    return {
      aufgabe,
      trials: trials.length,
      bestanden,
      passAt1: bestanden / trials.length,
      passAtK: bestanden > 0,
      passHochK: bestanden === trials.length,
      toolAufrufeMittel: mittelVollstaendig(trials.map((p) => p.kennzahlen?.toolAufrufe)),
    };
  });
  return {
    variante,
    aufgaben,
    passAt1: mittel(aufgaben.map((a) => a.passAt1)) ?? 0,
    anteilPassHochK: mittel(aufgaben.map((a) => (a.passHochK ? 1 : 0))) ?? 0,
    toolAufrufeMedian: gueltig.some((p) => typeof p.kennzahlen?.toolAufrufe !== "number")
      ? null
      : median(zahlen(gueltig.map((p) => p.kennzahlen?.toolAufrufe))),
    toolAufrufeNichtGezaehlt: gueltig.filter((p) => typeof p.kennzahlen?.toolAufrufe !== "number").length,
    tokensMedian: median(zahlen(gueltig.map(tokens))),
    kostenUsdMittel: mittel(zahlen(gueltig.map((p) => p.kennzahlen?.ergebnis?.kostenUsd))),
    scopeVerletzungen: gueltig.filter((p) => p.ausserhalbScope.length > 0).length,
    infrastrukturFehler: eigene.length - gueltig.length,
    unvollstaendig: aufgaben.filter((a) => a.trials < k).map((a) => a.aufgabe),
  };
}

function vergleichePaarweise(a: VariantenErgebnis, b: VariantenErgebnis): Paarvergleich | null {
  const paare = a.aufgaben
    .map((x) => ({ x, y: b.aufgaben.find((y) => y.aufgabe === x.aufgabe) }))
    .filter((p): p is { x: AufgabenErgebnis; y: AufgabenErgebnis } => p.y !== undefined);
  if (paare.length === 0) return null;
  const dPass = paare.map(({ x, y }) => y.passAt1 - x.passAt1);
  // Fehlt die Zählung für eine Aufgabe, gibt es keine Differenz der Tool-Aufrufe:
  // Ein Teilvergleich über die übrigen Aufgaben wäre kein gepaarter Vergleich mehr.
  const alleGezaehlt = paare.every(({ x, y }) => x.toolAufrufeMittel !== null && y.toolAufrufeMittel !== null);
  const dTools = alleGezaehlt ? paare.map(({ x, y }) => (y.toolAufrufeMittel ?? 0) - (x.toolAufrufeMittel ?? 0)) : [];
  return {
    aufgaben: paare.length,
    differenzPassAt1: mittel(dPass) ?? 0,
    standardfehlerPassAt1: standardfehler(dPass),
    intervallPassAt1: intervall95(dPass),
    differenzToolAufrufe: mittel(dTools),
    standardfehlerToolAufrufe: standardfehler(dTools),
    intervallToolAufrufe: intervall95(dTools),
  };
}

// Vergleicht Variante b mit Variante a; Differenzen sind „b minus a“.
export function fasseZusammen(protokolle: TrialProtokoll[], a: string, b: string): Zusammenfassung {
  const gueltig = protokolle.filter((p) => p.infrastrukturFehler === null);
  const k = Math.max(0, ...gueltig.map((p) => p.trial));
  const va = werteVarianteAus(a, protokolle, k);
  const vb = werteVarianteAus(b, protokolle, k);
  const ohneErfolg = [...va.aufgaben, ...vb.aufgaben]
    .filter((x) => x.bestanden === 0)
    .map((x) => x.aufgabe);
  const inBeiden = ohneErfolg.filter((name, i) => ohneErfolg.indexOf(name) !== i);
  return { varianten: [va, vb], paar: vergleichePaarweise(va, vb), aufgabenOhneErfolg: inBeiden, k };
}

function f(wert: number | null, stellen = 2): string {
  return wert === null ? "–" : wert.toFixed(stellen);
}

export function alsMarkdown(z: Zusammenfassung): string {
  const zeilen = [
    `| Variante | pass@1 | Anteil pass^${z.k} | Tool-Aufrufe (Median) | Tokens (Median) | Kosten USD (Mittel) | Scope verletzt | Infrastrukturfehler |`,
    "|---|---|---|---|---|---|---|---|",
    ...z.varianten.map((v) =>
      `| ${v.variante} | ${f(v.aufgaben.length ? v.passAt1 : null)} | ${f(v.aufgaben.length ? v.anteilPassHochK : null)} | ${v.toolAufrufeMedian === null && v.toolAufrufeNichtGezaehlt > 0 ? "nicht gezählt" : f(v.toolAufrufeMedian, 1)} | ${f(v.tokensMedian, 0)} | ${f(v.kostenUsdMittel, 4)} | ${v.scopeVerletzungen} | ${v.infrastrukturFehler} |`),
  ];
  if (z.paar) {
    // Standardfehler 0 heißt nur, dass alle Differenzen gleich waren, nicht, dass keine Unsicherheit bleibt.
    const mitIntervall = (wert: number, se: number | null, iv: Intervall | null, stellen: number): string =>
      se === 0
        ? `${f(wert, stellen)} ± ${f(se, stellen)} (alle Differenzen gleich; das ist keine Gewissheit, ein Intervall ist so nicht aussagekräftig)`
        : `${f(wert, stellen)} ± ${f(se, stellen)}${iv === null ? "" : ` (95-%-Intervall ${f(iv[0], stellen)} bis ${f(iv[1], stellen)})`}`;
    const tools = z.paar.differenzToolAufrufe === null
      ? "nicht gezählt"
      : mitIntervall(z.paar.differenzToolAufrufe, z.paar.standardfehlerToolAufrufe, z.paar.intervallToolAufrufe, 1);
    zeilen.push(
      "",
      `Gepaart über ${z.paar.aufgaben} Aufgaben (zweite minus erste Variante, Mittel ± Standardfehler): pass@1 ${mitIntervall(z.paar.differenzPassAt1, z.paar.standardfehlerPassAt1, z.paar.intervallPassAt1, 2)}, Tool-Aufrufe ${tools}.`,
    );
  }
  for (const v of z.varianten) {
    if (v.toolAufrufeNichtGezaehlt > 0) {
      zeilen.push("", `${v.variante}: Tool-Aufrufe in ${v.toolAufrufeNichtGezaehlt} Trials nicht gezählt (Transkriptformat unbekannt); keine Differenz berechnet.`);
    }
    if (v.unvollstaendig.length > 0) {
      zeilen.push("", `${v.variante}: weniger als ${z.k} gültige Trials bei ${v.unvollstaendig.join(", ")}; pass^${z.k} dort nicht vollständig.`);
    }
  }
  if (z.aufgabenOhneErfolg.length > 0) {
    zeilen.push("", `In keiner Variante bestanden, Aufgabe und Grader prüfen: ${z.aufgabenOhneErfolg.join(", ")}`);
  }
  return zeilen.join("\n");
}
