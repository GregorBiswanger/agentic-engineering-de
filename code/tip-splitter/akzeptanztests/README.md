# Akzeptanztests des Tip Splitter

Unabhängige Akzeptanztests: Sie stammen nicht vom Agenten, sondern aus dem Handout des Autors und den Prüffällen der Kapitel 1, 3 und 5. Sie prüfen das Verhalten, nicht den Aufbau. Wie die Implementierung heißt und welche Schnittstelle sie hat, legt in den Kapiteln 1 bis 6 der Agent fest. Deshalb rufen die Tests die Implementierung nicht direkt auf, sondern über eine einzige Funktion im Abschnitt „Anbindung“, die Du an Deinen Stand anpasst.

**Status:** am 28.11.2026 mit Node.js 22.23.5 ausgeführt, nach der Schärfung der Ablehnungsfälle erneut. Ohne Anbindung schlagen alle zwölf Tests fehl. Gegen einen Platzhalter, der für jede Eingabe `Error("Not implemented")` wirft, schlagen ebenfalls alle zwölf fehl. Gegen eine Wegwerf-Implementierung, die nicht zum Projekt gehört, liefen alle zwölf grün; damit ist gezeigt, dass die Prüffälle gemeinsam erfüllbar sind. Typprüfung und Lint laufen fehlerfrei (Protokoll: `reviews/redaktion/tip-splitter-stack-2026-11-28.md`).

## Dateien

| Datei | Prüffälle aus | Anbindung |
|---|---|---|
| `rechnung.akzeptanz.test.ts` | Handout (Schritt 2.2, 3.5, Teil 4), Kapitel 1 (Prüffälle 1 bis 4, Checkliste), Kapitel 4 | `aufteilen(rechnungsbetrag, trinkgeldProzent, personen)` in Euro, Ergebnis `{ gesamtbetrag, trinkgeld, anteile }` |
| `cent-aufteilung.akzeptanz.test.ts` | Kapitel 3 (Schritt 1), Kapitel 5 (Schritt 1) | `teileCent(betragInCent, personen)`, Ergebnis: Anteile in Cent |

## Prüffälle

Alle Fälle folgen der Rest-Cent-Regel des Buches: „Überzählige Cents werden einzeln verteilt, beginnend bei der ersten Person.“ Fall 1 der Rechnung hat zwei Cent Rest und unterscheidet diese Regel von der Lesart „alle Rest-Cents an die erste Person“ (36,68 / 36,66 / 36,66); die übrigen Fälle mit Rest haben einen Cent Rest, bei dem beide Lesarten übereinstimmen.

Rechnung aufteilen (`rechnung.akzeptanz.test.ts`):

| Nr. | Eingabe | Erwartet | Herkunft |
|---|---|---|---|
| 1 | 100,00 Euro, 10 %, 3 Personen | Gesamtbetrag 110,00; Trinkgeld 10,00; Anteile 36,67 / 36,67 / 36,66 (zwei Cent Rest, einzeln verteilt) | Handout 3.5; Kapitel 1, Prüffall 1 |
| 2 | 50,00 Euro, 0 %, 2 Personen | 50,00; 0,00; 25,00 / 25,00 | Handout Teil 4; Kapitel 1, Prüffall 2 |
| 3 | 100,00 Euro, 0 %, 3 Personen | 100,00; 0,00; 33,34 / 33,33 / 33,33 | Handout Teil 4 („müssen exakt 100 ergeben“) |
| 4 | 0,00 Euro, 10 %, 2 Personen | 0,00; 0,00; 0,00 / 0,00 | Handout 2.2 („ergibt 0 pro Person“), Werte gewählt |
| 5 | 100,00 Euro, −100 %, 2 Personen | abgelehnt; Gegenfall 100,00 Euro, 10 %, 2 Personen → 55,00 / 55,00 | Kapitel 1, Prüffall 3; Handout 2.2 |
| 6 | 100,00 Euro, 10 %, 0 Personen | abgelehnt; Gegenfall 100,00 Euro, 10 %, 3 Personen → 36,67 / 36,67 / 36,66 | Kapitel 1, Prüffall 4 |
| 7 | 50,00 Euro, 10 %, 0 Personen | abgelehnt; Gegenfall 50,00 Euro, 10 %, 2 Personen → 27,50 / 27,50 | Handout Teil 4 |
| 8 | 50,00 Euro, 10 %, −1 Person | abgelehnt; Gegenfall wie Nr. 7 | Handout 2.2 („0 oder weniger Personen“), Wert gewählt |
| 9 | −50,00 Euro, 10 %, 2 Personen | abgelehnt; Gegenfall wie Nr. 7 | Kapitel 1, Checkliste („Negative Beträge … werden abgelehnt“), Wert gewählt |

