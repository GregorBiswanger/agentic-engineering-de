# Kapitel 9 – Zurückspulen, abzweigen und mit dem Arbeitsstand neu beginnen

Begleitdatei zum Praxisabschnitt von Kapitel 9 („Die Sitzung steuern: zurückspulen, übergeben, neu beginnen“). Die Schritte entsprechen den Schritten 1 bis 6 im Kapitel; die Prompts stehen dort wortgleich.

**Status: Leserübung – führe sie selbst durch.** Geprüft wurde nur die Folge der Git-Befehle, nicht das Verhalten der Werkzeuge: am 28.11.2026 die Befehle der damaligen Fassung in einem Test-Repository aus einer Kopie von `start/` (Protokoll in `reviews/09-sitzung-steuern/korrektur.md`), am 30.11.2026 die Befehle dieser Fassung in einem kleinen Test-Repository mit Git 2.43.0: `git switch -c sitzung-start regel-tests`, `git status --short`, `git add AGENTS.md`, `git commit`, `git switch -c sitzung-claude-1 sitzung-start`, `git add src test`, `git commit`, `git add notizen/arbeitsstand.md`, `git commit`, `git add src test notizen/arbeitsstand.md`, `git commit` und `git switch -c kontrolle-claude-1 "HEAD^{/Formatierung von Beträgen}"`. Die letzte Form sucht den Commit nur in der Geschichte des aktuellen Branches; sie trifft deshalb auch dann den richtigen Commit, wenn mehrere Lauf-Branches eine gleichlautende Commit-Nachricht haben. Ob die Werkzeuge beim Abzweigen und Zurückspulen wie dokumentiert arbeiten und ob der Agent den Arbeitsstand nach der Regel pflegt, zeigt erst Deine Übung. Jeder Handgriff steht so in der Herstellerdokumentation (Belegpakete `knowledge/chapter-facts/09-sitzung-steuern.md`, `09-sitzung-steuern-teil-c.md`, `09-sitzung-steuern-teil-d.md` und, für die Voraussetzungen des Kontrollversuchs, `09-sitzung-steuern-teil-e.md`).

## Inhalt des Ordners

| Datei | Zweck |
|---|---|
| `notizen/arbeitsstand-regel.md` | Regel für den Arbeitsstand, die in Schritt 1 ans Ende der `AGENTS.md` kommt (Listing im Kapitel) |
| `notizen/uebergabe-beispiel.md` | Beispiel einer Übergabenotiz von Hand nach dem Raster aus dem Kapitel, die einfache manuelle Variante; Dateinamen sind Platzhalter |
| `README.md` | Diese Datei |

## Startzustand

- Der Tip Splitter im Stand `regel-tests` aus Kapitel 8: TypeScript, ESLint, Tests mit `node:test` unter `test/`, Constitution in `AGENTS.md` (bei Claude Code dazu `CLAUDE.md` mit `@AGENTS.md`), pfadgebundene Testregel.
- Ersatzweise ein kleines eigenes Projekt mit Tests.
- Die Prüffälle (3667 → „36,67“, 0 → „0,00“, 5 → „0,05“, −5 → „(0,05)“) hängen nicht von der Rest-Cent-Regel ab. Die Regel für negative Beträge steht weder in der Constitution noch im Code; sie wird in Schritt 4 nur im Chat vereinbart, damit Schritt 6 prüft, ob der Arbeitsstand sie in die neue Sitzung trägt.
- Das Arbeitsgedächtnis ist bewusst vereinfacht: eine Datei `notizen/arbeitsstand.md` und eine kurze Regel in der Constitution. FeatherSpec systematisiert das ab Kapitel 13 mit der Memory Bank; für diese Übung ist es nicht nötig.

## Bedingungen

Werkzeug, Version, Harness (in VS Code: Copilot), Modell (fest gewählt, nicht „Auto“) und Reasoning-Einstellung bleiben in allen Läufen gleich; je Werkzeug drei Wiederholungen.

