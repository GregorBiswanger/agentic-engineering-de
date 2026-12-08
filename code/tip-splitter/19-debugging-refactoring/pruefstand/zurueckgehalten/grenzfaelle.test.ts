import { test } from "node:test";
import assert from "node:assert/strict";
import { splitBill } from "../src/split.ts";

// Zurückgehaltene Fälle: Eingaben und Erwartungen werden dem Agenten vor der
// Umsetzung nicht genannt, und diese Datei liegt außerhalb seines Projekts.
// Die Erwartungen folgen der Spec und nicht der Implementierung: Geldbeträge
// nur in ganzen Cent (Constitution, Kapitel 7); ein Gesamtbetrag, der bereits
// auf einen vollen Euro fällt, bleibt beim Aufrunden unverändert (Kapitel 18).

// Rundungsgrenze: 11 % von 9,01 Euro sind 0,9911 Euro. Als Geldbetrag zählt
// das Trinkgeld 0,99 Euro, der Gesamtbetrag ist 10,00 Euro, also zahlt die
// Person 10 Euro. Ohne Zwischenrundung ergäben sich 10,0011 Euro, also 11 Euro.
test("9,01 Euro, 11 %, 1 Person: Trinkgeld 0,99 Euro, Anteil 10 Euro", () => {
  assert.deepEqual(splitBill({ amount: 9.01, tipPercent: 11, people: 1 }), {
    perPerson: [10],
    totalTip: 0.99,
  });
});

// Gegenfall mit anderen Beträgen: 90 Euro plus 9 Euro Trinkgeld sind 99 Euro,
// durch drei genau 33 Euro. Ein Anteil, der genau auf einen vollen Euro fällt,
// wird nicht aufgerundet.
test("90,00 Euro, 10 %, 3 Personen: je 33 Euro, Trinkgeld 9 Euro", () => {
  assert.deepEqual(splitBill({ amount: 90, tipPercent: 10, people: 3 }), {
    perPerson: [33, 33, 33],
    totalTip: 9,
  });
});
