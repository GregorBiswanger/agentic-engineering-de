# Kapitel 2 – Kontext ansehen und ein Service-Ticket übergeben

Begleitdatei zum Praxisabschnitt von Kapitel 2 („Wie ein Sprachmodell Kontext versteht“). Die Schritte entsprechen den Schritten 1 und 2 und „Ergebnis prüfen“ im Kapitel; Befehle und Ticket stehen dort wortgleich. Fassung nach Lektorat Runde 1 (30.11.2026); der frühere Tokenvergleich Deutsch/Englisch/Quellcode ist entfallen.

**Status:**

- Begleitcode ohne Agent am 30.11.2026 geprüft (Node.js 22.23.5, npm 10.9.9): `bash uebung/pruefe.sh`, Protokoll `uebung/protokoll-2026-11-30.txt`. Ergebnis je Fassung (fachlich, kryptisch): Typprüfung und Lint bestanden; von den vier Tests der Übung scheitert genau der Fall 100,00 Euro, 10 %, 3 Personen → 36,67 / 36,67 / 36,66 (der Fehler aus dem Ticket), die übrigen bestehen; nach der Korrektur (`person < remainderCents ? shareCent + 1 : shareCent` bzw. `i < r ? x + 1 : x`) bestehen alle Tests und Lint.
- `kosinus.ts` am 30.11.2026 mit `node kosinus.ts` ausgeführt; Typprüfung und Lint mit der Konfiguration aus `start/` bestanden. Ausgabe siehe unten.
- Schritte 1 und 2 mit Agent: **ungeprüft – Lauf beim Autor**, sofern er die Übung selbst zeigen will. Das Kapitel beschreibt keine Ergebnisse eines Agentenlaufs.

## Inhalt

| Datei | Inhalt |
|---|---|
| `uebung/fachlich/src/split-bill.ts` | Aufteilung in ganzen Cent mit fachlichen Bezeichnern (`splitBill`, `calculateTipCents`, `distributeRemainderCents`); enthält absichtlich den Fehler aus dem Ticket: der ganze Rest geht an die erste Person |
| `uebung/kryptisch/src/calc.ts` | dieselbe Logik und derselbe Fehler mit kryptischen Bezeichnern (`calc`, `tp`, `dist`); Negativbeispiel |
| `uebung/test/split-bill.test.ts` | Tests zur fachlichen Fassung nach der Rest-Cent-Regel; erst nach dem Lauf ins Projekt kopieren |
| `uebung/test/calc.test.ts` | dieselben Tests zur kryptischen Fassung |
| `uebung/pruefe.sh` | Prüflauf ohne Agent: Startzustand kopieren, Fassung einsetzen, Typprüfung, Lint, Tests mit Fehler, Korrektur einsetzen, Tests erneut |
| `uebung/protokoll-2026-11-30.txt` | Ausgabe von `pruefe.sh` |
| `kosinus.ts` | Kosinusähnlichkeit der ausgedachten Embeddings aus Abbildung 2.4 |

Die ersten zwei Zeilen jeder Fassung unter `uebung/*/src/` nennen den Begleitcode und den Fehler. Beim Kopieren ins Übungsprojekt entfernt `tail -n +3` sie, damit sie dem Agenten die Ursache nicht verraten. Die Fassungen enthalten sonst keine Kommentare und keine deutschen Texte, damit der Vergleich nur die Bezeichner betrifft; die Fehlermeldungen sind englisch wie die Bezeichner.

Fachliche Regel (`planning/case-study.md`): „Überzählige Cents werden einzeln verteilt, beginnend bei der ersten Person.“ 100,00 Euro mit 10 % Trinkgeld auf drei Personen ergeben 36,67 / 36,67 / 36,66 Euro. Die Fassungen im Begleitcode liefern 36,68 / 36,66 / 36,66.

## Startzustand anlegen (Bash; unter Windows Git Bash)

`<buch>` steht für das Verzeichnis mit dem Begleitcode des Buches.

