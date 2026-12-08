# Kapitel 20 – Denselben Plan mit einem kleineren Modell umsetzen

Begleitdatei zum Praxisabschnitt von Kapitel 20 („Tief planen, schnell umsetzen: Modellwahl und Kosten“). Die Schritte entsprechen den Schritten 1 bis 4 und „Ergebnis prüfen“ im Kapitel; Prompt und Befehle stehen dort wortgleich.

**Status:**

- Git-Befehle und verdeckte Prüfung ohne Agent am 29.11.2026 ausgeführt (Node.js 22.23.5, npm 10.9.9, git 2.43.0): `bash code/tip-splitter/20-modellwahl-kosten/pruefstand/pruefe-ablauf.sh`, Protokoll `pruefstand/protokoll-2026-11-29.txt`. Fassung 2 nach dem Review (Befund 1): Die verdeckten Fälle liegen jetzt in diesem Kapitel unter `pruefstand/test/verdeckt.test.ts` und stehen weder in der Spec noch in den Tests der Kapitel 18 und 19. Statt zweier Agentenläufe stehen in den beiden Zweigen die Referenzfassungen aus Kapitel 19 (`split.korrigiert.ts` bzw. `split.fehler.ts`, nur gelesen) als Stellvertreter. Ergebnis: Tag und beide Zweige entstehen vom selben Stand; die kopierte Datei `test/verdeckt.test.ts` bleibt beim Zweigwechsel unversioniert erhalten; verdeckte Prüfung korrigiert `tests 4 / pass 4`, fehlerhaft `tests 4 / pass 2 / fail 2` (200 / 10 / 2 → 111 statt 110; Trinkgeld 0.6600000000000001 statt 0,66); Lint und Typprüfung in beiden Zweigen grün; `git diff --stat` 19 bzw. 17 Zeilen in `src/split.ts`.
- Schritte 2 bis 4 mit Agent: Übung für Dich; Du führst die beiden Läufe selbst durch.
- Offen: Marke für den Startzustand (Plan der zweiten Iteration freigegeben, noch kein Schritt umgesetzt) in `code/tip-splitter/18-zweite-iteration/README.md`. Dass ein Modellwechsel in Copilot den Prompt-Cache zurücksetzt, ist seit Lektorat Runde 1 (01.12.2026) dokumentiert (GitHub Docs „Optimizing your AI usage“); der Eigentest unten bleibt eine optionale Leserübung.
- Die verdeckten Fälle setzen voraus, dass die Umsetzung `splitBill({ amount, tipPercent, people })` aus `src/split.ts` mit `{ perPerson, totalTip }` liefert, wie am Prüfstand von Kapitel 19 (dort nur gelesen, nicht geändert). Weicht Deine Schnittstelle ab, passe nur den Import und die Aufrufe der kopierten Datei an, nicht die erwarteten Werte.
- Verdeckte Prüffälle (`pruefstand/test/verdeckt.test.ts`): 200 / 10 / 2 → 110 / 110, Trinkgeld 20; 45,50 / 15 / 3 → 18 / 18 / 18, Trinkgeld 8,50; 12,34 / 0 / 1 → 13, Trinkgeld 0,66; 80 / 25 / 4 → 25 / 25 / 25 / 25, Trinkgeld 20. Keiner hängt von der Regel für überzählige Cents ab; alle folgen der Produktentscheidung aus Kapitel 18 (Aufrunden auf volle Euro, Mehrbetrag als Trinkgeld; Bestätigung beim Autor offen). Ersatzweg mit eigenem Plan: vorab zwei eigene Prüffälle schreiben, die nicht im Plan stehen.

## Startzustand

Stand aus Kapitel 18 nach Schritt 3: Spec der zweiten Iteration in `.specs/active/`, frischer Plan freigegeben, noch kein Schritt umgesetzt. Ersatzweise ein eigener freigegebener Plan für eine kleine Änderung.

## Schritt 1: Den Plan prüfen und markieren

Checkliste aus dem Abschnitt „Was der Plan enthalten muss, damit ein kleineres Modell trägt“ durchgehen, Nachbesserungen committen, dann:

