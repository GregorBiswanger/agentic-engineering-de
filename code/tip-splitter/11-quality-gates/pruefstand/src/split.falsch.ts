// Prüfstand für Kapitel 11, nicht Teil des Tip Splitter: eine absichtlich
// falsche Aufteilung (jede Person zahlt den abgerundeten Durchschnitt).
export function teileCent(betragInCent: number, personen: number): number[] {
  const anteil = Math.floor(betragInCent / personen);
  return Array.from({ length: personen }, () => anteil);
}
