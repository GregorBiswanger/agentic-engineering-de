// Prüfstand für Kapitel 19, nicht Teil des Tip Splitter.
// Negativbeispiel: überdeckt das Symptom mit einem Abzug, die Ursache bleibt.
export type SplitInput = { amount: number; tipPercent: number; people: number };
export type SplitResult = { perPerson: number[]; totalTip: number };

export function splitBill({ amount, tipPercent, people }: SplitInput): SplitResult {
  if (!Number.isInteger(people) || people <= 0) {
    throw new Error("Die Anzahl der Personen muss mindestens 1 sein.");
  }
  if (tipPercent < 0) throw new Error("Das Trinkgeld darf nicht negativ sein.");
  if (amount < 0) throw new Error("Der Rechnungsbetrag darf nicht negativ sein.");

  const total = amount * (1 + tipPercent / 100);
  const share = Math.ceil(total / people - 1e-9);
  return {
    perPerson: Array.from({ length: people }, () => share),
    totalTip: share * people - amount,
  };
}