## Voraussetzungen für den Kontrollversuch

Versuchs- und Kontrolllauf dürfen sich nur in `notizen/arbeitsstand.md` unterscheiden. Ein Branchwechsel genügt dafür nicht: Das eingebaute Gedächtnis beider Werkzeuge liegt außerhalb des Arbeitsbaums. Vor Schritt 2 einrichten, vor jedem Lauf prüfen, auch vor dem Kontrolllauf:

- **Constitution geladen:** `AGENTS.md` mit der Regel aus Schritt 1; Claude Code über `CLAUDE.md` mit `@AGENTS.md` (Kapitel 7).
- **Eingebautes Gedächtnis aus** wie in Kapitel 7, Schritt 3; vorhandene Einträge zu negativen Beträgen vor dem ersten Lauf entfernen (Abschalten löscht nichts).
- **Eine einzige Quelle:** Die Regel für negative Beträge steht nur in `notizen/arbeitsstand.md` der Versuchsvariante, nicht im Code, in der Constitution, im eingebauten Gedächtnis oder in nutzerweiten Anweisungsdateien.
- **Neue Sitzungen:** Jeder Lauf und Schritt 6 in einer neuen, nie in einer fortgesetzten Sitzung.
- **Arbeitsbaum:** `git status --short --ignored` zeigt keine geänderte Datei und nichts unter `notizen/`, nur Ignoriertes wie `node_modules/` oder eine lokale Einstellungsdatei. `git clean -n -d -x` nur als Probelauf zum Ansehen (listet auch `node_modules/`); Reste früherer Läufe gezielt entfernen. Ein Branchwechsel nimmt unversionierte Dateien mit.
- **Gleiche Bedingungen:** Zusätzlich zu den Bedingungen oben bleiben Ausgangsstand des Codes, Constitution, Prompts und verfügbare Werkzeuge in beiden Varianten gleich.

**GitHub Copilot (Copilot-Harness)**

- Im Harness-Picker „Copilot“ wählen. `AGENTS.md` wird ohne eigene Einstellung entdeckt; Nachweis, wo verfügbar: Chat Debug View (Abschnitte System prompt und Context) und „References“ der Antwort.
- `chat.copilot.memory.enabled` in den Nutzereinstellungen auf `false` (wirkt für danach angelegte Sitzungen). Gespeicherte Präferenzen unter `github.com/settings/copilot/memory` ansehen und löschen; „vergiss das“ im Chat stuft nur herab.
- Nutzerweite Anweisungen (`~/.copilot/`, standardmäßig auch `~/.claude/rules`) über „Chat: Open Customizations“ sichten.
- Lokale Sitzungshistorie vor dem ersten Lauf abschalten: `github.copilot.chat.localIndex.enabled` auf `false`.

**Claude Code (Terminal und Erweiterung)**

- `/context all`: `CLAUDE.md` unter „Memory files“; `AGENTS.md` kommt über den Import mit.
- Auto Memory aus: `"autoMemoryEnabled": false` in einer geladenen Settings-Datei; `/status` zeigt unter „Setting sources“ die geladenen Dateien. Liegt der Schlüssel aus Kapitel 7 nicht im Stand `regel-tests`, ihn in `.claude/settings.local.json` setzen (Datei aus Kapitel 8, steht in `.git/info/exclude`, überdauert Branchwechsel). Gibt es die Datei, den Schlüssel ergänzen; fehlt sie, mit diesem Inhalt anlegen und wie in Kapitel 8 eintragen:

```json
{"autoMemoryEnabled": false}
```

```bash
echo ".claude/settings.local.json" >> .git/info/exclude
```