```bash
git tag plan-geprueft
```

## Schritt 2: Umsetzen mit dem starken Modell (neue Sitzung, Modell vor der ersten Nachricht wählen)

```bash
git switch -c umsetzen-stark plan-geprueft
```

```prompt
Setze den Plan in .specs/active/ Schritt für Schritt um.
Beginne mit T-001: zuerst den Test, rot laufen lassen, dann anhalten
und mir die Fälle zeigen.
```

Weiter wie Kapitel 16, Schritte 1 bis 3 (`code/tip-splitter/16-umsetzen-belegen/README.md`). Eingriffe mit Grund notieren und die Gesamtdauer von der ersten Nachricht bis zum Commit des letzten Schritts stoppen (ohne Pausen). Am Ende Verbrauch ablesen (VS Code: Kosten je Antwort beim Überfahren, Summe im Steuerelement für das Kontextfenster, optional `chat.subagents.showCreditUsage`; Claude Code: `/usage` mit Tokens je Art, API-Zeit und Wanduhrzeit).

## Schritt 3: Umsetzen mit dem kleineren Modell (neue Sitzung)

```bash
git switch -c umsetzen-klein plan-geprueft
```

Derselbe Prompt wie in Schritt 2, dasselbe Vorgehen. Nichts korrigieren, was im ersten Lauf nicht korrigiert wurde; keinen Zweig nachbessern, bevor beide bewertet sind.

## Schritt 4: Verdeckte Fälle und Gates

```bash
BUCH="$HOME/pfad/zum/buch"   # durch das Verzeichnis mit dem Begleitcode ersetzen
B="$BUCH/code/tip-splitter/20-modellwahl-kosten/pruefstand"
git switch umsetzen-stark
cp "$B/test/verdeckt.test.ts" test/
node --test test/verdeckt.test.ts
npm test
npm run lint
npm run typecheck
git diff --stat plan-geprueft umsetzen-stark
```

Danach `git switch umsetzen-klein` und dieselben Prüfungen (letzte Zeile mit `umsetzen-klein`), zum Schluss `rm test/verdeckt.test.ts`. Readiness-Urteil mit `/sdd-compile` für beide Zweige in je einer neuen Sitzung mit demselben starken Modell, das keinen der beiden Zweige umgesetzt hat, möglichst aus einer anderen Modellfamilie (Kapitel 16).

## Ergebnis

Vergleiche für beide Zweige:

- **Gesamtdauer:** von der ersten Nachricht bis zum Commit des letzten Schritts, unter gleichen Bedingungen
- **Verbrauch:** Eingabe-, Ausgabe-Tokens sowie Cache-Lesen und Cache-Schreiben, soweit das Werkzeug sie zeigt
- **Kosten:** tatsächliche Credits oder geschätzte Kosten zum Listenpreis
- **Eingriffe:** Zahl und Grund
- **Gates:** `npm test`, `npm run lint`, `npm run typecheck` grün
- **Verdeckte Fälle:** `fail 0` in `test/verdeckt.test.ts`
- **Readiness-Urteil:** `READY`
- **Nacharbeit:** was nach dem Lauf noch von Hand zu ändern war

Tokenverbrauch und Kosten sind nicht dasselbe: Ein Lauf mit weniger Tokens kann teurer sein als einer mit mehr (Ausgabe-Tokens kosten mehr als Eingabe, gecachte Tokens weniger).

Mit einem eigenen Projekt: statt `verdeckt.test.ts` Deine zwei vorab geschriebenen Prüffälle als Testdatei, den Testbefehl und die Gate-Befehle Deines Projekts; Pfad und Schrittkennung im Prompt anpassen.

## Optional: Modellwechsel und Prompt-Cache in Copilot

Zum Nachvollziehen des dokumentierten Verhaltens. In einer Sitzung mit dem starken Modell zwei Anfragen stellen und im Cache Explorer die Cache-Treffer ablesen; dann das Modell wechseln, eine dritte Anfrage stellen und erneut ablesen.
