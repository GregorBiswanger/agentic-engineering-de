# Spliit – README-Auszug (Kapitel 25)

Quelle: `README.md`, Commit `f293974bb3f0da063c1ced76a4abeb48eddee1e3` (2026-11-12), Abschnitt
„Features“/„Possible incoming features“. Nur der für Kapitel 25 relevante Ausschnitt, nicht die ganze Datei
(direkt am Repository geprüft, 2026-12-01).

```markdown
## Features

- [x] Create a group and share it with friends
- [x] Create expenses with description
- [x] Display group balances
- [x] Create reimbursement expenses
- [x] Progressive Web App
- [x] Select all/no participant for expenses
- [x] Split expenses unevenly [(#6)](https://github.com/spliit-app/spliit/issues/6)
- [x] Mark a group as favorite [(#29)](https://github.com/spliit-app/spliit/issues/29)
- [x] Tell the application who you are when opening a group [(#7)](https://github.com/spliit-app/spliit/issues/7)
- [x] Assign a category to expenses [(#35)](https://github.com/spliit-app/spliit/issues/35)
- [x] Search for expenses in a group [(#51)](https://github.com/spliit-app/spliit/issues/51)
- [x] Upload and attach images to expenses [(#63)](https://github.com/spliit-app/spliit/issues/63)
- [x] Create expense by scanning a receipt [(#23)](https://github.com/spliit-app/spliit/issues/23)

### Possible incoming features

- [ ] Ability to create recurring expenses [(#5)](https://github.com/spliit-app/spliit/issues/5)
- [ ] Import expenses from Splitwise [(#22)](https://github.com/spliit-app/spliit/issues/22)
```

**Abgleich mit dem Code (Belegpaket FR-01, FR-03):** Wiederkehrende Ausgaben stehen hier unter „Possible incoming
features“, obwohl `prisma/schema.prisma`, `src/lib/api.ts` und das Ausgabenformular `expense-form.tsx` die
Funktion bereits tragen und testen (reviews/redaktion/spliit-probelauf/bericht.md, Abschnitt 2.2).
`expense-form.tsx` ist zugleich mit 32 Änderungen auf 1.527 Zeilen der Hotspot unter den Fachdateien
(dieselbe Quelle, Abschnitt 3.8).

**Bezugskommando für den eigenen Checkout:**

```bash
git clone https://github.com/spliit-app/spliit.git
cd spliit
git checkout f293974
```
