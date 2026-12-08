---
paths:
  - "test/*.test.ts"
---
# Regeln für Testdateien
- Über jedem `test(...)` steht eine Kommentarzeile
  `// Regel: <fachliche Regel in einem Satz>`.
- Der Name jedes Tests folgt dem Muster „<Eingabe> → <Ergebnis>“,
  etwa „0 Personen → Fehlermeldung“.
- Jeder Test prüft mit genau einem Aufruf aus `assert`.
