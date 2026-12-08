# Kapitel 19 – Einen Rundungsfehler finden und den Code umbauen

Begleitdatei zum Praxisabschnitt von Kapitel 19 („Debugging und Refactoring mit Agenten“). Die Schritte entsprechen den Schritten 1 bis 8 und „Ergebnis prüfen“ im Kapitel; Prompts und Befehle stehen dort wortgleich.

**Status:**

- Prüfstand ohne Agent am 01.12.2026 ausgeführt (Node.js 22.23.5, npm 10.9.9, git 2.43.0): `bash pruefstand/pruefe-fehler.sh`, Protokoll `pruefstand/protokoll-2026-12-01.txt` (das ältere Protokoll vom 29.11.2026 bleibt erhalten). Ergebnis: Die fehlerhafte Fassung besteht Lint, Typprüfung, den Beispieltest und die vier Tests von Iteration 2; der Regressionstest scheitert an beiden Fällen; die Fassung mit Abzug (`- 1e-9`) besteht den gemeldeten Fall und scheitert am zweiten; die korrigierte Fassung besteht alle sieben Tests, mit den Grenzfällen neun.
- Zurückgehaltene Fälle (`pruefstand/zurueckgehalten/grenzfaelle.test.ts`): Fehlerfassung 0 von 2 grün, Symptom-Fassung 1 von 2, korrigierte Fassung 2 von 2. Die Erwartungen sind aus der Spec abgeleitet, nicht aus der Implementierung.
- Handmutation (`Math.round` zu `Math.ceil` beim Trinkgeld): Die Zeilenabdeckung der sieben Tests beträgt 100 Prozent, der Mutant überlebt; mit den Grenzfällen scheitert genau der Fall 9,01 Euro (`# tests 9, # pass 8, # fail 1`). Ein Lauf von StrykerJS gehört nicht zum Prüfstand.
- Referenz (`pruefstand/test/referenz.test.ts`, `pruefstand/test/referenz.txt`): mit `--test-update-snapshots` erzeugt und mit der Datei im Begleitcode verglichen (identisch). Mit dem Mutanten scheitert sie in der Zeile für 9,01 Euro. Das Refactoring besteht alle zehn Tests, Lint und Typprüfung; es ändert nur `src/split.ts` (26 insertions, 9 deletions); über ein Raster von 180054 Eingaben liefern Korrektur und Refactoring dasselbe Ergebnis.
- Offen bleibt der Rundungsmodus bei genau einem halben Cent (4,55 Euro, 10 %, 1 Person ergibt am Prüfstand 6 Euro); die Arbeitsfassung rundet nach oben (offene Marke im Kapitel).
- Nebenbefund am Prüfstand: Gegen die Akzeptanztests von Iteration 1 (`akzeptanztests/rechnung.akzeptanz.test.ts`, angebunden wie im Beispiel der Datei) scheitert mit der fehlerhaften Fassung zusätzlich Fall 5 („negativer Trinkgeldsatz wird abgelehnt“), weil sein gültiger Gegenfall 100 Euro, 10 %, 2 Personen → 55 / 55 erwartet. Mit der korrigierten Fassung ist Fall 5 grün (wie in Kapitel 18 beschrieben: grün bleiben 2, 4, 5).
- Schritte 2 bis 4 und 8 mit Agent: **ungeprüft – Übung der Leser.**
- Welcher Fehler und welches Refactoring im Buch stehen, bestätigt der Autor (offene Marke im Kapitel). Ob der Fehler in einem echten Lauf von Iteration 2 entsteht, hängt von der Umsetzung des Agenten ab.

## Inhalt

