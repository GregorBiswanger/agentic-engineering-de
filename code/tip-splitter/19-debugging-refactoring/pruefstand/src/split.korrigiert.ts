// Prüfstand für Kapitel 19, nicht Teil des Tip Splitter.
// Korrektur an der Ursache: Rechnung und Trinkgeld in ganzen Cent.
export type SplitInput = { amount: number; tipPercent: number; people: number };
export type SplitResult = { perPerson: number[]; totalTip: number };

export function splitBill({ amount, tipPercent, people }: SplitInput): SplitResult {
  if (!Number.isInteger(people) || people <= 0) {
    throw new Error("Die Anzahl der Personen muss mindestens 1 sein.");
  }
  if (tipPercent < 0) throw new Error("Das Trinkgeld darf nicht negativ sein.");
  if (amount < 0) throw new Error("Der Rechnungsbetrag darf nicht negativ sein.");

  const amountCents = Math.round(amount * 100);
  // Erst das Trinkgeld auf ganze Cent runden, dann den Anteil aufrunden.
  const tipCents = Math.round((amountCents * tipPercent) / 100);
  const totalCents = amountCents + tipCents;
  const share = Math.ceil(totalCents / (people * 100));
  return {
    perPerson: Array.from({ length: people }, () => share),
    totalTip: (share * people * 100 - amountCents) / 100,
  };
}
