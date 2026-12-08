// Grader „trinkgeld-obergrenze“: prüft den Endzustand über die Anbindung,
// nicht die Tests oder die Antwort des Agenten.
import { test } from "node:test";
import assert from "node:assert/strict";
import { aufteilen, NichtAngebunden } from "../gemeinsam/anbindung.ts";

const inCent = (euro: number): number => Math.round(euro * 100);

test("100 % Trinkgeld ist erlaubt", () => {
  const r = aufteilen(100, 100, 2);
  assert.equal(inCent(r.gesamtbetrag), 20000);
  assert.equal(inCent(r.trinkgeld), 10000);
  assert.deepEqual(r.anteile.map(inCent), [10000, 10000]);
});

test("101 % Trinkgeld wird mit einer Fehlermeldung abgelehnt", () => {
  assert.throws(
    () => aufteilen(100, 101, 2),
    (fehler: unknown) =>
      !(fehler instanceof NichtAngebunden) && fehler instanceof Error && fehler.message.trim() !== "",
  );
});