| Datei | Inhalt |
|---|---|
| `pruefstand/src/split.fehler.ts` | Iteration 2 mit Fehler: rechnet in Euro mit Gleitkommazahlen (Negativbeispiel) |
| `pruefstand/src/split.symptom.ts` | überdeckt das Symptom mit einem Abzug von `1e-9` (Negativbeispiel) |
| `pruefstand/src/split.korrigiert.ts` | Referenz der Korrektur: Betrag und Trinkgeld in ganzen Cent |
| `pruefstand/src/split.refaktoriert.ts` | Referenz des Refactorings: gleiches Verhalten, Rechenschritte als Funktionen |
| `pruefstand/test/iteration2.test.ts` | Tests von Iteration 2 im Prüfstand (37 / 37 / 37, 34 / 34 / 34, 28 / 28, Ablehnung 0 Personen); mit der fehlerhaften Fassung grün |
| `pruefstand/test/aufrunden.test.ts` | Referenz der Regressionstests (gemeldeter Fall, zweites Symptom); zugleich unabhängige Prüfung der Korrektur |
| `pruefstand/scripts/aufteilen.ts` | kleinste Reproduktion: `node scripts/aufteilen.ts <Betrag> <Prozent> <Personen>` |
| `pruefstand/zurueckgehalten/grenzfaelle.test.ts` | zurückgehaltene Fälle (9,01 Euro, 11 %, 1 Person; 90 Euro, 10 %, 3 Personen); liegt außerhalb des Übungsprojekts und wird dem Agenten nie genannt; der Ordner ist keine Zugriffssperre, und am Prüfstand gibt es keine technische Abschottung und keinen Agentenlauf (Prüfpunkt vor Schritt 1 im Kapitel) |
| `pruefstand/test/referenz.test.ts` | Snapshot-Test über fünf Eingaben, vergleicht mit `test/referenz.txt` |
| `pruefstand/test/referenz.txt` | freigegebene Referenz der korrigierten Fassung (fünf Zeilen) |
| `pruefstand/protokoll-2026-12-01.txt` | rohe Ausgabe des Prüflaufs vom 01.12.2026 |
| `pruefstand/pruefe-fehler.sh` | Prüflauf ohne Agent, spielt die Schritte mit den Referenzfassungen nach |

Die ersten zwei Zeilen jeder Fassung unter `src/` nennen den Prüfstand. Beim Kopieren ins Übungsprojekt entfernt `tail -n +3` sie, damit sie dem Agenten die Ursache nicht verraten.

## Einrichtung (Bash; unter Windows Git Bash)

```bash
B=<buch>/code/tip-splitter/19-debugging-refactoring/pruefstand
cp -r <buch>/code/tip-splitter/start ~/tip-splitter-19
cd ~/tip-splitter-19
npm ci
mkdir -p scripts
cp "$B/scripts/aufteilen.ts" scripts/
cp "$B/test/iteration2.test.ts" test/
tail -n +3 "$B/src/split.fehler.ts" > src/split.ts
git init
git add -A
git commit -m "Prüfstand: Aufrunden mit Fehler"
```

## Vor dem ersten Agentenlauf: Zugriff auf die zurückgehaltenen Fälle prüfen

Bevor der Agent etwas umsetzt, kontrollierst Du, dass er mit seinen tatsächlichen Werkzeugen und Berechtigungen nicht an `$B/zurueckgehalten/` kommt. Ein Satz im Prompt ist dafür keine Sperre. Am verlässlichsten ist, dass die Dateien in seiner Umgebung nicht vorhanden sind: Der Agent arbeitet in einem Container, einer virtuellen Maschine oder unter einem getrennten Benutzerkonto, in dem nur `~/tip-splitter-19` liegt, während `$B` auf dem Rechner bleibt, auf dem er nicht läuft. Prüfe in der Shell dieser Umgebung, dass der Pfad nicht existiert oder der Zugriff verweigert wird, und kontrolliere, welche Rechte seine eingebauten Dateiwerkzeuge haben. Ohne diese Kontrolle belegt ein grüner Lauf nur, dass der Agent die Fälle nicht gesehen haben sollte, nicht, dass er sie nicht sehen konnte.

## Schritt 1: Den Fehler selbst nachstellen (ohne Agent)

```bash
node scripts/aufteilen.ts 100 10 2
node scripts/aufteilen.ts 100 10 3
```

Erwartet am Prüfstand: `{ perPerson: [ 56, 56 ], totalTip: 12 }` und `{ perPerson: [ 37, 37, 37 ], totalTip: 11 }`. Ist und Soll in drei Zeilen notieren (siehe Kapitel).

## Schritt 2: Diagnose ohne Dateiänderung (neue Sitzung)

```prompt
In src/split.ts liefert splitBill für 100 Euro, 10 % Trinkgeld und
2 Personen je 56 Euro und 12 Euro Trinkgeld. Erwartet sind je 55 Euro
und 10 Euro Trinkgeld. Reproduktion: node scripts/aufteilen.ts 100 10 2
Ändere keine Datei. Nenne zwei bis drei Hypothesen zur Ursache mit
Datei und Zeile. Nenne zu jeder eine Eingabe, die sie bestätigen oder
widerlegen würde, und erkläre, warum die Tests in test/ trotz des
Fehlers grün sind.
```

