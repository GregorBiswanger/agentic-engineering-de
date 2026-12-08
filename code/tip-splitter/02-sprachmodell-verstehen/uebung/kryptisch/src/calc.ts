// Negativbeispiel: kryptische Bezeichner (Begleitcode Kapitel 2)
// Enthält absichtlich den Fehler aus dem Ticket; `tail -n +3` entfernt diese zwei Zeilen.
export function calc(a: number, p: number, n: number): number[] {
  if (!Number.isInteger(n) || n < 1) {
    throw new Error("invalid n");
  }
  const t = a + tp(a, p);
  const b = Math.floor(t / n);
  const r = t - b * n;
  const s = new Array<number>(n).fill(b);
  return dist(s, r);
}

export function tp(a: number, p: number): number {
  return Math.round((a * p) / 100);
}

export function dist(s: number[], r: number): number[] {
  return s.map((x, i) => (i === 0 ? x + r : x));
}
