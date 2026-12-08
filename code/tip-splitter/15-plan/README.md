# Kapitel 15 – Den Plan für den Tip Splitter erstellen und lesen

Begleitdatei zum Praxisabschnitt von Kapitel 15 („Der Plan: Arbeit in Baby Steps zerlegen“). Die Schritte entsprechen den Schritten 1 bis 4 und „Ergebnis prüfen“ im Kapitel; Prompt und Befehle stehen dort wortgleich.

**Status:**

- Der Commit und die Prüfbefehle aus „Ergebnis prüfen“ (`ls`, `grep -n`, `grep -c`, die `for`-Schleife, `git show --stat`) sind am 28.11.2026 und erneut am 29.11.2026 (Schrittformat der Vorlage 1.10.0 mit `**Verify:**` und `- [ ] **Verified (T-NNN):** —`, Schleife mit Variable `ids`, `git status --short`) ohne Agent an einer Wegwerf-Spec und einem Wegwerf-Plan in einem temporären Git-Repository ausgeführt (git 2.43.0, GNU bash 5.2.21). Sie lieferten die erwarteten Ausgaben: beide Dateien in `.specs/backlog/`, die Zeile `**Quality gates:**`, die Zahl der `Verify:`-Zeilen, je Datei dieselben Kennungen `AC-001 … AC-004`, ein Commit mit der Plan-Datei.
- Schritte 1 bis 4 brauchen einen Agenten: **ungeprüft – Du führst sie in Deinem Projekt selbst aus.** Im Copilot-Harness ist offen, wie `/sdd-plan` erreichbar ist (Kapitel 13 und 15, Kasten „In GitHub Copilot“).
- Ein vom Agenten erzeugter Plan liegt hier nicht; der Ausschnitt im Kapitel ist schematisch.
- Offen beim Autor: Abweichung des Plan-Prompts vom Kursmaterial (Kurs: Node.js ohne Build-Schritt; hier TypeScript, ESLint mit `--max-warnings 0`, `node:test`) und die Form von `perPerson` bei ungleichen Anteilen.

## Startzustand

Stand am Ende von Kapitel 14: Projekt aus FeatherSpec 1.10.0 (`#v1.10.0`) mit `code/tip-splitter/start/`, `/sdd-setup` durchlaufen, Gates `npm run lint`, `npm run typecheck`, `npm test` grün, freigegebene Spec `.specs/backlog/0001-<kurzname>.md` committet, `src/` ohne fachlichen Code. Befehle: `code/tip-splitter/13-sdd-idee/README.md` und `code/tip-splitter/14-spec/README.md`.

## Schritt 1: Plan anstoßen (neue Sitzung, Rolle Entwickler)

```prompt
/sdd-plan Technische Form: ein minimaler HTTP-Dienst auf Node.js mit
dem eingebauten Modul http, ohne externe Frameworks. Ein einziger
Endpunkt POST /split nimmt JSON mit amount, tipPercent und people
entgegen und antwortet mit perPerson und totalTip. Die Eingabeprüfung
liegt im Dienst, die Rechenlogik in einem eigenen, testbaren Modul
unter src/. TypeScript ohne Build-Schritt, Tests mit node:test unter
test/, Lint mit ESLint (npm run lint, eslint . --max-warnings 0),
keine Datenbank.
```

Die Gates nennt der Prompt nicht; der Plan übernimmt sie aus der Memory Bank (`.memory-bank/techContext.md`, dorthin schreibt `/sdd-setup` die bestätigten Befehle). Die Constitution (`AGENTS.md`) hält fest, dass sie nach jedem Schritt laufen. Meldet der Agent ein fehlendes Gate, ist die Projektbeschreibung aus Kapitel 13 unvollständig.

## Schritt 2: Recherche bestätigen

Vorgeschlagene Web-Abrufe prüfen (offizielle Dokumentation, Release Notes, Repository des Projekts), dann zustimmen. Widerspricht ein Fund der Spec: anhalten, zuerst die Spec korrigieren. Der Agent schreibt danach `.specs/backlog/0001-<kurzname>.plan.md` und stoppt.