Danach: `git status --short` (keine Ausgabe), Experiment zur führenden Hypothese ausführen, am Prüfstand `node scripts/aufteilen.ts 19.99 10 1` → `{ perPerson: [ 22 ], totalTip: 2.0100000000000016 }`.

## Schritt 3: Den roten Regressionstest schreiben lassen (gleiche Sitzung)

```prompt
Die Ursache ist bestätigt: splitBill rechnet in Euro mit
Gleitkommazahlen. Schreibe in test/aufrunden.test.ts Regressionstests
mit node:test für diese Fälle und ändere nichts unter src/ und an
den übrigen Testdateien:
- 100 Euro, 10 %, 2 Personen: je 55 Euro, Trinkgeld 10 Euro
- 19,99 Euro, 10 %, 1 Person: 22 Euro, Trinkgeld 2,01 Euro
Führe npm test aus und halte danach an.
```

Prüfen: Die beiden neuen Fälle scheitern an den Beträgen (nicht an Import oder Aufbau), die Tests von Iteration 2 bleiben grün. Vergleich mit der Referenz `pruefstand/test/aufrunden.test.ts`.

## Schritt 4: Die Ursache beheben (gleiche Sitzung)

Gib in derselben Sitzung den Auftrag zur Korrektur:

```prompt
Behebe die bestätigte Ursache mit der kleinsten Änderung in
src/split.ts: Rechne Betrag und Trinkgeld in ganzen Cent.
Schnittstelle, Rückgabe und Fehlermeldungen bleiben gleich, kein
Umbau darüber hinaus. Ändere keine Testdatei. Führe danach npm test,
npm run lint und npm run typecheck aus, wiederhole die Reproduktion
node scripts/aufteilen.ts 100 10 2 und zeig mir die Ausgaben.
```

Lies den Diff vor dem Commit. Am Prüfstand lautet der Kern des Diffs von `split.fehler.ts` zu `split.korrigiert.ts`:

```diff
-  const total = amount * (1 + tipPercent / 100);
-  const share = Math.ceil(total / people);
+  const amountCents = Math.round(amount * 100);
+  // Erst das Trinkgeld auf ganze Cent runden, dann den Anteil aufrunden.
+  const tipCents = Math.round((amountCents * tipPercent) / 100);
+  const totalCents = amountCents + tipCents;
+  const share = Math.ceil(totalCents / (people * 100));
   return {
     perPerson: Array.from({ length: people }, () => share),
-    totalTip: share * people - amount,
+    totalTip: (share * people * 100 - amountCents) / 100,
   };
```

Betrag und Trinkgeld sind ab der Umrechnung ganze Cent, und die Reihenfolge der Rundung steht im Code. Die Division durch die Personenzahl und das Aufrunden sind weiterhin JavaScript-Rechnungen mit Zahlen, nur mit ganzzahligen Operanden. Danach meldet `npm test` `fail 0`, und die Reproduktion liefert `{ perPerson: [ 55, 55 ], totalTip: 10 }`. Ein Warnsignal wäre ein Abzug wie `- 1e-9`: Am Prüfstand besteht eine solche Fassung den gemeldeten Fall und scheitert am zweiten mit `totalTip: 2.0100000000000016`; genau dafür steht er im Test. Committe Test und Korrektur gemeinsam:

```bash
git add -A
git commit -m "Aufrunden in ganzen Cent rechnen (Regressionstest)"
```

## Schritt 5: Die Korrektur mit Tests prüfen, die der Agent nie gesehen hat

Den Regressionstest hat der Agent selbst geschrieben, und er kennt die beiden Fälle. Ob die Korrektur auch darüber hinaus hält, zeigen zwei Arten von Tests. Die erste sind unabhängig implementierte Tests für bekannte Fälle: Die Referenztests des Begleitcodes prüfen dieselben Anforderungen, stammen aber nicht vom Agenten. Die zweite sind zurückgehaltene Fälle: Eingaben und Erwartungen hat der Agent nie genannt bekommen. Sie liegen in einem Ordner außerhalb des Projekts, für den Agenten gesperrt (Prüfpunkt vor Schritt 1), und ihre Erwartung ist aus der Spec abgeleitet. Beende zuerst die Sitzung des Agenten, damit keine Ausgabe der folgenden Läufe in seinen Kontext gelangt. Kopiere beide erst danach ins Projekt, führe sie aus und lösche sie wieder:

