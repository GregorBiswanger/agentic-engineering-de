# Kapitel 18 – Den Tip Splitter auf volle Euro umstellen

Begleitdatei zum Praxisabschnitt von Kapitel 18 („Die zweite Iteration: wenn sich Anforderungen ändern“). Die Schritte entsprechen den Schritten 1 bis 4 und „Ergebnis prüfen“ im Kapitel; Prompts und Befehle stehen dort wortgleich.

**Status:**

- `ls .specs/active/ .specs/done/ .specs/plan-archive/` und `grep -n "AC-" .specs/done/0001-*.md` sind am 29.11.2026 ohne Agent in einem temporären Git-Repository mit nachgebauter Ordnerstruktur ausgeführt (git 2.43.0). `git status --short` und `git diff --name-status main...HEAD -- .specs/plan-archive/` sind am 01.12.2026 in einem eigenen temporären Git-Repository mit nachgebauter Ordnerstruktur ausgeführt (git 2.34.1): Vor dem Commit meldet `git status --short` die neue Plandatei als `??`, der Vergleich mit dem Hauptzweig noch nichts; nach dem Commit ist der Arbeitsstand sauber, und der Vergleich nennt genau eine Zeile `A` mit dem neuen Plan. Wurde der alte Plan geändert, erscheint dort zusätzlich `M`. Am Tip-Splitter-Projekt selbst nicht ausgeführt.
- Schritte 1 bis 4 brauchen einen Agenten: **nicht ausgeführt; Du führst sie selbst durch.**
- Produktentscheidung des Beispiels (Redaktion, 29.11.2026; Bestätigung beim Autor offen): Summe nie kleiner als der Gesamtbetrag, Mehrbetrag als Trinkgeld → 37 / 37 / 37 = 111,00 Euro, Trinkgeld 11,00 Euro; Rest-Cent-Kriterium gestrichen.
- Offen beim Autor: Name des Arbeitszweigs; unabhängige Akzeptanzfälle für Iteration 2; ob Umzug nach `active/` und neuer Plan in einem Zug laufen; Aufruf der Befehle im Copilot-Harness.
- Akzeptanztests von Iteration 1 gegen eine Wegwerf-Implementierung mit Aufrunden ausgeführt (29.11.2026, Node.js 22.23.5): Fälle 1, 3, 6, 7, 8, 9 rot, 2, 4, 5 grün.

## Startzustand

Stand am Ende von Kapitel 17 (`code/tip-splitter/17-review-pr/README.md`): Iteration 1 in den Hauptzweig zurückgeführt, Spec `0001-<kurzname>.md` in `.specs/done/`, ihr Plan datiert in `.specs/plan-archive/`, `.specs/active/` leer. Neuer Arbeitszweig für Iteration 2 vom aktuellen Hauptzweig (Name offen).

FeatherSpec: 1.10.0.

## Schritt 1: Die Spec überarbeiten (neue Sitzung)

```prompt
/sdd-specify .specs/done/0001-<kurzname>.md
Neuer Wunsch: Jede Person zahlt einen auf den nächsten vollen Euro
aufgerundeten Betrag.
```

Beobachten: Hat der Agent den Widerspruch zur Summenregel selbst benannt? Antwort mit der Produktentscheidung des Beispiels:

```prompt
Die Summe der Beträge darf über dem Gesamtbetrag liegen, aber nie
darunter. Der Mehrbetrag wird als Trinkgeld ausgewiesen: 100 Euro,
10 % Trinkgeld, drei Personen ergeben 37, 37 und 37 Euro, Trinkgeld
insgesamt 11 Euro. Die Regel für überzählige Cents entfällt.
```

 Prüfen: keine neue Datei unter `.specs/backlog/`, Nummer und Kennungen unverändert, AC-003 mit Datum und Grund durchgestrichen, neue Kriterien hinten.

## Schritt 2: Zweitprüfung (frische Sitzung)

```prompt
/sdd-clarify .specs/done/0001-<kurzname>.md
```

Befunde selbst auflösen, Prüfung in frischer Sitzung wiederholen bis null Blocker; Spec freigeben wie in Kapitel 14.

## Schritt 3: Auswirkungsbericht und frischer Plan (neue Sitzung)

`/sdd-plan` aufrufen. Erwartet: zuerst der Auswirkungsbericht ohne Codeänderung; danach Vorschlag, die Spec über `/sdd-lifecycle` nach `.specs/active/` zurückzuholen. Bestätigen; ruft der Agent den Befehl nicht selbst auf (in Claude Code kann er es nicht), `/sdd-lifecycle` selbst eingeben. Mit `ls .specs/active/` prüfen; falls kein Plan entsteht, `/sdd-plan` erneut aufrufen. Neuer Plan neben der Spec mit Verweis auf den Vorgänger im Abschnitt `Research`.

Im Bericht: AC-002 geändert, AC-003 entfallen, je mit Schritten, Dateien und Tests; zu streichen sind die Tests zum entfallenen Kriterium.

## Schritt 4: Umsetzen, Urteil, Abschluss

Wie Kapitel 16, Schritte 1 bis 5 (`code/tip-splitter/16-umsetzen-belegen/README.md`). Die Akzeptanztests unter `code/tip-splitter/akzeptanztests/` beschreiben Iteration 1; sie prüfen die exakte Summe. Nach der Umstellung scheitern die Fälle 1, 3 und 6 bis 9 (Gegenfälle 36,67 / 36,67 / 36,66 bzw. 27,50 / 27,50); 2, 4, 5 bleiben grün. Prüffälle nicht ändern und nicht passend umschreiben: Sie bleiben historischer Nachweis der ersten Iteration und gelten nicht als verpflichtend grüne Tests für das geänderte Verhalten. Für Iteration 2 gibt es einen eigenen Satz unabhängiger Akzeptanztests auf Basis der aktuellen Akzeptanzkriterien; er wird vor der endgültigen Abnahme erfolgreich ausgeführt, ein `READY` ersetzt ihn nicht. Akzeptanzfälle für Iteration 2: offen beim Autor.

## Ergebnis prüfen

Vorher alle Änderungen der zweiten Iteration committen.

```bash
ls .specs/active/ .specs/done/ .specs/plan-archive/
git status --short
git diff --name-status main...HEAD -- .specs/plan-archive/
grep -n "AC-" .specs/done/0001-*.md
```

Erwartet: `git status --short` ohne Ausgabe; der Vergleich nennt genau eine Zeile `A` mit dem Pfad des neuen Plans (kein `M`, kein `D`); `active/` leer, Spec in `done/`, zwei datierte Pläne im Archiv; Kennungen in alter Reihenfolge, AC-003 durchgestrichen, neue Kriterien dahinter.
