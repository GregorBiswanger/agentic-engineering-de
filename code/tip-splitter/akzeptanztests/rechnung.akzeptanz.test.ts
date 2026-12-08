// Unabhängige Akzeptanztests des Tip Splitter: Rechnung samt Trinkgeld aufteilen.
// Prüffälle aus dem Handout des Autors (Schritt 2.2, 3.5 und Teil 4) und aus Kapitel 1.
// Rest-Cent-Regel: Überzählige Cents werden einzeln verteilt, beginnend bei der ersten Person.
// Anpassen darfst Du nur den Abschnitt „Anbindung“; die Prüffälle bleiben unverändert.
// Solange die Anbindung fehlt, schlägt jeder Test fehl.
import { describe, test } from "node:test";
import assert from "node:assert/strict";

// ---------------------------------------------------------------------------
// Anbindung: Hier rufst Du Deine Implementierung auf.
// Eingabe und Ausgabe in Euro. Eine abgelehnte Eingabe meldet die Funktion,
// indem sie einen Fehler wirft (Kapitel 1: Fehlermeldung, kein Ergebnis,
// kein Absturz).
// Beispiel, Namen anpassen:
//   import { splitBill } from "../src/split.ts";
//   const r = splitBill({ amount: rechnungsbetrag, tipPercent: trinkgeldProzent, people: personen });
//   return { gesamtbetrag: rechnungsbetrag + r.totalTip, trinkgeld: r.totalTip, anteile: r.perPerson };
// ---------------------------------------------------------------------------
type Ergebnis = {
  gesamtbetrag: number;
  trinkgeld: number;
  anteile: number[];
};

class NichtAngebunden extends Error {}

function aufteilen(rechnungsbetrag: number, trinkgeldProzent: number, personen: number): Ergebnis {
  throw new NichtAngebunden(
    `Akzeptanztests noch nicht angebunden: aufteilen(${rechnungsbetrag}, ${trinkgeldProzent}, ${personen})`,
  );
}
// --------------------------- Ende der Anbindung ----------------------------

const inCent = (euro: number): number => Math.round(euro * 100);

function pruefeErgebnis(
  eingabe: [number, number, number],
  erwartet: { gesamtbetrag: number; trinkgeld: number; anteile: number[] },
): void {
  const ergebnis = aufteilen(...eingabe);
  assert.equal(inCent(ergebnis.gesamtbetrag), inCent(erwartet.gesamtbetrag), "Gesamtbetrag");
  assert.equal(inCent(ergebnis.trinkgeld), inCent(erwartet.trinkgeld), "Trinkgeld");
  assert.deepEqual(ergebnis.anteile.map(inCent), erwartet.anteile.map(inCent), "Anteile");
  for (const anteil of ergebnis.anteile) {
    assert.ok(Math.abs(anteil * 100 - inCent(anteil)) < 1e-6, `Anteil ${anteil} hat mehr als zwei Nachkommastellen`);
  }
  const summe = ergebnis.anteile.reduce((a, b) => a + inCent(b), 0);
  assert.equal(summe, inCent(erwartet.gesamtbetrag), "Summe der Anteile");
}

// Eine Ablehnung zählt nur, wenn die Implementierung gezielt ablehnt: Der gültige
// Gegenfall, der sich nur im ungültigen Wert unterscheidet, muss das richtige
// Ergebnis liefern. Ein Platzhalter, der jede Eingabe ablehnt, besteht deshalb nicht.
// Die Ablehnung selbst ist ein Fehler mit Meldung (Kapitel 1: Fehlermeldung, kein Ergebnis).
type Gegenfall = {
  eingabe: [number, number, number];
  gesamtbetrag: number;
  trinkgeld: number;
  anteile: number[];
};

function pruefeAblehnung(eingabe: [number, number, number], gegenfall: Gegenfall): void {
  pruefeErgebnis(gegenfall.eingabe, gegenfall);
  assert.throws(
    () => aufteilen(...eingabe),
    (fehler: unknown) =>
      !(fehler instanceof NichtAngebunden) &&
      fehler instanceof Error &&
      fehler.message.trim() !== "",
    "Die Eingabe muss mit einer Fehlermeldung abgelehnt werden",
  );
}

// Gültige Gegenfälle: unterscheiden sich vom abgelehnten Fall nur im ungültigen Wert.
const gegenfall100Euro2Personen: Gegenfall = {
  eingabe: [100, 10, 2],
  gesamtbetrag: 110,
  trinkgeld: 10,
  anteile: [55, 55],
};
const gegenfall100Euro3Personen: Gegenfall = {
  eingabe: [100, 10, 3],
  gesamtbetrag: 110,
  trinkgeld: 10,
  anteile: [36.67, 36.67, 36.66],
};
const gegenfall50Euro2Personen: Gegenfall = {
  eingabe: [50, 10, 2],
  gesamtbetrag: 55,
  trinkgeld: 5,
  anteile: [27.5, 27.5],
};

describe("Rechnung aufteilen", () => {
  test("100,00 Euro, 10 %, 3 Personen: 36,67 / 36,67 / 36,66, zwei Cent Rest einzeln verteilt (Handout 3.5, Kapitel 1 Prüffall 1)", () => {
    pruefeErgebnis([100, 10, 3], { gesamtbetrag: 110, trinkgeld: 10, anteile: [36.67, 36.67, 36.66] });
  });

  test("50,00 Euro, 0 %, 2 Personen: 25,00 / 25,00 (Handout Teil 4, Kapitel 1 Prüffall 2)", () => {
    pruefeErgebnis([50, 0, 2], { gesamtbetrag: 50, trinkgeld: 0, anteile: [25, 25] });
  });

  test("100,00 Euro, 0 %, 3 Personen: Summe genau 100,00 (Handout Teil 4)", () => {
    pruefeErgebnis([100, 0, 3], { gesamtbetrag: 100, trinkgeld: 0, anteile: [33.34, 33.33, 33.33] });
  });

  test("Rechnungsbetrag 0 ist erlaubt und ergibt 0 pro Person (Handout 2.2)", () => {
    pruefeErgebnis([0, 10, 2], { gesamtbetrag: 0, trinkgeld: 0, anteile: [0, 0] });
  });

  test("negativer Trinkgeldsatz wird abgelehnt: 100,00 Euro, −100 %, 2 Personen (Kapitel 1 Prüffall 3)", () => {
    pruefeAblehnung([100, -100, 2], gegenfall100Euro2Personen);
  });

  test("0 Personen werden abgelehnt: 100,00 Euro, 10 %, 0 Personen (Kapitel 1 Prüffall 4)", () => {
    pruefeAblehnung([100, 10, 0], gegenfall100Euro3Personen);
  });

  test("0 Personen werden abgelehnt: 50,00 Euro, 10 %, 0 Personen (Handout Teil 4)", () => {
    pruefeAblehnung([50, 10, 0], gegenfall50Euro2Personen);
  });

  test("weniger als 0 Personen werden abgelehnt: 50,00 Euro, 10 %, −1 Person (Handout 2.2)", () => {
    pruefeAblehnung([50, 10, -1], gegenfall50Euro2Personen);
  });

  test("negativer Rechnungsbetrag wird abgelehnt: −50,00 Euro, 10 %, 2 Personen (Kapitel 1 Checkliste)", () => {
    pruefeAblehnung([-50, 10, 2], gegenfall50Euro2Personen);
  });
});