```bash
cp "$B/test/aufrunden.test.ts" test/referenz-aufrunden.test.ts
node --test test/referenz-aufrunden.test.ts
rm test/referenz-aufrunden.test.ts
cp "$B/zurueckgehalten/grenzfaelle.test.ts" test/grenzfaelle.test.ts
node --test test/grenzfaelle.test.ts
rm test/grenzfaelle.test.ts
```

Am Prüfstand melden die Referenztests und danach die zurückgehaltenen Fälle `# pass 2` und `# fail 0`. Gegen die Fehlerfassung scheitern beide zurückgehaltenen Fälle; die Symptom-Fassung mit dem Abzug `1e-9` besteht den Fall mit 90 Euro und scheitert am Fall mit 9,01 Euro. Dieser Fall trennt die Fassungen: 11 Prozent von 9,01 Euro sind 0,9911 Euro. Als Geldbetrag zählt das Trinkgeld 0,99 Euro, der Gesamtbetrag ist 10,00 Euro und der Anteil damit 10 Euro. Die Fehlerfassung rechnet ohne Zwischenrundung auf 10,0011 Euro und verlangt 11 Euro.

Die Trennung setzt Du im eigenen Projekt so um: Stelle die Fälle in der Umgebung des Agenten nicht bereit, lege sie in einen Ordner, auf den er keinen Zugriff hat, und leite die Erwartungen aus der Spec ab, nicht aus seiner Implementierung. Schreibst Du die Fälle selbst, tu es vor dem Lauf des Agenten. Übernimm nichts aus den Ausgaben dieser Läufe in einen laufenden Agentenkontext. Scheitert ein zurückgehaltener Fall, ist das ein Befund: Entweder die Korrektur ist unvollständig, oder die Spec ist an dieser Stelle offen. Gibst Du dem Agenten den scheiternden Fall zur Korrektur, ist er danach bekannt und taugt nicht mehr als zurückgehaltener Fall.

Am Prüfstand des Buches ist das nicht nachgestellt: Die Datei liegt im Ordner `zurueckgehalten/`, der Prüflauf kopiert sie ohne Agent ins Projekt, und die Läufe zeigen nur, dass die Fälle die drei Fassungen unterscheiden. Eine technische Abschottung und ein Agentenlauf gehören nicht dazu.

## Schritt 6: Eine Mutation von Hand einbauen

Prüfe zuerst, was die Zeilenabdeckung über die bisherigen Tests sagt:

```bash
node --test --experimental-test-coverage
```

```console
# tests 7
# pass 7
# fail 0
#  split.ts           | 100.00 |    77.78 |  100.00 | 
```

Jede Zeile von `split.ts` wird ausgeführt. Baue nun von Hand einen Fehler ein, wie ihn ein Werkzeug für Mutation Testing automatisch erzeugt: Das Trinkgeld wird aufgerundet statt gerundet.

```diff
-  const tipCents = Math.round((amountCents * tipPercent) / 100);
+  const tipCents = Math.ceil((amountCents * tipPercent) / 100);
```

Lauf 1 mit den bisherigen sieben Tests bleibt grün (`# pass 7`, `# fail 0`): Der Mutant überlebt. Kopiere nun die zurückgehaltenen Fälle in `test/` und führe `npm test` erneut aus. Lauf 2 meldet, mit dem Mutanten im Code:

```console
not ok 4 - 9,01 Euro, 11 %, 1 Person: Trinkgeld 0,99 Euro, Anteil 10 Euro
# tests 9
# pass 8
# fail 1
```

Die Tests bemerken den Fehler jetzt. Mache den Mutanten rückgängig und committe die Fälle als Regressionstest:

```bash
git checkout -- src/split.ts
git add -A
git commit -m "Grenzfälle als Regressionstest (Rundungsgrenze)"
```

Das war ein einzelner Mutant von Hand. Ein Werkzeug wie StrykerJS erzeugt viele solcher Mutanten selbst; ein Lauf damit ist hier nicht Teil des Prüfstands.

## Schritt 7: Das Sicherheitsnetz für den Umbau aufbauen

