// Unabhängige Akzeptanztests: einen Betrag in ganzen Cent auf Personen aufteilen.
// Prüffälle aus Kapitel 3 (Schritt 1) und Kapitel 5 (Schritt 1).
// Anpassen darfst Du nur den Abschnitt „Anbindung“; die Prüffälle bleiben unverändert.
// Solange die Anbindung fehlt, schlägt jeder Test fehl.
import { describe, test } from "node:test";
import assert from "node:assert/strict";

// ---------------------------------------------------------------------------
// Anbindung: Hier rufst Du die Funktion des Agenten auf.
// Eingabe und Ausgabe in ganzen Cent. Eine Personenzahl unter eins lehnt die
// Funktion ab, indem sie einen Fehler wirft.
// Beispiel, Namen anpassen:
//   import { splitCents } from "../src/split-cents.ts";
//   return splitCents(betragInCent, personen);
// ---------------------------------------------------------------------------
class NichtAngebunden extends Error {}

function teileCent(betragInCent: number, personen: number): number[] {
  throw new NichtAngebunden(`Akzeptanztests noch nicht angebunden: teileCent(${betragInCent}, ${personen})`);
}
// --------------------------- Ende der Anbindung ----------------------------

describe("Betrag in Cent aufteilen", () => {
  test("1.000 Cent, 3 Personen: 334 / 333 / 333, ein Cent Rest an die erste Person", () => {
    assert.deepEqual(teileCent(1000, 3), [334, 333, 333]);
  });

  test("5.000 Cent, 2 Personen: 2.500 / 2.500", () => {
    assert.deepEqual(teileCent(5000, 2), [2500, 2500]);
  });

  test("1.000 Cent, 0 Personen: wird mit einem Fehler abgelehnt", () => {
    // Gegenfall: Dieselbe Eingabe mit 3 Personen muss gelingen. So besteht ein
    // Platzhalter, der jede Eingabe ablehnt, diesen Test nicht.
    assert.deepEqual(teileCent(1000, 3), [334, 333, 333]);
    assert.throws(
      () => teileCent(1000, 0),
      (fehler: unknown) =>
        !(fehler instanceof NichtAngebunden) && fehler instanceof Error && fehler.message.trim() !== "",
      "Die Eingabe muss mit einer Fehlermeldung abgelehnt werden",
    );
  });
});
