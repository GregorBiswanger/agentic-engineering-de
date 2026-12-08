// Prüfstand für Kapitel 11, nicht Teil des Tip Splitter: eine richtige
// Aufteilung nach der Rest-Cent-Regel („Überzählige Cents werden einzeln
// verteilt, beginnend bei der ersten Person.“).
export function teileCent(betragInCent: number, personen: number): number[] {
  const anteil = Math.floor(betragInCent / personen);
  const rest = betragInCent - anteil * personen;
  return Array.from({ length: personen }, (_, i) =>
    i < rest ? anteil + 1 : anteil,
  );
}
