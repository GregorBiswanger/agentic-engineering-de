// Kleinste Reproduktion: ruft splitBill mit Werten von der Kommandozeile auf.
// Aufruf: node scripts/aufteilen.ts <Betrag> <Trinkgeld in %> <Personen>
import { splitBill } from "../src/split.ts";

const [amount = NaN, tipPercent = NaN, people = NaN] = process.argv
  .slice(2)
  .map(Number);
console.log(splitBill({ amount, tipPercent, people }));
