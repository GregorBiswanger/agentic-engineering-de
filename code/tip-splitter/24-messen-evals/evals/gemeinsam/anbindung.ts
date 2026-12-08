// Anbindung der Grader an Deinen Tip Splitter, wie bei den Akzeptanztests
// (code/tip-splitter/akzeptanztests/README.md). Der Runner kopiert diese Datei
// nach dem Lauf des Agenten nach .eval-grader/gemeinsam/ im Trial-Verzeichnis;
// Importe aus Deinem Projekt beginnen deshalb mit "../../".
// Eingabe und Ausgabe in Euro; eine abgelehnte Eingabe wirft einen Fehler.
// Beispiel, Namen anpassen:
//   import { splitBill } from "../../src/split.ts";
//   const r = splitBill({ amount: rechnungsbetrag, tipPercent: trinkgeldProzent, people: personen });
//   return { gesamtbetrag: rechnungsbetrag + r.totalTip, trinkgeld: r.totalTip, anteile: r.perPerson };
export type Ergebnis = {
  gesamtbetrag: number;
  trinkgeld: number;
  anteile: number[];
};

export class NichtAngebunden extends Error {}

export function aufteilen(rechnungsbetrag: number, trinkgeldProzent: number, personen: number): Ergebnis {
  throw new NichtAngebunden(
    `Grader noch nicht angebunden: aufteilen(${rechnungsbetrag}, ${trinkgeldProzent}, ${personen})`,
  );
}
