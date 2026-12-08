// Dieselbe Umrechnung als Kommandozeilenprogramm, zum Vergleich von CLI
// und MCP-Server. Aufruf: node src/kurs.ts <betragCent> <zielwaehrung>
import { ladeKurse, rechneUm } from "./kurse.ts";

const HILFE =
  "Aufruf: node src/kurs.ts <betragCent> <zielwaehrung>\n" +
  "Rechnet einen Euro-Betrag in Cent mit dem EZB-Referenzkurs um, etwa\n" +
  "  node src/kurs.ts 5500 USD\n" +
  "Die Kursdatei (XML-Format der EZB) nennt die Umgebungsvariable KURSE_DATEI.\n";

const [betrag, waehrung] = process.argv.slice(2);
if (betrag === undefined || betrag === "--help" || waehrung === undefined) {
  process.stdout.write(HILFE);
  process.exit(betrag === "--help" ? 0 : 2);
}
const pfad = process.env["KURSE_DATEI"];
if (pfad === undefined || pfad === "") {
  process.stderr.write("KURSE_DATEI fehlt.\n");
  process.exit(2);
}
const ergebnis = rechneUm(ladeKurse(pfad), Number(betrag), waehrung);
if (ergebnis.ok) {
  process.stdout.write(`${ergebnis.text}\n`);
} else {
  process.stderr.write(`${ergebnis.fehler}\n`);
  process.exit(1);
}
