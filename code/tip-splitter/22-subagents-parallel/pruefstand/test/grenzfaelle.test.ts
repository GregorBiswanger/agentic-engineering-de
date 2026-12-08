// Stellvertreter für das Ergebnis von Auftrag A (Kapitel 22), nicht Teil des Tip Splitter.
// Beide Fälle hängen weder von der Regel für überzählige Cents noch vom Aufrunden ab.
import { test } from "node:test";
import assert from "node:assert/strict";
import { splitBill } from "../src/split.ts";

test("0,00 Euro, 10 %, 3 Personen: je 0 Euro, Trinkgeld 0 Euro", () => {
  assert.deepEqual(splitBill({ amount: 0, tipPercent: 10, people: 3 }), {
    perPerson: [0, 0, 0],
    totalTip: 0,
  });
});

test("90,00 Euro, 0 %, 3 Personen: je 30 Euro, Trinkgeld 0 Euro", () => {
  assert.deepEqual(splitBill({ amount: 90, tipPercent: 0, people: 3 }), {
    perPerson: [30, 30, 30],
    totalTip: 0,
  });
});