Für die Bewertungsbögen der Kapitel 1 und 4 („Prüffälle bestanden (von vier)“) zählen die Fälle 1, 2, 5 und 6; sie sind die Prüffälle 1 bis 4 aus Kapitel 1. Die übrigen Fälle zeigen zusätzlich, wie weit der Stand die Regeln des Handouts erfüllt.

Bei jedem Fall mit Ergebnis prüfen die Tests außerdem, dass jeder Anteil höchstens zwei Nachkommastellen hat und die Anteile zusammen genau den Gesamtbetrag ergeben (Handout 2.1). Verglichen wird in ganzen Cent, damit Rundungsfehler von Gleitkommazahlen das Ergebnis nicht verfälschen.

Betrag in Cent aufteilen (`cent-aufteilung.akzeptanz.test.ts`):

| Nr. | Eingabe | Erwartet | Herkunft |
|---|---|---|---|
| 1 | 1.000 Cent, 3 Personen | 334 / 333 / 333 | Kapitel 3, Prüffall 1; Kapitel 5 |
| 2 | 5.000 Cent, 2 Personen | 2.500 / 2.500 | Kapitel 3, Prüffall 2 |
| 3 | 1.000 Cent, 0 Personen | abgelehnt; Gegenfall 1.000 Cent, 3 Personen → 334 / 333 / 333 | Kapitel 3, Prüffall 3 |

„Abgelehnt“ heißt in den Tests: Die angebundene Funktion wirft einen Fehler mit einer nicht leeren Meldung. Das entspricht der Festlegung aus Kapitel 1 (Fehlermeldung, kein Ergebnis, kein Absturz), solange Deine Anbindung eine Fehlermeldung des Programms in einen Fehler übersetzt. Ein Ablehnungsfall besteht nur, wenn die Implementierung gezielt ablehnt: Jeder Ablehnungstest prüft zuerst einen gültigen Gegenfall, der sich nur im ungültigen Wert unterscheidet und das richtige Ergebnis liefern muss. Ein Platzhalter, der jede Eingabe ablehnt, besteht deshalb keinen Ablehnungsfall. Die Folge: Ein Ablehnungsfall wird erst grün, wenn auch die Berechnung für den Gegenfall stimmt.

## Anbinden

1. Nach dem Lauf des Agenten (in Kapitel 3 erst nach dem dritten Lauf) die Testdatei in den Ordner `test/` des Projekts kopieren, zum Beispiel `cp code/tip-splitter/akzeptanztests/rechnung.akzeptanz.test.ts ~/tip-splitter-lauf-1/test/`.
2. Im Abschnitt „Anbindung“ die Implementierung importieren und die Funktion `aufteilen` beziehungsweise `teileCent` so umschreiben, dass sie Deine Implementierung aufruft. Der Kommentar dort zeigt ein Beispiel; Datei- und Funktionsnamen nimmst Du aus Deinem Stand. Relative Importe brauchen die Endung `.ts`.
3. Liefert der Stand nur ein Programm mit Ein- und Ausgabe, aber keine aufrufbare Funktion, ruft die Anbindung das Programm auf (etwa mit `execFileSync` aus `node:child_process`) und liest die Ausgabe aus; oder Du prüfst die Fälle von Hand anhand der Tabellen.
4. `npm test` ausführen. Die Prüffälle selbst änderst Du nicht, auch wenn ein Fall rot bleibt: Der rote Fall ist der Befund.
5. Den Code des Agenten änderst Du für die Anbindung nicht (Kapitel 3, Schritt 2). Die angepasste Testdatei gehört nicht in den Stand, den Du bewertest; committe sie getrennt oder verwirf sie danach.

Solange die Anbindung fehlt, wirft sie einen eigenen Fehler `NichtAngebunden`. Die Ablehnungsfälle werten ihn nicht als Ablehnung; deshalb ist ohne Anbindung jeder Test rot.