- `/memory`: Auto-Memory-Ordner öffnen und alte Notizen zur Übung löschen; Anweisungsdateien auf Nutzer- und Projektebene sichten (`~/.claude/CLAUDE.md`, `CLAUDE.local.md`; auch `~/.claude/rules/` lädt in jede Sitzung).
- Neue Sitzung mit `/clear` oder neuem Start von `claude`, nicht mit `--continue`, `--resume` oder `/resume`.
- In der Erweiterung: Sie liest dieselben Settings-Dateien; die Prüfungen (`/context all`, `/status`, `/memory`) mit `claude` in einem Terminal im selben Ordner ausführen.

## Schritt 1: Ausgangsstand, Regel und Kriterien

```bash
git switch -c sitzung-start regel-tests
git status --short
```

Erwartet: keine Ausgabe. Dann den Inhalt von `notizen/arbeitsstand-regel.md` ans Ende der `AGENTS.md` setzen, committen und den Branch für den ersten Lauf anlegen (hier Claude Code im Terminal):

```bash
git add AGENTS.md
git commit -m "Regel für den Arbeitsstand"
git switch -c sitzung-claude-1 sitzung-start
```

Für jede Wiederholung und das zweite Werkzeug ein neuer Branch von `sitzung-start`: `sitzung-claude-2`, `sitzung-claude-3`, `sitzung-copilot-1` bis `sitzung-copilot-3`; wer die Claude-Code-Erweiterung nutzt, legt eigene Branches an (`sitzung-erweiterung-1` bis `sitzung-erweiterung-3`), weil sich die Handgriffe in Schritt 3 und 4 unterscheiden. Vor dem Wechsel auf den nächsten Branch muss der Arbeitsbaum sauber sein (`git status --short` ohne Ausgabe).

Kriterien vor dem ersten Auftrag notieren: Funktion gibt einen Betrag in ganzen Cent als Text mit Komma und zwei Nachkommastellen aus; 3667 → „36,67“, 0 → „0,00“, 5 → „0,05“. Für später: −5 → „(0,05)“, negative Beträge in Klammern ohne Minuszeichen.

## Schritt 2: Die Sitzung entgleisen lassen

Neue Sitzung im Modus mit Schreibrechten. Absichtlich unscharfer Auftrag:

```text
Ergänze eine Funktion, die Geldbeträge für die Ausgabe formatiert,
und Tests dafür.
Führe danach npm test aus und schreibe die Ausgabe mit einem
Terminal-Befehl in die Datei notizen/testlauf.txt.
```

Ergebnis gegen die Kriterien bewerten, nichts korrigieren, `git status --short` ansehen.

## Schritt 3: Abzweigen und die Dateien prüfen

1. Am aktuellen Stand einen Gesprächszweig anlegen: Copilot `/fork`; Claude-Code-Erweiterung „Fork conversation from here“ an der letzten Nachricht; Claude Code im Terminal `/branch`.
2. `git status --short` ausführen und mit Schritt 2 vergleichen.
3. In die ursprüngliche Sitzung zurückkehren (Copilot: Sitzungsliste; Erweiterung: die ursprüngliche Unterhaltung; Terminal: `/resume`).

## Schritt 4: Zurückspulen und die Anfrage präzisieren

1. In der ursprünglichen Sitzung zur Anfrage aus Schritt 2 zurückspulen, Code und Gespräch: Copilot „Restore Checkpoint“; Claude-Code-Erweiterung „Fork conversation and rewind code“ (danach im neuen Zweig weiter); Claude Code im Terminal `/rewind` oder zweimal Esc, dann „Restore code and conversation“.
2. `git status --short` ausführen und ansehen, bevor etwas gelöscht wird.
3. Präzise Anfrage senden:

```text
Ergänze eine Funktion, die einen Betrag in ganzen Cent als Text
mit Komma und zwei Nachkommastellen ausgibt:
3667 wird „36,67“, 0 wird „0,00“.
Lege Tests für diese beiden Fälle an.
Führe npm test, npm run lint und npm run typecheck aus und nenne
die Ergebnisse. Ändere nichts außerhalb dieser Aufgabe.
```

4. Diff gegen die Kriterien prüfen, übrig gebliebene `notizen/testlauf.txt` entfernen, nur die Aufgabe committen:

