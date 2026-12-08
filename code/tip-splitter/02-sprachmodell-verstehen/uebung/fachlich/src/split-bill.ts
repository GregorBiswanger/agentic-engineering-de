// Begleitcode Kapitel 2, Übung „Service-Ticket“: fachliche Bezeichner.
// Enthält absichtlich den Fehler aus dem Ticket; `tail -n +3` entfernt diese zwei Zeilen.
export function splitBill(
  billCents: number,
  tipPercent: number,
  people: number,
): number[] {
  if (!Number.isInteger(people) || people < 1) {
    throw new Error("The number of people must be at least 1.");
  }
  const totalCents = billCents + calculateTipCents(billCents, tipPercent);
  const baseShareCents = Math.floor(totalCents / people);
  const remainderCents = totalCents - baseShareCents * people;
  const shareCents = new Array<number>(people).fill(baseShareCents);
  return distributeRemainderCents(shareCents, remainderCents);
}

export function calculateTipCents(
  billCents: number,
  tipPercent: number,
): number {
  return Math.round((billCents * tipPercent) / 100);
}

export function distributeRemainderCents(
  shareCents: number[],
  remainderCents: number,
): number[] {
  return shareCents.map((shareCent, person) =>
    person === 0 ? shareCent + remainderCents : shareCent,
  );
}
