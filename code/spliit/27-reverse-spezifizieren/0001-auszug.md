## Geschäftsregeln

- **BR-01** Hat eine Ausgabe mindestens eine ausgewählte Person und ist die Summe der Werte nicht
  0, dann ist jeder Anteil ein ganzer Betrag in Cent, und alle Anteile ergeben zusammen genau den
  Ausgabenbetrag.

## Akzeptanzkriterien

- **AC-004** Wenn bei mehreren Personen gleich viel weggefallen ist, soll das System den übrigen
  Cent für dieselbe Ausgabe immer derselben Person geben; über verschiedene Ausgaben mit gleichem
  Betrag und gleichen Personen hinweg soll er nicht immer an dieselbe Person gehen.

## Technical Reference

- Kern: `src/lib/shares.ts` › `getExpenseShares`, `getParticipantShare`