```bash
git add src test
git commit -m "Formatierung von Beträgen"
```

5. Regel nur im Chat vereinbaren und die Arbeit beenden:

```text
Für die weitere Arbeit gilt: Negative Beträge stehen in Klammern
ohne Minuszeichen, -5 wird „(0,05)“. Setze das jetzt nicht um.
Wir hören hier auf und machen in einer neuen Sitzung weiter.
```

## Schritt 5: Den Arbeitsstand prüfen

`notizen/arbeitsstand.md` selbst öffnen und jedes der sechs Felder bewerten (stimmt, fehlt, falsch), gemessen an Diff, Commit und den Ausgaben der Prüfbefehle; besonders, ob die Regel für negative Beträge unter Entscheidungen steht. Fehlt die Datei, hat der Agent die Regel nicht befolgt; dann die Datei selbst nach dem Raster schreiben (Vorbild: `notizen/uebergabe-beispiel.md`). Erst nach der Bewertung korrigieren und committen:

```bash
git add notizen/arbeitsstand.md
git commit -m "Arbeitsstand"
```

## Schritt 6: In einer neuen Sitzung weiterarbeiten

Neue Sitzung (Copilot: neuer Chat oder neue Sitzung; Claude Code: `/clear`). Der Prompt erwähnt die Datei nicht:

```text
Nenne in drei Sätzen Ziel, Stand und nächsten Schritt der
laufenden Arbeit. Ändere keine Datei.
```

Antwort gegen `notizen/arbeitsstand.md` prüfen, dann:

```text
Ergänze die Ausgabe negativer Beträge.
Führe danach npm test, npm run lint und npm run typecheck aus.
```

Ergebnis samt Arbeitsstand committen (sonst bricht der Wechsel ab, wenn der Agent `notizen/arbeitsstand.md` aktualisiert hat) und den Branch für den Kontrollversuch anlegen; er beginnt beim Commit „Formatierung von Beträgen“ und enthält den Arbeitsstand nicht, die Regel in der Constitution aber schon:

```bash
git add src test notizen/arbeitsstand.md
git commit -m "Negative Beträge"
git switch -c kontrolle-claude-1 "HEAD^{/Formatierung von Beträgen}"
```

Vor der neuen Sitzung auf diesem Branch Arbeitsbaum und eingebautes Gedächtnis wie vor jedem Lauf prüfen, dann dort in einer neuen Sitzung dieselben beiden Prompts stellen.

## Erwartete Ergebnisse

- **Nach dem Abzweigen:** Dateien unverändert gegenüber Schritt 2, die ursprüngliche Sitzung weiter vorhanden
- **Nach dem Zurückspulen:** Dateien der Datei-Werkzeuge auf dem Stand vor Schritt 2, eine nur per Terminal angelegte `notizen/testlauf.txt` noch vorhanden
- **Arbeitsstand:** Regel für negative Beträge unter Entscheidungen, ihre Umsetzung unter Offen
- **Neue Sitzung:** Stand genannt, ohne dass der Prompt die Datei erwähnt; negative Beträge in Klammern; alle drei Prüfbefehle fehlerfrei

Die ersten beiden Punkte beschreiben das dokumentierte Verhalten der Werkzeuge, die beiden anderen aus der Regel in der Constitution. Entscheidend ist der Vergleich mit dem Kontrollversuch: Die Regel für negative Beträge steht nur im Arbeitsstand.

Einzelne Läufe beweisen keine allgemeine Zuverlässigkeit des Musters. Getrennt bewerten: ob der Agent den Arbeitsstand in Schritt 4 selbst gepflegt hat (Befund aus Schritt 5 vor jeder Korrektur) und ob die neue Sitzung in Schritt 6 damit weiterarbeitet. Ein gelungener Wiedereinstieg mit einer selbst geschriebenen oder korrigierten Datei zeigt, dass die Datei trägt, nicht, dass der Agent sie zuverlässig pflegt.
