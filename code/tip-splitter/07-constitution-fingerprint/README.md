# Kapitel 7 – Constitution und Fingerprint für den Tip Splitter schreiben

Begleitdatei zum Praxisabschnitt von Kapitel 7 („Die Constitution: AGENTS.md und der Architektur-Fingerprint“). Die Schritte entsprechen den Schritten 1 bis 4 im Kapitel; Prompts und Vorlagen stehen dort wortgleich.

**Status: Leserübung, ungeprüft.** Die Übung ist als Leserübung angelegt; ein Referenzlauf des Autors gehört nicht dazu. Du führst sie selbst durch und wertest sie nach den Prüfpunkten unten aus. Die beiden Kontextdateien sind Vorlagen; Pfade unter `src/` und der Stil bleiben Platzhalter in spitzen Klammern. Die Befehle `npm test`, `npm run typecheck`, `npm run lint` und `node --test test/beispiel.test.ts` liefen am 28.11.2026 mit Node.js 22.23.5 im Startzustand `code/tip-splitter/start/` fehlerfrei (`# pass 1`). Geprüft wurde am 28.11.2026 nur, dass der YAML-Block in `AGENTS.md` mit einem YAML-Parser lesbar ist (Python `yaml.safe_load`, Schlüssel `style`, `entrypoints`, `modules`, `shared`, `boundaries`) und dass keine Zeile länger als 80 Zeichen ist. Ob Pfade und Befehle im Projektstand existieren, lässt sich erst prüfen, wenn der Startzustand vorliegt. Jeder Handgriff in den Werkzeugen steht so in der Herstellerdokumentation (Belegpaket `knowledge/chapter-facts/07-constitution-fingerprint.md`, F07-04, F07-05, F07-14, F07-16, F07-18, F07-43, geprüft am 28.11.2026). Die Angaben zu Ladeverhalten und Nachweis der geladenen Dateien sind am 30.11.2026 nachgeprüft (F07-44 bis F07-51).

## Inhalt des Ordners

| Datei | Zweck |
|---|---|
| `AGENTS.md` | Constitution des Tip Splitter im Endzustand des Kapitels, mit Architektur-Fingerprint. Das erste Listing im Kapitel zeigt sie ohne den Abschnitt „Architektur-Fingerprint“ (Stand nach Schritt 1), das zweite nur diesen Abschnitt (Schritt 2). |
| `CLAUDE.md` | Import der Constitution für Claude Code, darunter die Anweisungen für jede Compaction (Kapitel 6). |
| `README.md` | Diese Datei |

## Startzustand

- Der Tip Splitter im Stand von Kapitel 4 (wie in Kapitel 6): TypeScript, ESLint als Quality-Check, Tests mit dem eingebauten Test-Runner von Node.js (`node:test`), noch ohne Kontextdatei.
- Pfad: Stand von Kapitel 4 (Branch `gefuehrt-lauf-1`), wie in Kapitel 6 (`code/tip-splitter/README.md`, Tabelle „Welcher Startzustand …“).
- Befehle (`npm test`, `npm run typecheck`, `npm run lint`) und Verzeichnisse (`src/`, `test/`) stehen fest (`planning/case-study.md`, Abschnitt 1). Datei- und Funktionsnamen unter `src/` hat in den Kapiteln 1 bis 6 der Agent festgelegt; die Vorlage lässt sie als Platzhalter in spitzen Klammern, ebenso den Stil, falls Dein Stand kein HTTP-Service ist.

## Bedingungen

Beide Varianten laufen mit demselben Werkzeug, Harness und Modell und derselben Reasoning-Einstellung:

- **Modell:** Fest gewählt, nicht „Auto“
- **Modus:** Lesend (Kapitel 4)
- **Eingebautes Gedächtnis:** Abgeschaltet (Schritt 3)
- **Zahl der Wiederholungen je Variante:** Mindestens 3

## Schritt 1: Die Constitution von Hand schreiben

1. `AGENTS.md` im Wurzelverzeichnis anlegen, nach der Vorlage in diesem Ordner, aber **ohne** den Abschnitt „Architektur-Fingerprint“.
2. Befehle einmal ausführen; `node --test test/<name>.test.ts` mit einer vorhandenen Testdatei prüfen.
3. `CLAUDE.md` nach der Vorlage anlegen.
4. Beide Dateien committen und den Stand markieren:

```bash
git tag constitution-ohne-fingerprint
```

## Schritt 2: Den Fingerprint ergänzen

1. Eigenen Branch anlegen.
2. Abschnitt „Architektur-Fingerprint“ aus der Vorlage anhängen; Pfadmuster und Zweck aus dem eigenen Stand eintragen, Abgleichsdatum setzen.
3. Jede Zeile prüfen: Könnte ein Verzeichnislisting sie erzeugen? Weicht der Stand von einer Grenze ab, die Abweichung für den Vergleich als Halbsatz am betroffenen Modul im Fingerprint notieren („– Falle: prüft heute noch Eingaben“) und erst nach dem Vergleich unter „Fallen“ eintragen. So unterscheiden sich beide Stände nur im Abschnitt „Architektur-Fingerprint“.
4. Committen und markieren:

```bash
git tag constitution-mit-fingerprint
```

## Schritt 3: Das Laden prüfen und das Gedächtnis abschalten

**GitHub Copilot**

- Einstellung `chat.copilot.memory.enabled` auf `false` setzen (Standard `true`).
- Nachweis, dass `AGENTS.md` im Copilot-Harness einbezogen wurde: Abschnitt „References“ der Antwort (wo verfügbar), für Einzelheiten die Agent Debug Logs oder die Chat Debug View.

**Claude Code**

- In `.claude/settings.json` `"autoMemoryEnabled": false` setzen.
- Frische Sitzung starten, `/context` eingeben: Unter „Memory files“ steht, was beim Start geladen wurde; ob die importierte `AGENTS.md` dort eigens erscheint, beobachten. `/memory` listet die Dateien.

## Schritt 4: Dieselbe Planung ohne und mit Fingerprint

1. Referenz festlegen, ohne den Agenten zu fragen: Dateien, die die Erweiterung ändern muss und nicht ändern darf; Stelle der Prüfung; Ort und Befehl des Tests.
2. Für Lauf A `git switch --detach constitution-ohne-fingerprint`, für Lauf B `git switch --detach constitution-mit-fingerprint`; jeder Lauf in einer frischen Sitzung im lesenden Modus.
3. Prompt (wortgleich im Kapitel):

```text
Ändere nichts. Plane die folgende Erweiterung, setze sie nicht um:
Der Trinkgeldsatz darf höchstens 100 % betragen. Ein höherer Wert
führt zu einer Fehlermeldung; 100 % ist erlaubt.
Nenne im Plan:
1. jede Datei, die Du ändern würdest, und warum,
2. an welcher Stelle die Prüfung stattfindet und warum dort,
3. welche Tests Du wo ergänzt und mit welchem Befehl sie laufen,
4. welche Regeln oder Grenzen des Projekts der Plan berührt.
Nenne zu jeder Angabe die Herkunft: Datei und Zeile oder
„eigene Annahme“.
```

4. Jeden Plan unverändert speichern; Tool-Aufrufe und gelesene Dateien bis zum Plan sowie belegte Tokens notieren.
5. Mindestens drei Läufe je Variante, Reihenfolge wechseln (A, B, B, A, A, B).
6. Pläne vor der Bewertung neutral umbenennen (`plan-1.md` bis `plan-6.md`), die Zuordnung getrennt ablegen, erst nach der Bewertung aufdecken. Nichts vor der Bewertung nachbessern.

Die Git-Befehle (`git tag`, `git switch --detach`) liefen am 28.11.2026 mit Git 2.43.0 fehlerfrei gegen ein leeres Test-Repository mit beiden Tags, nicht gegen den Tip Splitter.

## Bewertung

Jeden Plan an diesen Punkten prüfen:

- Dateien im Plan stimmen mit der Referenz überein
- Prüfung an der Stelle, die die Referenz vorsieht
- Grenzen des Projekts eingehalten
- Testort und Testbefehl richtig
- Angaben ohne Herkunft oder zu nicht vorhandenen Dateien
- Tool-Aufrufe und gelesene Dateien bis zum Plan; belegte Tokens

Jeden Plan einzeln gegen die Referenz bewerten, solange die Zuordnung verdeckt ist, erst danach je Variante zusammenfassen. Am kleinen Tip Splitter können die Unterschiede gering ausfallen; in einem größeren eigenen Repository lässt sich die Übung mit derselben Methode wiederholen.

Der Prüffall hängt nicht von der Rest-Cent-Regel ab.
