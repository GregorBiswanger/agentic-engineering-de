import { test } from "node:test";
import assert from "node:assert/strict";
import { splitBill } from "../src/split.ts";

// Tests von Iteration 2 im Prüfstand: Aufrunden auf volle Euro, Mehrbetrag als
// Trinkgeld (Kapitel 18). Keiner der Fälle ergibt einen Anteil, der genau auf
// einen vollen Euro fällt.
test("100,00 Euro, 10 %, 3 Personen: je 37 Euro, Trinkgeld 11 Euro", () => {
  assert.deepEqual(splitBill({ amount: 100, tipPercent: 10, people: 3 }), {
    perPerson: [37, 37, 37],
    totalTip: 11,
  });
});

test("100,00 Euro, 0 %, 3 Personen: je 34 Euro, Trinkgeld 2 Euro", () => {
  assert.deepEqual(splitBill({ amount: 100, tipPercent: 0, people: 3 }), {
    perPerson: [34, 34, 34],
    totalTip: 2,
  });
});

test("50,00 Euro, 10 %, 2 Personen: je 28 Euro, Trinkgeld 6 Euro", () => {
  assert.deepEqual(splitBill({ amount: 50, tipPercent: 10, people: 2 }), {
    perPerson: [28, 28],
    totalTip: 6,
  });
});

test("0 Personen werden mit Fehlermeldung abgelehnt", () => {
  assert.throws(() => splitBill({ amount: 100, tipPercent: 10, people: 0 }), /mindestens 1/);
});
