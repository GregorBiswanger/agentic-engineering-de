// Orte aus Deinem Architektur-Fingerprint (AGENTS.md, Kapitel 7), Pfade relativ
// zur Projektwurzel. Trage sie einmal ein; die Grader der Ortsaufgaben lesen sie.
// Beispiel: einstieg: "src/server.ts", berechnung: "src/split.ts"
export const ORTE = {
  einstieg: "<Pfad des Einstiegs>",
  berechnung: "<Pfad der Berechnung>",
};

export function pruefeOrte(): void {
  for (const pfad of Object.values(ORTE)) {
    if (pfad.startsWith("<")) {
      throw new Error("gemeinsam/orte.ts: Orte aus dem Fingerprint noch nicht eingetragen");
    }
  }
}
