import { test } from "node:test";
import { splitBill } from "../src/split.ts";

// Referenz: Ergebnisse ausgewählter Eingaben als lesbare Zeilen. Die Datei
// test/referenz.txt gehört ins Repository; ein Mensch prüft und gibt sie frei.
const eingaben = [
  { amount: 100, tipPercent: 10, people: 3 },
  { amount: 100, tipPercent: 10, people: 2 },
  { amount: 19.99, tipPercent: 10, people: 1 },
  { amount: 9.01, tipPercent: 11, people: 1 },
  { amount: 50, tipPercent: 0, people: 2 },
];

test("Referenz: Ergebnisse ausgewählter Eingaben bleiben unverändert", (t) => {
  const zeilen = eingaben.map((e) => {
    const r = splitBill(e);
    return `Betrag ${e.amount}, Trinkgeld ${e.tipPercent} %, Personen ${e.people} -> Anteile ${r.perPerson.join(" / ")}, Trinkgeld ${r.totalTip}`;
  });
  t.assert.fileSnapshot(zeilen.join("\n") + "\n", "test/referenz.txt", {
    serializers: [(wert: string) => wert],
  });
});
