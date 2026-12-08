// Prüfung zur Übung in Kapitel 2 (kryptische Fassung); erst nach dem Lauf kopieren.
// Rest-Cent-Regel: „Überzählige Cents werden einzeln verteilt,
// beginnend bei der ersten Person.“
import { test } from "node:test";
import assert from "node:assert/strict";
import { calc } from "../src/calc.ts";

test("100,00 Euro mit 10 % Trinkgeld auf drei Personen: 36,67 / 36,67 / 36,66", () => {
  assert.deepEqual(calc(10000, 10, 3), [3667, 3667, 3666]);
});

test("ein Cent Rest: 10,00 Euro ohne Trinkgeld auf drei Personen: 3,34 / 3,33 / 3,33", () => {
  assert.deepEqual(calc(1000, 0, 3), [334, 333, 333]);
});

test("die Anteile ergeben zusammen den Gesamtbetrag", () => {
  const anteile = calc(10000, 10, 3);
  assert.equal(anteile.reduce((summe, anteil) => summe + anteil, 0), 11000);
});

test("0 Personen werden abgelehnt", () => {
  assert.throws(() => calc(10000, 10, 0), Error);
});
