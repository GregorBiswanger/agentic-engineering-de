# Spliit – Begleitmaterial zu Kapitel 25 bis 28

Spliit ist die Fallstudie für Teil VI (`planning/case-study.md`, Abschnitt 2). Das fremde Repository wird nicht kopiert; dieser Ordner enthält nur, was die Kapitel hinzufügen (Specs, Pläne, Patches, Protokolle, je Kapitel ein Ordner `NN-<slug>/`).

## Bezug

| | |
|---|---|
| Repository | https://github.com/spliit-app/spliit |
| Fester Commit | `f293974bb3f0da063c1ced76a4abeb48eddee1e3` (2026-11-12, „Feat : add yearly expense (#680)“) |
| Lizenz | MIT, Copyright (c) 2023 Sebastien Castiel (`LICENSE` im Repository). Wer Code aus Spliit übernimmt, übernimmt den Copyright- und Lizenzhinweis mit |

```bash
git clone https://github.com/spliit-app/spliit.git
cd spliit
git checkout f293974
```

## Voraussetzungen laut Repository

- Node.js ≥ 24 und npm ≥ 11 (`package.json`, `engines`).
- PostgreSQL: `npm install` führt im `postinstall` `prisma migrate deploy` aus. `.env` aus `.env.example` mit `POSTGRES_PRISMA_URL` und `POSTGRES_URL_NON_POOLING`.
- Docker für `scripts/start-local-db.sh`, die End-to-End-Tests (`npm run e2e`) und den Container-Betrieb.

## Geprüfte Befehle (Vorprüfung 29.11.2026, ohne Coding Agent)

Lauf mit Node.js 22.23.5 und npm 10.9.9, also **unter** der verlangten Version; Node.js 24 war in der Prüfumgebung nicht installierbar. Reihenfolge wie im CI-Workflow `.github/workflows/ci.yml`, ohne Datenbank und ohne Docker.

| Befehl | Ergebnis |
|---|---|
| `npm ci --ignore-scripts` | bestanden (Warnung `EBADENGINE`) |
| `npx prisma generate` | fehlgeschlagen: Engine-Download von `binaries.prisma.sh` in der Prüfumgebung gesperrt |
| `npm run check-types` | fehlgeschlagen, Folge des fehlenden Prisma-Clients – nicht aussagekräftig |
| `npm run lint` | bestanden, 0 Fehler, 21 Warnungen |
| `npm run check-formatting` | bestanden |
| `npm test` | 480 Tests bestanden; 4 von 42 Suites (`api.test.ts`, `schemas.test.ts`, je zwei Zeitzonen) nicht lauffähig wegen des fehlenden Prisma-Clients |
| `npx jest src/lib/shares.test.ts` | bestanden, 48 Tests (24 je Zeitzone) |

Nicht ausgeführt, also ungeprüft: lokaler Start (`npm install` mit Datenbank, `npm run dev`), `npm run build`, `npm run e2e`, Container. Protokoll mit allen Ausgaben und dem Abgleich der Planungsangaben: `reviews/redaktion/spliit-vorpruefung-2026-11-29.md`.

**Status:** noch nicht praktisch durchgespielt. Der Probelauf mit GitHub Copilot und Claude Code ist Aufgabe des Autors.