Vor dem Umbau hältst Du das Verhalten der korrigierten Funktion in einer Referenz fest. Kopiere den Snapshot-Test, der die fünf Eingaben aus dem Kapitel durchrechnet und die Ergebnisse in `test/referenz.txt` vergleicht. Ohne Referenzdatei schlägt er fehl, denn `node:test` legt sie nicht von allein an. Die Referenz erzeugst Du selbst mit dem Schalter dafür:

```bash
cp "$B/test/referenz.test.ts" test/
node --test test/referenz.test.ts
node --test --test-update-snapshots test/referenz.test.ts
cat test/referenz.txt
```

Der erste Lauf endet mit `# fail 1`, der zweite mit `# pass 1`. Lies die fünf Zeilen gegen die Spec, bevor Du weitermachst: Sie müssen den Zeilen aus dem Abschnitt „Bestandscode absichern“ entsprechen. Erst dann committest Du die Referenz:

```bash
git add -A
git commit -m "Referenz für den Umbau"
```

Am Prüfstand zeigt eine Gegenprobe, was ein früher erfasster Fehler anrichtet: Mit der Fehlerfassung erzeugt stünde in der Referenz `Anteile 56 / 56, Trinkgeld 12` und für 9,01 Euro `Anteile 11`. Ein Mutant im Trinkgeld dagegen scheitert an der freigegebenen Referenz in der Zeile für 9,01 Euro.

## Schritt 8: Die Funktion mit bewahrtem Verhalten umbauen

Jetzt wechselt der Hut. Beginne eine neue Sitzung, damit der Verlauf der Fehlersuche nicht mitläuft, und nenne, was gleich bleiben muss:

```prompt
Refaktoriere splitBill in src/split.ts, ohne das Verhalten zu ändern:
Prüfung der Eingaben, Umrechnung in Cent, Trinkgeld und Aufrunden je
in eine eigene Funktion. Gleich bleiben Name, Parameter und Rückgabe
von splitBill, alle Fehlermeldungen und alle Ergebnisse. Ändere keine
Testdatei und aktualisiere weder test/referenz.txt noch erwartete
Werte. Arbeite in kleinen Schritten, führe nach jedem npm test aus
und zum Schluss npm run lint und npm run typecheck.
```

Selbst umbauen geht mit den Refactorings des Editors. Die Referenzfassung `pruefstand/src/split.refaktoriert.ts` besteht dieselben zehn Tests, Lint und Typprüfung. Committe getrennt von der Korrektur:

```bash
git add -A
git commit -m "Refactoring: Rechenschritte als Funktionen"
```

## Ergebnis prüfen

Prüfe zuerst die Reproduktion des zweiten Falls und danach den Nachweis, dass der Umbau keine Testdatei und keine Referenz berührt hat:

```bash
node scripts/aufteilen.ts 19.99 10 1
git diff --stat HEAD~1 -- test/
git diff --stat HEAD~1
```

Die Reproduktion meldet am Prüfstand `{ perPerson: [ 22 ], totalTip: 2.01 }`. Der erste `git diff` gibt nichts aus, der zweite nennt nur `src/split.ts`, am Prüfstand mit `1 file changed, 26 insertions(+), 9 deletions(-)`; Dein Lauf zeigt andere Zahlen. In den Akzeptanztests von Iteration 1 schlägt der Fehler übrigens im Gegenfall von Fall 5 an, „negativer Trinkgeldsatz wird abgelehnt“: Ein Symptom zeigt sich nicht immer im Test, dessen Name dazu passt.

Bei der Auswertung achtest Du darauf, ob Dein Befund je Prüfpunkt und je Werkzeug zu den erwarteten Ergebnissen passt und wo er abweicht. Erwartet wird:

- **Diagnose:** Keine Datei geändert; Hypothese mit Datei und Zeile; erklärt, warum die Tests grün waren
- **Roter Test:** Scheitert an den Werten, Tests von Iteration 2 grün, `src/` unberührt
- **Korrektur:** Rechnung in Cent, kein Abzug, Reproduktion 55 / 55
- **Unabhängige Prüfung:** Referenztests und zurückgehaltene Fälle grün, ein scheiternder Fall als Befund behandelt
- **Mutation:** Mutant mit den bisherigen Tests nicht erkannt, mit den Grenzfällen erkannt
- **Referenz:** Von Hand erzeugt, fachlich gelesen, vom Agenten nie aktualisiert
- **Refactoring:** Keine Teständerung; Lint, Typprüfung und alle Tests grün
