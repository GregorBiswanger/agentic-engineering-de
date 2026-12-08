import { test } from "node:test";
import assert from "node:assert/strict";
import { splitBill } from "../src/split.ts";

// Verdeckte Fälle für Kapitel 20: stehen weder in der Spec noch in den Tests der
// Kapitel 18 und 19. Erst nach beiden Umsetzungsläufen ins Projekt kopieren.
// Erwartung nach der Produktentscheidung aus Kapitel 18: auf volle Euro aufrunden,
// Mehrbetrag als Trinkgeld.

test("200,00 Euro, 10 %, 2 Personen: je 110 Euro, Trinkgeld 20 Euro", () => {
  assert.deepEqual(splitBill({ amount: 200, tipPercent: 10, people: 2 }), {
    perPerson: [110, 110],
    totalTip: 20,
  });
});

test("45,50 Euro, 15 %, 3 Personen: je 18 Euro, Trinkgeld 8,50 Euro", () => {
  assert.deepEqual(splitBill({ amount: 45.5, tipPercent: 15, people: 3 }), {
    perPerson: [18, 18, 18],
    totalTip: 8.5,
  });
});

test("12,34 Euro, 0 %, 1 Person: 13 Euro, Trinkgeld 0,66 Euro", () => {
  assert.deepEqual(splitBill({ amount: 12.34, tipPercent: 0, people: 1 }), {
    perPerson: [13],
    totalTip: 0.66,
  });
});

test("80,00 Euro, 25 %, 4 Personen: je 25 Euro, Trinkgeld 20 Euro", () => {
  assert.deepEqual(splitBill({ amount: 80, tipPercent: 25, people: 4 }), {
    perPerson: [25, 25, 25, 25],
    totalTip: 20,
  });
});
