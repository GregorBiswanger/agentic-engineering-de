# Kapitel 14 – Die erste Spec für den Tip Splitter schreiben

Begleitdatei zum Praxisabschnitt von Kapitel 14 („Die Spec: Absicht prüfbar machen“). Die Schritte entsprechen den Schritten 1 bis 5 und „Ergebnis prüfen“ im Kapitel; Prompts und Befehle stehen dort wortgleich.

**Status:**

- Die Prüfbefehle (`ls`, `grep -c`, `grep -n -i -E`) und der Commit sind am 28.11.2026 ohne Agent an einer Wegwerf-Spec in einem temporären Git-Repository ausgeführt (git 2.43.0; `grep` der Arbeitsumgebung ist ugrep 7.8.4, die Optionen sind GNU-grep-kompatibel). Ohne Treffer endet `grep -c` mit Rückgabewert 1; das ist kein Fehler.
- Schritte 1 bis 5 brauchen einen Agenten: **ungeprüft: Diese Schritte führst Du selbst durch.** Im Copilot-Harness ist offen, wie `/sdd-specify` und `/sdd-clarify` erreichbar sind (Kapitel 13, Kasten „In GitHub Copilot“).
- Eine vom Agenten erzeugte Spec liegt hier nicht; der Ausschnitt im Kapitel ist schematisch. Eigene Protokolle kannst Du unter `transcripts/` ablegen.

## Startzustand

Stand am Ende von Kapitel 13: Projekt aus FeatherSpec 1.10.0 (`#v1.10.0`) mit `code/tip-splitter/start/`, `/sdd-setup` durchlaufen, `DocLanguage: Deutsch`, Gates `npm run lint`, `npm run typecheck`, `npm test` grün, `.specs/` leer. Befehle: `code/tip-splitter/13-sdd-idee/README.md`.

## Schritt 1: Interview starten (neue Sitzung, Rolle Product Owner)

```prompt
/sdd-specify Ein kleiner Dienst teilt eine Restaurantrechnung fair auf.
Eingegeben werden der Rechnungsbetrag, ein Trinkgeld-Prozentsatz und
die Anzahl der Personen. Ausgegeben wird, wie viel jede Person
insgesamt zahlt (inklusive Trinkgeld) und wie hoch der Trinkgeldbetrag
insgesamt ist. Ziel: Die Runde weiß in Sekunden, was jede Person schuldet.
```

## Schritt 2: Fachlich antworten

Antworten nach dem Handout (`planning/case-study.md`, „Fachliche Regeln“), gleich in welcher Reihenfolge der Agent fragt:

- Erfolg: zwei Nachkommastellen; Summe der Einzelbeträge ergibt den Gesamtbetrag; Antwort in unter einer Sekunde.
- Rest-Cent, wörtlich: „Überzählige Cents werden einzeln verteilt, beginnend bei der ersten Person.“ Beispiel 100 Euro, 10 %, drei Personen → 36,67 / 36,67 / 36,66, Trinkgeld 10,00. Die erste Person ist die erste Stelle in der Ausgabe (wie in `rechnung.akzeptanz.test.ts` und im Kapitel nach Lektorat Runde 2).
- Ungültig: 0 oder weniger Personen → Fehlermeldung, keine Berechnung; negativer Trinkgeldsatz → Fehlermeldung (0 % erlaubt); negativer Rechnungsbetrag → abgelehnt.
- Grenzfall: Rechnungsbetrag 0 ergibt 0 pro Person.
- Nicht im Umfang: Login, Speicherung, Währungsumrechnung, Aufteilung nach Bestellungen – je mit Grund (offen beim Autor: Musterantworten).
- Technik: „Das entscheidet der Plan.“

## Schritt 3: Entwurf lesen

Datei `.specs/backlog/0001-<kurzname>.md`. Zuerst Annahmen und Ausschlüsse, dann Kriterien. Prüfen: Summenregel und Rest-Cent-Regel sind getrennte Kriterien; Szenario unter der Regel; jede ungültige Eingabe als Kriterium „unerwünschtes Verhalten“. Nachbessern mit `/sdd-specify` und dem Pfad der Datei.

## Schritt 4: Angriff in frischer Sitzung

```prompt
/sdd-clarify .specs/backlog/0001-<kurzname>.md
```

Zahl der Befunde und Blocker notieren, bevor etwas geändert wird. Geführten Durchgang annehmen, jeden Befund selbst entscheiden, Stilfragen überspringen. Danach in einer weiteren frischen Sitzung erneut `/sdd-clarify`, bis null Blocker gemeldet werden.

## Optional: Mehrdeutigkeitstest (Profi-Kasten)

In einer frischen Sitzung:

```prompt
Lies nur diese Spec. Welche unterschiedlichen Implementierungen
erlauben ihre Akzeptanzkriterien noch? Nenne je Lesart ein
Eingabebeispiel, bei dem sich die Ergebnisse unterscheiden.
```

## Schritt 5: Freigeben

Datierten Vermerk als eigene Zeile unter dem Kopf der Spec eintragen, etwa `**Freigegeben:** <Datum>, <Name>` (die Prompts von `/sdd-plan` und `/sdd-lifecycle` pflegen nur die Zeilen `**Status:**` und `**Plan:**`, siehe Kapitel 14, Schritt 5). Dann:

```bash
git add .specs/
git commit -m "Spec 0001 freigegeben"
```

## Ergebnis prüfen

```bash
ls .specs/backlog/
grep -c "AC-" .specs/backlog/0001-*.md
grep -n -i -E "http|endpunkt|json|statuscode" .specs/backlog/0001-*.md
```

Treffer der letzten Suche nur im Abschnitt mit den technischen Hinweisen. Danach die neun Fälle aus `code/tip-splitter/akzeptanztests/rechnung.akzeptanz.test.ts` den Kriterien zuordnen (Tests nicht ändern).

Die Spec ist bereit für den Plan, wenn alle Prüfpunkte zutreffen:

- **Spec-Datei:** Genau eine Datei `.specs/backlog/0001-<kurzname>.md`
- **Rest-Cent-Regel:** Eigenes Kriterium im vereinbarten Wortlaut, getrennt von der Summenregel
- **Technik in Kriterien:** Keine Treffer außerhalb der technischen Hinweise
- **Ausschlüsse und Annahmen:** Vier Ausschlüsse mit Grund; jede Annahme mit Grund und Folge
- **Angriff:** Befunde und Blocker im ersten Lauf notiert; null Blocker vor der Freigabe
- **Akzeptanzfälle:** Alle neun Fälle mindestens einem Kriterium zugeordnet
