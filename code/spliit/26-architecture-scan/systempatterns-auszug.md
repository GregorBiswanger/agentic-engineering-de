### Der Restcent geht per Hash der vom Client vergebenen Expense-ID an einen Teilnehmer

```yaml
fs-knowledge:
  id: arch-data-005
  evidence: [src/lib/shares.ts, src/app/groups/[groupId]/expenses/create-expense-form.tsx]
  rationale:
    state: unknown
    candidates:
      - {statement: "keeps the split a pure function of the expense — no persisted cursor, no randomness", source: "src/lib/shares.ts:28-30"}
```
