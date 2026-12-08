// Negativbeispiel: ein roter Test mit der Markierung todo.
// Er läuft und scheitert, und trotzdem endet der Lauf mit Exit-Code 0.
import { test } from "node:test";
import assert from "node:assert/strict";

test("100,00 Euro auf 3 Personen", { todo: true }, () => {
  const anteile = [3333, 3333, 3333]; // falsch: zusammen 9.999 Cent
  assert.deepEqual(anteile, [3334, 3333, 3333]);
});
