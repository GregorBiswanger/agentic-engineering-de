## Geschäftsregeln

- **BR-01** Gesamtbetrag = Rechnungsbetrag + Trinkgeld. Überall, wo Spliit heute den Betrag einer
  Ausgabe verwendet (Salden, Betrag in der Ausgabenliste, Statistik, Betragsspalte im Export),
  gilt der Gesamtbetrag.
- **BR-02** Das Trinkgeld wird nach derselben Aufteilungsart, denselben ausgewählten Personen und
  denselben Werten aufgeteilt wie die Rechnung. Aufgeteilt wird der **Gesamtbetrag** in einem
  Schritt. BR-01 aus Baseline 0001 gilt dann für den Gesamtbetrag: Jeder Anteil ist ein ganzer
  Cent-Betrag, und alle Anteile ergeben zusammen genau den Gesamtbetrag.

## Akzeptanzkriterien

- **AC-004** Das System soll den Gesamtbetrag nach derselben Aufteilungsart, denselben
  ausgewählten Personen und denselben Werten aufteilen wie die Rechnung. Jeder Anteil soll ein
  ganzer Cent-Betrag sein, und alle Anteile sollen zusammen genau den Gesamtbetrag ergeben.
  - *Beispiel (gleichmäßig):* 50,00 € + 5,00 € auf zwei Personen ergeben je 27,50 €. 50,00 € +
    5,00 € auf drei Personen ergeben zweimal 18,33 € und einmal 18,34 €.
