// Beispieltest: zeigt nur, dass Test-Runner und TypeScript
// zusammenarbeiten. Er prüft keine Fachlichkeit des Tip Splitter.
import { test } from "node:test";
import assert from "node:assert/strict";

test("der Test-Runner läuft", () => {
  assert.equal(1 + 1, 2);
});
