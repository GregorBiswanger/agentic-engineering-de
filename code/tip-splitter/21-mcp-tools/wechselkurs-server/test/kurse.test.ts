// Tests des fachlichen Kerns mit den fiktiven Testkursen.
import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { ladeKurse, leseKurse, rechneUm } from "../src/kurse.ts";

const DATEI = fileURLToPath(new URL("../testdaten/ezb-testkurse.xml", import.meta.url));
const kurse = ladeKurse(DATEI);

test("liest Kursdatum und Kurse aus der Datei im EZB-Format", () => {
  assert.equal(kurse.datum, "2026-11-27");
  assert.equal(kurse.kurse.get("USD"), 1.1);
  assert.equal(kurse.kurse.size, 4);
});

test("rechnet 55,00 Euro in US-Dollar um und nennt Kurs und Datum", () => {
  const ergebnis = rechneUm(kurse, 5500, "USD");
  assert.deepEqual(ergebnis, {
    ok: true,
    text:
      "55.00 EUR = 60.50 USD (Referenzkurs 1.1 vom 2026-11-27). " +
      "Referenzkurse dienen nur der Information, nicht für Zahlungen.",
  });
});

test("Yen ohne Nachkommastellen", () => {
  const ergebnis = rechneUm(kurse, 5500, "JPY");
  assert.equal(ergebnis.ok && ergebnis.text.startsWith("55.00 EUR = 8800 JPY"), true);
});

test("unbekannte Währung: Fehler nennt die verfügbaren Codes", () => {
  assert.deepEqual(rechneUm(kurse, 5500, "XYZ"), {
    ok: false,
    fehler: "Für XYZ gibt es keinen Referenzkurs. Verfügbar: CHF, GBP, JPY, USD.",
  });
});

test("Betrag als Euro mit Komma oder negativ wird abgelehnt", () => {
  assert.equal(rechneUm(kurse, 55.5, "USD").ok, false);
  assert.equal(rechneUm(kurse, -100, "USD").ok, false);
  assert.equal(rechneUm(kurse, "5500", "USD").ok, false);
});

test("Zielwährung Euro und Kleinschreibung werden abgelehnt", () => {
  assert.equal(rechneUm(kurse, 5500, "EUR").ok, false);
  assert.equal(rechneUm(kurse, 5500, "usd").ok, false);
});

test("Datei ohne Kursdatum wird nicht still akzeptiert", () => {
  assert.throws(() => leseKurse("<Cube currency='USD' rate='1.1'/>"), /Kursdatum/);
});