```bash
B=<buch>/code/tip-splitter/02-sprachmodell-verstehen/uebung
cp -r <buch>/code/tip-splitter/start ~/tip-splitter-02
cd ~/tip-splitter-02
npm ci
tail -n +3 "$B/fachlich/src/split-bill.ts" > src/split-bill.ts
git init && git add -A && git commit -m "Startzustand Kapitel 2"
```

Für die semantische Suche in GitHub Copilot braucht das Repository einen Index, etwa weil es auf GitHub liegt (Kapitel 2, Kasten „In GitHub Copilot“ im Abschnitt zur semantischen Suche). Ohne Index sucht der Agent mit Textsuche, grep, Dateisuche und Sprachdiensten.

Arbeite in beiden Schritten mit demselben Werkzeug und demselben Modell; jeder Schritt beginnt in einer frischen Sitzung.

## Schritt 1: Den aktiven Kontext einer frischen Sitzung ansehen

- GitHub Copilot in VS Code: Steuerelement im Chat-Eingabefeld („context window control“) überfahren oder anklicken. Zeigt es vor der ersten Anfrage noch keinen Wert: eine möglichst kleine Anfrage senden und danach ablesen.
- Claude Code: `claude` im Projektordner starten, vor der ersten Nachricht `/context` eingeben (`/context all` für die Einzelposten).

Jede angezeigte Kategorie einer Schicht zuordnen: Systemanweisungen, Tool-Definitionen, Kontextdateien, Verlauf, Auftrag. Die Namen der Kategorien hängen von Werkzeug und Version ab.

## Schritt 2: Ein Service-Ticket unverändert übergeben

Neue Sitzung, das Ticket unverändert eingeben:

```prompt
Ticket 142: Beim Teilen zahlt die erste Person zu viel

Wir haben eine Rechnung über 100,00 € mit 10 % Trinkgeld auf drei
Personen aufgeteilt. Ergebnis: 36,68 € für die erste Person und je
36,66 € für die beiden anderen. Laut unserer Regel werden überzählige
Cents einzeln verteilt, beginnend bei der ersten Person. Erwartet
hätten wir 36,67 €, 36,67 € und 36,66 €.

Finde die Stelle im Code, die dieses Verhalten verursacht. Nenne Datei
und Funktion, begründe kurz und ändere noch nichts.
```

Notieren: Antwort des Agenten (Datei, Funktion, Begründung) und, soweit das Werkzeug es anzeigt, welche Such- und Lesewerkzeuge er aufgerufen hat. Danach in derselben Sitzung die Stelle korrigieren lassen und erst dann den Test kopieren:

```bash
cp "$B/test/split-bill.test.ts" test/
npm test
```

## Ergebnis prüfen

- Ursache: `src/split-bill.ts`, Funktion `distributeRemainderCents` – sie gibt den ganzen Rest der ersten Person.
- Beleg: Nach einer richtigen Korrektur bestehen alle Tests, darunter 36,67 / 36,67 / 36,66. Vor der Korrektur scheitert genau dieser Fall (Protokoll `uebung/protokoll-2026-11-30.txt`).

Vergleich (wahlweise): zweites Projekt wie oben, aber `tail -n +3 "$B/kryptisch/src/calc.ts" > src/calc.ts`, dasselbe Werkzeug, dasselbe Modell, dasselbe Ticket; nach dem Lauf `cp "$B/test/calc.test.ts" test/` und `npm test`. Vergleichen, welche Dateien der Agent liest und wie er begründet. Ein Lauf je Fassung ist eine Beobachtung, kein Nachweis.

## Kosinusähnlichkeit nachrechnen

```console
$ node kosinus.ts
Mann – Frau: 0.9694
König – Königin: 0.9791
Mann – König: 0.6353
Mann – Auto: -0.0126
König – Auto: 0.0512
```

Gerundet auf zwei Stellen stehen 0,97, 0,98, 0,64 (Mann–König) und −0,01 in Abbildung 2.4 und im Text.
