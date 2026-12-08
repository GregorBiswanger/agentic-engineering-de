# Kapitel 4 – Den Tip Splitter in einem geführten Lauf ändern

Begleitdatei zum Praxisabschnitt von Kapitel 4 („Vom Sprachmodell zum Coding Agent“). Die Schritte entsprechen den Schritten 1 bis 4 im Kapitel; Befehle und Prompts stehen dort wortgleich.

**Hinweis:** Die Git-Befehle aus Schritt 1 und 4 sind gegen ein Test-Repository geprüft. Was der Agent in Deinem Lauf tut, hängt von Werkzeug, Modell und Version ab; die Schritte geben deshalb Prüfungen vor, keine Ergebnisse. Die Handgriffe in den Werkzeugen folgen der Herstellerdokumentation (Stand: November 2026).

## Startzustand

- Der Stand `baseline-lauf-1` aus Kapitel 1 (`code/tip-splitter/01-betriebsarten-einordnen/README.md`): der Tip Splitter aus einem einzigen Prompt, ohne Kontextdatei.
- Ersatzweise jedes kleine Projekt mit Git-Repository und einem bekannten Fehler.
- Stack aus dem Startzustand `code/tip-splitter/start/`: TypeScript, ESLint und `node:test` mit den Skripten `npm test`, `npm run lint` und `npm run typecheck`. Datei- und Funktionsnamen hat der Agent im Baseline-Lauf selbst gewählt; die Schritte nennen deshalb keine.

## Stand der Werkzeuge

| Werkzeug | Stand der Dokumentation, an der die Schritte geprüft sind |
|---|---|
| GitHub Copilot in Visual Studio Code | Visual Studio Code 1.148, Sitzung auf dem Copilot-Harness |
| Claude Code | 2.1.332 (CLI und VS-Code-Erweiterung von Anthropic; nicht der Claude-Harness in VS Code) |

## Schritt 1: Die Ausgangslage herstellen

```bash
git switch -c gefuehrt-lauf-1 baseline-lauf-1
git status
```

- `npm test`, `npm run lint` und `npm run typecheck` selbst ausführen und das Ergebnis notieren.
- Das Programm mit den vier Prüffällen aus Kapitel 1 aufrufen und notieren, welche bestehen; alternativ die Akzeptanztests anbinden (`code/tip-splitter/akzeptanztests/rechnung.akzeptanz.test.ts`, Fälle 1, 2, 5 und 6).
- Notieren, wie das Programm bei 100,00 Euro, −100 % Trinkgeld und 2 Personen reagiert.
- Als Aufgabe den ersten Prüffall wählen, den der Stand nicht besteht. Die Prompts nehmen Prüffall 3; besteht der Stand ihn, einen anderen Prüffall einsetzen.

## Schritt 2: Lesend erkunden lassen

**GitHub Copilot**

1. Projektordner öffnen und als vertrauenswürdig bestätigen.
2. Chat-Ansicht öffnen (Strg+Alt+I unter Windows und Linux, Ctrl+Cmd+I unter macOS), mit „+“ einen neuen Chat beginnen.
3. Vor dem ersten Prompt: Session Target „Copilot“, Agent „Plan“, festes Modell statt „Auto“, Permissions „Manual permissions“. Ein späterer Wechsel von Modell oder Agent ändert den Harness nicht; ein Harness-Wechsel mitten in der Aufgabe ist eine Übergabe. Den Local-Harness nicht wählen (Entfernung im Februar 2027).

**Claude Code**

1. Im Projektordner `claude --permission-mode plan` starten, beim ersten Start anmelden. Ohne die Angabe starten neue Sitzungen im Auto-Modus, sofern keine Einstellung einen anderen Modus festlegt und Auto verfügbar ist.
2. Im Statusbereich erscheint „plan mode on“ mit einem Pausenzeichen davor. Zum Erkunden führt Claude Code auch Shell-Befehle aus; ist der Auto-Modus verfügbar, gibt der Klassifikator sie frei, statt nachzufragen. Deshalb danach `git status`.

Prompt (wortgleich im Kapitel):

```prompt
Ändere nichts. Beantworte in höchstens acht Sätzen:
1. Wie starte ich das Programm, und wie führe ich die Tests aus?
2. Wo wird der Trinkgeldsatz eingelesen und geprüft?
Nenne zu jeder Aussage die Datei und die Zeile.
Schlage danach in höchstens fünf Punkten vor, mit welcher möglichst
kleinen Änderung ein negativer Trinkgeldsatz abgelehnt werden kann.
```

Danach: `git status` zeigt keine geänderte Datei; Fundstellen mit dem Code vergleichen und falsche im Chat korrigieren. Beobachten, welche Dateien der Agent gelesen und welche Suchen er ausgeführt hat.

