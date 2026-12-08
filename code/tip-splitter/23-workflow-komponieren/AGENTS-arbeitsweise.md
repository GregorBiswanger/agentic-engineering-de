## Arbeitsweise
- Je Baby Step: Verify-Zeile, dann `npm test`, `npm run lint`,
  `npm run typecheck` (die Suite läuft in Sekunden).
- Letzter Planschritt: alle drei Gates; ohne diesen Lauf ist der Plan
  nicht fertig.
- Kein `--test-name-pattern` als Gate: ein Muster ohne Treffer endet grün.
- Ein Feature-Branch je Iteration, ein Commit je belegtem Baby Step mit
  Schritt-Kennung, erst nach Rückfrage.
