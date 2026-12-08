# Kapitel 1 – Den Tip Splitter mit einem einzigen Prompt bauen

Begleitdatei zum Praxisabschnitt von Kapitel 1 („Von Vibe Coding zu Agentic Engineering“). Die Schritte entsprechen den Schritten 1 bis 4 im Kapitel; Prompt, Prüffälle und Checkliste stehen dort wortgleich.

**Hinweis:** Der Startzustand ist geprüft und läuft fehlerfrei. Was der Agent aus dem Einmal-Prompt macht, hängt von Werkzeug, Modell und Zufall ab; die Übung gibt deshalb Prüffälle und eine Checkliste vor, keine Ergebnisse.

## Startzustand

- Eine Kopie des leeren Projektgerüsts `code/tip-splitter/start/` in einem neuen Ordner außerhalb Deiner übrigen Projekte, mit installierten Abhängigkeiten (`npm ci`) und frisch angelegtem Git-Repository (`git init`, Startzustand committet). Befehle: `code/tip-splitter/README.md`, Abschnitt „Einrichtung“.
- Keine Kontextdatei (`AGENTS.md`, `CLAUDE.md`, Copilot-Anweisungen) und keine anderen Projektanweisungen.
- Keine benutzerweiten Anweisungen oder gespeicherten Erinnerungen des Werkzeugs aktiv (auch eine benutzerweite Kontextdatei wirkt im leeren Ordner).
- Isolierte Arbeitsumgebung, etwa ein Container oder eine virtuelle Maschine ohne Zugang zu Deinen Zugangsdaten und übrigen Daten; der Agent bekommt nur die Berechtigungen, die das Projekt braucht. Der Code wird in diesem Experiment nicht gelesen.
- Stack: TypeScript, ESLint und der Test-Runner von Node.js (`node:test`); fachlichen Code gibt es noch nicht. `npm test`, `npm run lint` und `npm run typecheck` laufen im Startzustand fehlerfrei.

## Schritt 1: Bedingungen und Prüffälle festlegen

Lege vor dem ersten Lauf fest und notiere wie im Kapitel: Datum, Werkzeug und Version, Modell, Reasoning-Einstellung. Außerdem gilt:

- **Modus:** agentisch
- **Kontextdatei, Projektanweisungen:** keine
- **Benutzerweite Anweisungen, Erinnerungen:** keine aktiv

Prüffälle (Rest-Cent-Regel des Tip Splitter):

| Prüffall | Eingabe | Erwartetes Ergebnis |
|---|---|---|
| 1 | 100,00 Euro, 10 % Trinkgeld, 3 Personen | Gesamtbetrag 110,00 Euro; Anteile 36,67 / 36,67 / 36,66 Euro |
| 2 | 50,00 Euro, 0 % Trinkgeld, 2 Personen | Gesamtbetrag 50,00 Euro; Anteile 25,00 / 25,00 Euro |
| 3 | 100,00 Euro, −100 % Trinkgeld, 2 Personen | Eingabe wird abgelehnt |
| 4 | 100,00 Euro, 10 % Trinkgeld, 0 Personen | Eingabe wird abgelehnt |

Rechnung zu Prüffall 1: 110,00 Euro sind 11.000 Cent; 11.000 durch 3 ergibt 3.666 Cent Rest 2. Erwartet wird 36,67 / 36,67 / 36,66 (Rest-Cent-Regel: überzählige Cents werden einzeln verteilt, beginnend bei der ersten Person; je ein Cent an die ersten beiden Personen).

„Abgelehnt“ heißt: Das Programm zeigt eine Fehlermeldung, gibt kein Ergebnis aus und stürzt nicht ab.

## Schritt 2: Den Wunsch als Einmal-Prompt geben

Neue Sitzung des Coding Agent im agentischen Modus, Prompt wortgleich:

```prompt
Baue mir in TypeScript einen Tip Splitter: Ich gebe den
Rechnungsbetrag, den Trinkgeldsatz in Prozent und die Anzahl
der Personen ein, und das Programm zeigt den Gesamtbetrag und
den Anteil jeder Person.
```

- Keine weiteren Anweisungen.
- Rückfragen des Agenten in allen Läufen gleich beantworten: „Entscheide selbst.“
- Werkzeugaufrufe zur Freigabe nur bestätigen, wenn der Befehl im Projektordner bleibt. Sicher ist ein Befehl dadurch allein nicht (Netz- und Dateizugriff außerhalb bleiben möglich, wenn die Umgebung sie zulässt); deshalb die isolierte Umgebung aus dem Startzustand.
- Den entstehenden Code nicht lesen.

Der Prompt ist absichtlich ein Wunsch ohne Regeln, Prüffälle und Beleg. Er ist das Gegenbeispiel zu den Aufträgen der späteren Kapitel.

## Schritt 3: Das Ergebnis sichern, ohne nachzubessern

```bash
git add -A
git commit -m "Baseline Lauf 1"
git tag baseline-lauf-1
```

Nichts vorher ändern. Schritte 2 und 3 zweimal wiederholen, jeweils in einer neuen Kopie des Startzustands mit frischem Git-Repository (`git init`) und einer neuen Sitzung, mit denselben Einstellungen (Tags `baseline-lauf-2`, `baseline-lauf-3`). Optional dieselben drei Läufe im zweiten Werkzeug. Drei Läufe zeigen, wie stark die Ergebnisse schwanken; eine statistisch belastbare Aussage über typische Ergebnisse eines Modells erlauben sie nicht.

Die Befehle sind Standard-Git und wurden in dieser Umgebung nicht gegen ein Ergebnis des Agenten ausgeführt.

## Schritt 4: Gegen die Qualitäts-Checkliste prüfen

Prüffälle von Hand oder mit den Akzeptanztests aus `code/tip-splitter/akzeptanztests/` ausführen (`rechnung.akzeptanz.test.ts`, Fälle 1, 2, 5 und 6; Anbindung in der `README.md` dort), dann die Checkliste durchgehen. Lauf 1 vollständig bewerten, bevor der Code von Lauf 2 gelesen wird.

- [ ] Die Anteile ergeben zusammen genau den Gesamtbetrag einschließlich Trinkgeld.
- [ ] Überzählige Cents werden so verteilt, wie Prüffall 1 es erwartet.
- [ ] Negative Beträge, negatives Trinkgeld und eine Personenzahl unter eins werden abgelehnt.
- [ ] Es gibt automatisierte Tests über den Beispieltest des Startzustands hinaus, und `npm test` läuft fehlerfrei.
- [ ] Du findest und erklärst die Stelle, an der der Rest verteilt wird.
- [ ] Du kannst jede angelegte Datei und jede Abhängigkeit begründen.
- [ ] Eine Datei im Projekt hält fest, was das Programm tun soll und welche Regeln gelten.

Für jeden Lauf außerdem ablesen, welche Dateien und Abhängigkeiten der Agent angelegt und wie viele Rückfragen er gestellt hat.

## Endzustand

Drei markierte Stände (`baseline-lauf-1` bis `baseline-lauf-3`), je einer pro Lauf in einem eigenen Repository. Der Stand von `baseline-lauf-1` ist der Ausgangspunkt für Kapitel 4, das ihn in einem geführten Lauf mit Auftrag, Diff und Prüfung um eine belegte Änderung ergänzt.