## Schritt 3: Einen Baby Step beauftragen

- Copilot: in der Agentenauswahl „Agent“ wählen (der Harness bleibt). Manual permissions fragt nicht bei jeder Aktion (gespeicherte Freigaben, freigebende Terminalregeln und von der Laufzeit freigegebene Befehle laufen ohne Rückfrage): vor dem Auftrag gespeicherte Terminal-Freigaben mit „Chat: Manage Tool Approval“ prüfen; der Lauf beginnt mit dem neuen Chat aus Schritt 2. Dateiänderungen im Projektordner laufen ohne Rückfrage und werden im Arbeitssatz geprüft (Schritt 4). Anhalten mit Stop; umlenken über das Menü am Senden-Knopf („Steer with Message“, „Stop and Send“).
- Claude Code: Fragt Claude Code nach dem fertigen Plan, wie es weitergehen soll, den Plan nicht genehmigen, sondern „No, keep planning“ wählen (die „Yes“-Optionen starten die Umsetzung). Dann Shift+Tab drücken, bis der Modus Manual eingestellt ist. Aus dem Plan Mode führt der erste Druck in den Auto-Modus, sofern er verfügbar ist; erst der nächste wechselt nach Manual. Vor dem Auftrag prüfen, dass der Statusbereich grau `⏸ manual mode on` zeigt (VS-Code-Erweiterung: Modusanzeige unten im Eingabefeld). Manual fragt vor den meisten Dateiänderungen, Shell-Befehlen und Netzzugriffen, soweit keine Erlaubnisregel greift: mit `/permissions` vorhandene Regeln prüfen und Regeln entfernen, die Dateiänderungen oder verändernde Befehle freigeben; wird eine davon später wieder gebraucht, nach dem Lauf neu anlegen. Anhalten mit Esc. Nach zwei gescheiterten Korrekturen `/clear` und besserer Prompt.

Prompt (wortgleich im Kapitel; Platzhalter mit dem Verhalten aus Schritt 1 füllen):

```prompt
Setze jetzt genau eine Änderung um: Ein negativer Trinkgeldsatz
wird abgelehnt. Das Programm zeigt dann eine Fehlermeldung, gibt
kein Ergebnis aus und stürzt nicht ab.
Heute passiert bei 100,00 Euro, −100 % Trinkgeld und 2 Personen:
<Verhalten aus Schritt 1>.
Ändere nur die Stelle aus Deinem Plan.
Führe danach die vorhandenen Tests aus und rufe das Programm mit
diesen Werten auf. Zeige mir jeden Befehl mit seiner Ausgabe.
```

- Jede Freigabeanfrage lesen; nur Befehle freigeben, die im Projektordner bleiben.
- Die erste Minute beobachten; bei Dateien außerhalb der Eingabeprüfung oder Umbauten unterbrechen, die Abweichung benennen, eine minimale Änderung verlangen.

## Schritt 4: Den Diff lesen und selbst prüfen

```bash
git status
git diff --stat
git diff
```

- `npm test` selbst ausführen und das Programm mit allen vier Prüffällen aus Kapitel 1 aufrufen.
- Eigene Ausgabe mit der Ausgabe vergleichen, die der Agent gezeigt hat.
- Kontextbelegung ansehen (Copilot: Anzeige im Chat-Eingabefeld mit Kontextbelegung und AI Credits der Sitzung; Claude Code: `/context`, Verbrauch `/usage`).
- Erst bewerten, dann auf `gefuehrt-lauf-1` committen oder verwerfen. Zurücknehmen: Copilot-Harness Keep/Undo oder Restore Checkpoint (keine Terminalbefehle); Claude Code zweimal Esc oder `/rewind` (nur Änderungen der eigenen Dateitools).

## Ergebnis prüfen

Den Stand der Baseline hält der Tag `baseline-lauf-1` fest, den geführten Lauf der Branch `gefuehrt-lauf-1`. Kriterien für den Vergleich:

- Gewählter Prüffall bestanden
- Übrige Prüffälle unverändert oder besser
- Geänderte oder angelegte Dateien
- Vom Agenten gezeigte Belege (Befehl samt Ausgabe)
- Eigene Prüfung bestätigt die Ausgabe des Agenten
- Freigabeanfragen und Unterbrechungen

Die beiden Läufe lösen verschiedene Aufgaben; der Vergleich zeigt, was die Führung sichtbar und prüfbar macht, nicht, um wie viel der geführte Lauf besser arbeitet.

## Endzustand

Der Branch `gefuehrt-lauf-1` mit genau einer belegten Änderung (oder verworfen, wenn die Bewertung negativ ausfiel). Weiterhin ohne Kontextdatei; Ausgangspunkt für die Praxis von Kapitel 6.
