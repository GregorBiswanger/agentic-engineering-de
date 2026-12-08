import { test } from "node:test";
import assert from "node:assert/strict";
import { teileCent } from "../src/split.ts";

test("100,00 Euro auf 3 Personen: Summe genau", () => {
  const anteile = teileCent(10000, 3);
  assert.deepEqual(anteile, [3334, 3333, 3333]);
  assert.equal(anteile.reduce((summe, anteil) => summe + anteil, 0), 10000);
});
