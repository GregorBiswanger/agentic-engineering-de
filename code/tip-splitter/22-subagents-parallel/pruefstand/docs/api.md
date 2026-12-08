<!-- Stellvertreter für das Ergebnis von Auftrag B (Kapitel 22), nicht Teil des Tip Splitter. -->
# Schnittstelle

`splitBill({ amount, tipPercent, people })` in `src/split.ts` liefert `{ perPerson, totalTip }`.

- `amount`: Rechnungsbetrag in Euro, nicht negativ
- `tipPercent`: Trinkgeld in Prozent, nicht negativ; 0 ist erlaubt
- `people`: Anzahl der Personen, ganze Zahl ab 1

Ungültige Eingaben führen zu einer Fehlermeldung, nicht zu einer Berechnung.
