# Kapitel 16 – Den Tip Splitter Schritt für Schritt umsetzen und belegen

Begleitdatei zum Praxisabschnitt von Kapitel 16 („Umsetzen und belegen“). Die Schritte entsprechen den Schritten 1 bis 5 und „Ergebnis prüfen“ im Kapitel; Prompts und Befehle stehen dort wortgleich.

**Status:**

- `git switch -c`, die Prüfbefehle aus „Ergebnis prüfen“ (`ls`, `grep -n`, `git log --oneline main..HEAD`, `git status --short`) und das Umbenennen in die Ordner `done/` und `plan-archive/` sind am 29.11.2026 ohne Agent an einer Wegwerf-Spec und einem Wegwerf-Plan in einem temporären Git-Repository ausgeführt (git 2.43.0, GNU bash 5.2.21). Sie lieferten die erwarteten Ausgaben: `active/` leer, Spec in `done/`, datierter Plan in `plan-archive/`, je Schritt eine Zeile `Verified (T-…)`, je Schritt ein Commit mit Kennung, kein offener Stand.
- `npm test`, `npm run lint` und `npm run typecheck` laufen im Startzustand fehlerfrei (`planning/case-study.md`); mit fachlichem Code des Agenten: **nicht geprüft; das ist Deine Übung.**
- Schritte 1 bis 5 brauchen einen Agenten: **nicht geprüft; das ist Deine Übung.** Im Copilot-Harness ist offen, wie `/sdd-compile` und `/sdd-lifecycle` erreichbar sind (Kapitel 13 und 16, Kasten „In GitHub Copilot“).
- Der Verified-Eintrag im Kapitel ist schematisch (Aufbau nach FeatherSpec 1.10.0). Die Gegenüberstellung „Behauptung und Beleg“ im Kapitel ist rein illustrativ und kein tatsächlicher Lauf.
- Stand nach Lektorat Runde 1 (01.12.2026): Modellwahl, Diff lesen und Schrittarten ergänzt; die Prompts und Befehle sind unverändert und stehen im Kapitel wortgleich.
- Offen beim Autor: Gates je Baby Step (Vorschlag: alle drei), wer den Arbeitszweig anlegt. Die Rückführung des Arbeitszweigs (Pull Request, gegebenenfalls Squash-Merge) gehört zu Kapitel 17.

## Startzustand

Stand am Ende von Kapitel 15: Projekt aus FeatherSpec 1.10.0 (`#v1.10.0`) mit `code/tip-splitter/start/`, `/sdd-setup` durchlaufen, Gates `npm run lint`, `npm run typecheck`, `npm test` grün, freigegebene Spec `.specs/backlog/0001-<kurzname>.md` und freigegebener Plan `.specs/backlog/0001-<kurzname>.plan.md` committet, `src/` ohne fachlichen Code. Befehle: `code/tip-splitter/13-sdd-idee/README.md` bis `code/tip-splitter/15-plan/README.md`.

Die Akzeptanztests unter `code/tip-splitter/akzeptanztests/` bleiben bis Schritt 5 außerhalb des Projekts.

## Schritt 1: Arbeitszweig anlegen, Modell wählen, ersten Schritt starten (Rolle Entwickler)

```bash
git switch -c feature/0001-<kurzname>
```

Neue Sitzung im Projektordner. Wähle für die Umsetzung ein schnelleres und günstigeres Modell als bei der Planung (Modellwahl in Deinem Werkzeug: Kapitel 20); scheitert es bei einem Schritt wiederholt oder verlangt der Schritt eine Entscheidung, die der Plan nicht trifft, wechsle für diesen Schritt auf ein leistungsstärkeres Modell. Dann das Startsignal für genau einen Schritt:

```prompt
Implementiere T-001. Nur diesen Schritt: zuerst den Test, rot laufen
lassen, dann anhalten und mir die Fälle zeigen.
```

Erwartet: Spec und Plan wandern nach `.specs/active/` (Commit-Vorschlag annehmen), der Test entsteht und läuft rot gegen einen Platzhalter mit `Not implemented`, der Agent hält an.

## Schritt 2: Test prüfen, Schritt abschließen lassen, Diff lesen

Fälle gegen `Covers` lesen. Bei T-001: ein Fall mit zwei Cent Rest (100 Euro, 10 %, 3 Personen → 36,67 / 36,67 / 36,66; die überzähligen Cents einzeln an die ersten Stellen der Ausgabe). Rot muss am fehlenden Verhalten liegen, nicht an einem Import.

```prompt
Die Tests für T-001 passen. Implementiere bis grün, mit der kleinsten
Änderung, die die Kriterien erfüllt.
```

Danach die Änderungen lesen. Ein einzelnes `git diff` zeigt nicht alles:

```bash
git status --short
git diff
git diff --staged
```

`git status --short` zeigt geänderte und neue Dateien, `git diff` die noch nicht vorgemerkten Änderungen an bereits erfassten Dateien, `git diff --staged` die für den Commit vorgemerkten. Neue, noch nicht erfasste Dateien (im Status `??`) erscheinen in keinem Diff und werden geöffnet und gelesen; die Diff-Ansicht des Editors ist eine Alternative, wenn sie alle Code- und Teständerungen zeigt. Ist nur das bestellte Verhalten entstanden, sind die Änderungen nachvollziehbar, wurde kein Test entfernt oder abgeschwächt? Dann im Plan prüfen: `- [x] **Verified (T-001):** <Datum> · <Befehl> · rot: … → grün: …` und Datum, Befehl und Lauf mit dem Verlauf der Sitzung vergleichen. Erst dann dem Commit-Vorschlag zustimmen.

## Schritt 3: Übrige Schritte einzeln

Schritte 1 und 2 je weiterem Schritt wiederholen (ohne neuen Zweig; dieselbe Sitzung genügt, solange der Kontext schlank bleibt). T-002 (Ungültige Eingaben ablehnen) ist neues Verhalten und läuft wie T-001, mit rotem Test. Der letzte Schritt des Plans (im Beispielplan aus Kapitel 15 T-003, Abschließenden Quality-Gate-Lauf durchführen) lässt alle Gates laufen und braucht keinen neuen Test: Der Verified-Eintrag hält Befehl und tatsächliches Ergebnis fest; ein künstlicher roter Test wird nicht verlangt.

## Schritt 4: Readiness-Urteil (neue Sitzung)

Umsetzungssitzung beenden, neue Sitzung beginnen:

```prompt
/sdd-compile
```

Lies ab: erste Zeile (Subagent ja/nein), Urteil, Blocker, Befunde.

## Schritt 5: Abnahme und Lebenszyklus (Rolle Product Owner)

```bash
npm test
npm run lint
npm run typecheck
```

Dann `rechnung.akzeptanz.test.ts` nach `test/` kopieren, `aufteilen` im Abschnitt „Anbindung“ an das Rechenmodul des Agenten binden, `npm test`. Prüffälle nicht ändern; die angepasste Datei danach verwerfen (`code/tip-splitter/akzeptanztests/README.md`). Dienst starten, eine Rechnung mit 3 Personen und eine mit 0 Personen schicken (Startbefehl und Port entnimmst Du dem Dienst, den Dein Agent gebaut hat).

Erwartet: Neun von neun Akzeptanzfällen grün; 3 Personen über `POST /split` liefern eine Rechnung, 0 Personen eine Fehlermeldung.

Editor-Tabs von Spec und Plan schließen, dann:

```prompt
/sdd-lifecycle
```

Editor-Tabs vorher schließen (sonst legt „Alle speichern“ verschobene Dateien am alten Ort neu an). Commit-Vorschlag annehmen. Der Arbeitszweig bleibt bestehen. Damit ist der Stand abgenommen und bereit für den Pull Request, aber nicht zusammengeführt; Kapitel 17 führt ihn über einen Pull Request zurück.

## Ergebnis prüfen (noch auf dem Arbeitszweig)

```bash
ls .specs/active/ .specs/done/ .specs/plan-archive/
grep -n "Verified (T-" .specs/plan-archive/0001-*.plan.md
git log --oneline main..HEAD
git status --short
```

`main` durch den Namen des Hauptzweigs ersetzen. Erwartet: `active/` leer, Spec in `done/`, Plan `0001-<kurzname>.<Datum>.plan.md` in `plan-archive/`; je Schritt eine abgehakte Zeile `Verified (T-…)` mit Datum, Befehl und Ergebnis; je Schritt ein Commit mit Kennung; `git status --short` ohne Ausgabe.

Stand 01.12.2026 (Lektorat Runde 2): Schritt 2 um `git status --short`, `git diff` und `git diff --staged` ergänzt (am 01.12.2026 in einem temporären Git-Repository mit einer geänderten, einer vorgemerkten und einer neuen Datei ausgeführt, git 2.43.0: `git status --short` zeigt ` M`, `A ` und `??`, `git diff` nur die geänderte, `git diff --staged` nur die vorgemerkte Datei, die neue Datei erscheint in keinem Diff); T-003 mit dem Beispielplan aus Kapitel 15 abgeglichen; der Ablauf ist als kontrollierte Standardvorgehensweise bei vereinbarter Testfreigabe gekennzeichnet; Lifecycle-Prüfung manuell geprüfter Kriterien: siehe Abnahmeprotokoll `reviews/16-umsetzen-belegen/lektorat-runde-2-umsetzung.md` (nicht in einem eigenen Lauf geprüft).
