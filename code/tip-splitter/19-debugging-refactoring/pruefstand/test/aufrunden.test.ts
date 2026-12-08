import { test } from "node:test";
import assert from "node:assert/strict";
import { splitBill } from "../src/split.ts";

// Gemeldeter Fehler: 100 Euro plus 10 % auf zwei Personen ergibt 56 statt 55.
test("100,00 Euro, 10 %, 2 Personen: je 55 Euro, Trinkgeld 10 Euro", () => {
  assert.deepEqual(splitBill({ amount: 100, tipPercent: 10, people: 2 }), {
    perPerson: [55, 55],
    totalTip: 10,
  });
});

// Vorhersage der Hypothese „Rechnung in Euro-Gleitkommazahlen“.
test("19,99 Euro, 10 %, 1 Person: 22 Euro, Trinkgeld 2,01 Euro", () => {
  assert.deepEqual(splitBill({ amount: 19.99, tipPercent: 10, people: 1 }), {
    perPerson: [22],
    totalTip: 2.01,
  });
});