## Schritt 3: Plan lesen

Reihenfolge: `Research` mit Abrufdaten, dann `Steps`, dann `Traceability`. Acht Prüffragen:

1. Jedes Kriterium steht in der Rückverfolgbarkeitstabelle.
2. Jeder Schritt hat einen Prüfbefehl oder einen begründeten manuellen Hinweis.
3. Der Ansatz hält die technischen Vorgaben ein.
4. Die Quality Gates sind genannt.
5. Jeder Schritt lässt sich einzeln abnehmen.
6. Die Schritte für neues Verhalten sind nach Verhalten geschnitten, nicht nach Schicht.
7. Neue Abhängigkeiten und Migrationen sind genannt.
8. Parallel markierte Schritte teilen keine Dateien.

Besonders: Rest-Cent-Regel in der ersten Scheibe; kein Schritt nur aus Typen, Endpunkt oder Tests; letzter Schritt (im Beispielplan T-003) ist ein reiner Gate-Lauf ohne neuen Test und führt alle Gates aus.

## Schritt 4: Freigeben, ohne zu starten

Ausdrücklich freigeben („Plan freigegeben“), **kein** Startsignal („Implementiere“, „Starte T-001“). Commit-Vorschlag des Agenten annehmen oder selbst:

```bash
git status --short
git add .specs/ .memory-bank/
git commit -m "Plan 0001 freigegeben"
```

`git status --short` zeigt vorher, was sich geändert hat. Hat der Agent beim Planen auch Spec oder Memory Bank ergänzt, gehören diese Dateien in denselben Commit; `.memory-bank/` kommt deshalb zu `.specs/` hinzu.

## Ergebnis prüfen

```bash
ls .specs/backlog/
grep -n "Quality gates" .specs/backlog/0001-*.plan.md
grep -c "Verify:" .specs/backlog/0001-*.plan.md
grep -n "Covers:" .specs/backlog/0001-*.plan.md
for f in .specs/backlog/0001-*.md; do
  ids=$(grep -o 'AC-[0-9]*' "$f" | sort -u | tr '\n' ' ')
  echo "$f: $ids"
done
git show --stat --format=%s HEAD
```

Erwartet: Spec und Plan führen dieselben Kennungen (der Vergleich belegt nur das Vorkommen; ob eine Kennung dem richtigen Schritt zugeordnet ist, zeigen die `Covers:`-Zeilen und die Traceability-Tabelle); Zahl der `Verify:`-Zeilen = Zahl der Schritte; der Commit enthält die Plan-Datei und nichts unter `src/` oder `test/`. Die Häkchen auf den Zeilen `**Verified (T-NNN):**` sind noch leer (`grep -c "Verify:"` zählt diese Zeilen nicht mit). Hinweis: Lautet die Gate-Zeile in der Sprache der Dokumentation anders als `Quality gates`, findet `grep -n` sie nicht; dann die Zeile von Hand suchen.

Stand 01.12.2026 (Lektorat Runde 1): `git add .specs/ .memory-bank/` und `grep -n "Covers:"` zusätzlich in einem temporären Git-Repository mit Wegwerf-Spec, Wegwerf-Plan und einer Datei unter `.memory-bank/` ausgeführt (zwei Schritte, zwei Kriterien): `git status --short` meldet beide Ordner, der Commit enthält alle drei Dateien, `grep -n "Covers:"` liefert die beiden Zeilen, der Kennungsvergleich je Datei `AC-001 AC-002`.

Stand 01.12.2026 (Lektorat Runde 2 von Kapitel 16): Der schematische Beispielplan im Kapitel hat drei Schritte: T-001 und T-002 neues Verhalten, T-003 reiner Prüfschritt (Quality-Gate-Lauf, `Covers` mit allen Kriterien, die die Gates erneut belegen). Kein Lauf eines Agenten; die Befehle dieser Datei sind unverändert.
