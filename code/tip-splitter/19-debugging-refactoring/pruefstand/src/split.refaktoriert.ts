// Prüfstand für Kapitel 19, nicht Teil des Tip Splitter.
// Refactoring der Korrektur: gleiches Verhalten, Rechenschritte als Funktionen.
export type SplitInput = { amount: number; tipPercent: number; people: number };
export type SplitResult = { perPerson: number[]; totalTip: number };

export function splitBill({ amount, tipPercent, people }: SplitInput): SplitResult {
  validate(amount, tipPercent, people);
  const amountCents = toCents(amount);
  const totalCents = amountCents + tipCents(amountCents, tipPercent);
  const share = wholeEuroShare(totalCents, people);
  return {
    perPerson: Array.from({ length: people }, () => share),
    totalTip: (share * people * 100 - amountCents) / 100,
  };
}

function validate(amount: number, tipPercent: number, people: number): void {
  if (!Number.isInteger(people) || people <= 0) {
    throw new Error("Die Anzahl der Personen muss mindestens 1 sein.");
  }
  if (tipPercent < 0) throw new Error("Das Trinkgeld darf nicht negativ sein.");
  if (amount < 0) throw new Error("Der Rechnungsbetrag darf nicht negativ sein.");
}

// Eingaben kommen in Euro; ab hier sind die Zwischenwerte ganze Zahlen in Cent.
function toCents(euro: number): number {
  return Math.round(euro * 100);
}

// Das Trinkgeld wird zuerst auf ganze Cent gerundet (Constitution: Geldbeträge in ganzen Cent).
function tipCents(amountCents: number, tipPercent: number): number {
  return Math.round((amountCents * tipPercent) / 100);
}

// Division zweier ganzer Zahlen: Ein Anteil, der genau auf einen vollen Euro
// fällt, bleibt vor dem Aufrunden ohne Gleitkommarest.
function wholeEuroShare(totalCents: number, people: number): number {
  return Math.ceil(totalCents / (people * 100));
}
