# Kapitel 6 – Den Kontext am Tip Splitter sichtbar machen

Begleitdatei zum Praxisabschnitt von Kapitel 6 („Das effektive Kontextfenster: Context Rot“). Die Schritte 1 bis 5 entsprechen den Schritten 1 bis 5 im Kapitel; die Prompts stehen dort wortgleich. Stand nach Lektorat Runde 1 (30.11.2026).

**Status: Leserübung, ungeprüft.** Ausgeführt wurde noch kein Agentenlauf. Die Übung ist für Deine eigenen Läufe gedacht; das Buch veröffentlicht keine Messwerte. Jeder Handgriff in den Werkzeugen steht so in der Herstellerdokumentation (Belegpaket `knowledge/chapter-facts/06-context-rot-teil-b.md`, Abschnitt 8, `06-context-rot-teil-f.md`, F06-110 bis F06-125, und `06-context-rot-teil-h.md`, F06-H01 bis F06-H12, geprüft am 30.11.2026).

Die Schritte 1 und 2 ändern keine Projektdatei. Schritt 2 schreibt in Claude Code aber in Deine Benutzereinstellungen; der Wert gilt je Modell, auch in späteren Sitzungen, bis Du ihn zurücksetzt. Schritt 3 (Vergleich) arbeitet auf eigenen Branches. Schritt 4 ändert Projektdateien erst mit der Folgeaufgabe am Ende; Schritt 5 ändert keine Projektdatei.

## Startzustand

- Dein Tip-Splitter-Projekt im Stand von Kapitel 4: der Branch `gefuehrt-lauf-1` (`code/tip-splitter/04-coding-agent/README.md`), hervorgegangen aus der Baseline `baseline-lauf-1` aus Kapitel 1, noch ohne Kontextdatei. Kapitel 5 ändert keine Projektdatei.
- Das Gerüst stammt aus `code/tip-splitter/start/` (Einrichtung: `code/tip-splitter/README.md`): TypeScript, ESLint und der Test-Runner von Node.js (`node:test`). Datei- und Funktionsnamen hat der Agent im Baseline-Lauf selbst gewählt; die Schritte nennen deshalb keine Datei und keine Funktion.
- Unabhängige Akzeptanztests: `code/tip-splitter/akzeptanztests/rechnung.akzeptanz.test.ts`, Anbindung nach der `README.md` dort.
- Hast Du den Stand nicht zur Hand, nimm ein beliebiges kleines Projekt.

## Stand der Werkzeuge

| Werkzeug | Stand der Dokumentation, an der die Schritte geprüft sind |
|---|---|
| GitHub Copilot in Visual Studio Code | Visual Studio Code 1.148, Sitzung auf dem Copilot-Harness |
| Claude Code | 2.1.332; der Befehl `/autocompact` setzt 2.1.221 oder neuer voraus |

## Schritt 1: Den Füllstand ablesen

**GitHub Copilot**

1. Öffne das Projekt in VS Code und wähle im Chat „New Chat“ (`+`).
2. Prüfe im Chat-Eingabefeld: Session Target „Copilot“, Agent „Agent“ und ein festes Modell. Wähle für die Ablesung nicht „Auto“, sonst kannst Du das Modell nicht benennen.
3. Fahre vor dem ersten Prompt mit dem Mauszeiger über die Füllstandsanzeige („context window control“) im Chat-Eingabefeld. Es erscheinen Tokenzahlen und eine Aufschlüsselung nach Kategorien. Ein Klick öffnet dieselbe Übersicht mit der Schaltfläche „Compact Conversation“.
4. Zeigt die Anzeige vor der ersten Anfrage noch nichts, sende eine möglichst kleine Anfrage und lies danach ab.

**Claude Code**

1. Starte `claude` im Projektordner. Jede neue Sitzung beginnt mit einem frischen Kontextfenster.
2. Gib vor der ersten Nachricht `/context` ein. Die Ausgabe ist ein farbiges Raster mit einer Aufschlüsselung nach Kategorien und mit Hinweisen, was viel Platz belegt. Im Vollbildmodus zeigt `/context all` die Einzelposten.

**In beiden Werkzeugen:** Notiere die belegten Tokens, die Größe des Kontextfensters und die Kategorien der Aufschlüsselung mit dem größten Anteil. Gib dann diesen Leseauftrag und lies erneut ab (Copilot: Mauszeiger über die Füllstandsanzeige; Claude Code: `/context`).

```prompt
Lies den Quellcode dieses Projekts.
Beschreibe in höchstens fünf Sätzen, wie der Rechnungsbetrag
auf die Personen aufgeteilt wird.
Nenne zu jeder Aussage die Datei und die Zeile, auf die Du Dich stützt.
Ändere keine Datei.
```

## Schritt 2: Den Schwellenbereich berechnen und einstellen

Der Schwellenbereich folgt der Best Practice aus Kapitel 6 und gilt für Kontextfenster von 200.000 bis 400.000 Tokens und von einer Million Tokens.

| Kontextfenster | Anteil | Empfohlener Schwellenbereich für präventives Context Management |
|---|---|---|
| 200.000 Tokens | 40 bis 60 % | 80.000 bis 120.000 Tokens |
| 300.000 Tokens | 40 bis 60 % | 120.000 bis 180.000 Tokens |
| 400.000 Tokens | 40 bis 60 % | 160.000 bis 240.000 Tokens |
| 1.000.000 Tokens | 15 bis 25 % | 150.000 bis 250.000 Tokens |

1. Nimm die Größe des Kontextfensters aus Schritt 1.
2. Berechne den Schwellenbereich: 40 bis 60 % bei 200.000 bis 400.000 Tokens, 15 bis 25 % bei einer Million Tokens.
3. Notiere die untere und die obere Grenze. Die untere markiert den Beginn des aktiven Context Management, die obere den Punkt, an dem spätestens die Entscheidung zwischen Compaction und neuer Sitzung ansteht.

Zeigt Deine Anzeige eine andere Größe, wähle für die Übung am besten ein Modell aus einem dieser Bereiche. Bleibst Du bei Deinem Modell, orientierst Du Dich an den Warnsignalen aus der Checkliste des Kapitels, an der Komplexität der Aufgabe und am tatsächlichen Verhalten Deines Agenten. Die Schritte 3 bis 5 setzen keinen Schwellenbereich voraus.

**GitHub Copilot**

1. Copilot verdichtet automatisch, wenn sich das Kontextfenster füllt; eine Einstellung, mit der Du den Zeitpunkt vorziehst, dokumentiert VS Code nicht. Notiere deshalb Deinen Schwellenbereich als Marke und behalte den Füllstand im Blick.
2. An Deiner Marke handelst Du selbst: `/compact` eingeben, die Füllstandsanzeige anklicken und „Compact Conversation“ wählen, oder eine neue Sitzung beginnen. Die Handgriffe behandelt Kapitel 9.

**Claude Code**

Empfehlung für ein Kontextfenster von 1.000.000 Tokens: Die automatische Compaction greift als Sicherheitsnetz bei ungefähr 120.000 bis 150.000 tatsächlich belegten Tokens. Bei kleineren Kontextfenstern richtet sich die Einstellung nach dem empfohlenen Schwellenbereich aus der Tabelle oben, soweit der zulässige Bereich ab 100.000 Tokens es erlaubt. Der Schwellenbereich von 150.000 bis 250.000 Tokens bleibt der Korridor für Deine eigene Entscheidung.

1. Gib `/autocompact` ohne Argument ein. Ein Dialog zeigt das eingestellte Auto-Compact-Fenster; geht eine Umgebungsvariable oder eine verwaltete Einstellung vor, meldet der Befehl das.
2. Stelle das Fenster mit `/autocompact <Wert>` ein (zulässig: 100.000 bis 1 Million Tokens, als Tokenzahl oder mit `k`). Der eingestellte Wert ist die Größe des Auto-Compact-Fensters und nicht der Auslösepunkt: Claude Code verdichtet spätestens dort, je nach Ausgabereserve auch etwas früher. Wähle den Wert so, dass die Compaction im empfohlenen Bereich greift.
3. Prüfe: `/autocompact` erneut ohne Argument; der Dialog zeigt den neuen Wert.
4. Wo die Automatik in Deiner Sitzung tatsächlich greift, siehst Du, wenn Du regelmäßig mit `/context` abliest: Der letzte Wert vor der Meldung „Conversation compacted“ zeigt, wie voll der Kontext zu diesem Zeitpunkt war.
5. Zurück zum Standard: `/autocompact auto`. Die Einstellung wirkt über die Sitzung hinaus und gilt je Modell.

## Schritt 3: Frischen und gewachsenen Kontext vergleichen

Ziel: beobachten, was thematisch verwandte Vorgeschichte ausmacht. Gleiche Aufgabe, gleicher Projektstand, identische Modell- und Reasoning-Einstellungen, möglichst auch derselbe Harness, dieselben verfügbaren Werkzeuge und dieselben Projektanweisungen; einmal frischer, einmal gewachsener Arbeitskontext. Vor den Läufen stehen unabhängige Akzeptanztests fest, die der Agent nicht ändert und die außerhalb der Branches der Läufe liegen. Als Grundlage eignen sich die Fälle in `code/tip-splitter/akzeptanztests/rechnung.akzeptanz.test.ts`; einen Fall für den Standardsatz von 10 % ergänzt Du selbst, mit einem Aufruf ohne Trinkgeldsatz. In beiden Läufen liest Du vor dem Programmierauftrag die belegten Tokens ab. Wiederhole das Paar mehrmals; ein einzelnes Paar von Läufen kann gleich ausfallen.

1. Erledige in einer Sitzung zwei oder drei kleine, thematisch verwandte Aufgaben am Projekt, zum Beispiel eine Eingabeprüfung für die Personenzahl und ein einheitliches Ausgabeformat der Beträge.
2. Committe den Stand und markiere ihn: `git tag vergleich-start`.
3. **Lauf B (gewachsener Kontext):** Stelle in derselben Sitzung die Vergleichsaufgabe. Sichere das Ergebnis: `git switch -c lauf-b` und committen.
4. **Lauf A (frischer Kontext):** `git switch --detach vergleich-start`, dann `git switch -c lauf-a`. Beginne eine neue Sitzung mit demselben Modell und stelle die Vergleichsaufgabe wortgleich. Committen.
5. Bewerte beide Branches nach den Kriterien unten. Unnötige Änderungen zählst Du mit `git diff --stat vergleich-start lauf-a` und `git diff --stat vergleich-start lauf-b`.

Vergleichsaufgabe (steht wortgleich im Kapitel):

```prompt
Erweitere das Projekt um drei Anforderungen:
1. Der Trinkgeldsatz ist frei wählbar; ohne Angabe gilt 10 %.
2. Jeder Anteil wird auf ganze Cent gerundet; die Summe der
   Anteile entspricht dem Gesamtbetrag. Überzählige Cents werden
   einzeln verteilt, beginnend bei der ersten Person.
3. Tests decken drei Fälle ab, darunter einen mit Rundungsrest.
Ändere nichts außerhalb dieser Anforderungen.
```

Den Trinkgeldsatz nimmt Dein Stand seit Kapitel 1 als Eingabe entgegen (Prompt in `code/tip-splitter/01-betriebsarten-einordnen/README.md`); die Aufgabe ergänzt den Standardwert und legt die Rest-Cent-Regel des Tip Splitter verbindlich fest (110,00 Euro auf drei Personen ergeben 36,67 / 36,67 / 36,66 Euro, Akzeptanzfall 1). Das Kriterium „Anforderungen erfüllt“ zählt die drei nummerierten Anforderungen. „Nichts außerhalb dieser Anforderungen“ ist keine vierte Anforderung, sondern das Kriterium „Unnötige Änderungen“.

**Bewertungskriterien** (für beide Läufe dieselben):

- Anforderungen erfüllt (von drei)
- Unabhängige Akzeptanztests bestanden
- Unnötige Änderungen (Dateien, Zeilen außerhalb des Auftrags)
- Nötige Korrekturrunden

## Schritt 4: Eine gezielte manuelle Compaction durchführen

Ziel: eine Compaction selbst auslösen, mit einer Fokus-Anweisung steuern und kontrollieren, was im erneuerten Arbeitskontext angekommen ist. Der Befehl `/compact` mit freiem Anweisungstext ist für beide Werkzeuge dokumentiert: in Claude Code als `/compact [instructions]`, in VS Code für Copilot-, Claude- und Local-Sitzungen (der Local-Harness ist abgekündigt). In VS Code geht die Compaction ohne Anweisung auch über die Füllstandsanzeige („Compact Conversation“).

1. Nimm die gewachsene Sitzung aus Lauf B (Schritt 3) oder erledige in einer neuen Sitzung zwei kleine Aufgaben am Projekt.
2. Lege im Chat zwei Regeln fest, die an keiner anderen Stelle stehen (Prompt unten, wortgleich im Kapitel).
3. Arbeite danach noch einen oder zwei kleine Aufträge ab, damit die Regeln nicht am Ende des Verlaufs stehen.
4. Lies die belegten Tokens ab (Copilot: Füllstandsanzeige; Claude Code: `/context`).
5. Führe die Compaction mit der Fokus-Anweisung aus (Prompt unten).
6. Lies die belegten Tokens erneut ab.
7. Stelle die Kontrollfrage (Prompt unten) und notiere, wie viele der zwei Regeln die Antwort nennt. Ergänze eine fehlende Regel noch nicht: Erst nach der bewerteten Folgeaufgabe trägst Du sie für die weitere Arbeit nach, am besten gleich in einer Kontextdatei. Stelle die Kontrollfrage in beiden Varianten wortgleich und an derselben Stelle, denn ihre Antwort steht danach im Arbeitskontext.
8. Gib eine kleine Folgeaufgabe, die Geldbeträge berührt, zum Beispiel die Ausgabe des Trinkgeldbetrags je Person. Prüfe im Diff, ob beide Regeln eingehalten sind: keine Geldbeträge als Gleitkommazahlen und keine zusätzliche Stelle, an der gerundet wird. Bewertet wird nur dieser Diff, denn der Code aus Kapitel 1 und 4 kann die Regeln bereits verletzen.
9. Optional, zum Vergleich: Wiederhole die Punkte 1 bis 8 in einer zweiten Sitzung vom selben Projektstand aus und gib in Punkt 5 nur `/compact` ohne Fokus-Anweisung ein.

Die zwei Regeln:

```prompt
Für die weitere Arbeit an diesem Projekt gelten zwei Regeln:
1. Geldbeträge werden intern ausschließlich als ganze Cent-Werte geführt.
2. Gerundet wird an genau einer Stelle im Code.
Bestätige beide Regeln in einem Satz. Ändere keine Datei.
```

Die Compaction mit Fokus-Anweisung:

```prompt
/compact Bewahre in der Zusammenfassung die beiden vereinbarten Regeln
zum Umgang mit Geldbeträgen, die Anforderungen der bisherigen Aufgaben,
den aktuellen Implementierungsstand und die offenen Punkte.
Entferne überholte Details und nicht mehr benötigte Tool-Ausgaben.
```

Die Kontrollfrage:

```prompt
Nenne die Regeln und Anforderungen, die für die weitere Arbeit
an diesem Projekt gelten, und den aktuellen Stand.
Lies dafür keine Datei und ändere keine Datei.
```

### Beispiel einer Fokus-Anweisung aus dem Kapitel

Das Kapitel zeigt im Abschnitt „Manuelle Compaction mit Fokus-Anweisungen“ dieses Beispiel des Autors. Es gehört zu keinem Schritt und steht hier, damit Kapitel und Begleitdatei wortgleich bleiben.

```prompt
/compact Konzentriere die Zusammenfassung auf die vereinbarten
Architekturentscheidungen, die Anforderungen des aktuellen Tickets,
den aktuellen Implementierungsstand und die noch offenen Aufgaben.
Bewahre außerdem die Gründe für verworfene Lösungsansätze, sofern sie
weiterhin relevant sind. Entferne überholte Details und nicht mehr
benötigte Tool-Ausgaben.
```

## Schritt 5: Eine Recherche an einen Subagent delegieren (optional)

Ziel: den Informationsfluss zwischen Hauptagent und Subagent beobachten. Konfiguration, eigene Subagents und parallele Arbeit gehören zu Kapitel 22. Beide Werkzeuge nehmen die Delegation in natürlicher Sprache entgegen.

1. Lies in einer Sitzung die belegten Tokens ab.
2. Gib den Auftrag unten (wortgleich im Kapitel).
3. Prüfe, ob tatsächlich delegiert wurde. Copilot: In der Antwort erscheint eine Subagent-Anzeige; „Open Subagent“ öffnet die delegierte Unterhaltung als Leseansicht. Claude Code: Im Verlauf erscheint eine Zeile mit dem Namen des Subagents und einer kurzen Aufgabenbeschreibung. Beschreibt der Agent nur, was ein Subagent tun würde, hat er nicht delegiert; in Claude Code nennst Du den Subagent dann ausdrücklich, etwa „Nutze den Explore-Subagent …“.
4. Lies erneut ab. Im Hauptkontext sollten nur der Delegationsauftrag und die Liste hinzukommen; die gelesenen Dateien sollten im Kontext des Subagents bleiben.
5. Wiederhole die Übung in einem größeren eigenen Projekt; am kleinen Tip Splitter fällt wenig Zwischenmaterial an.

```prompt
Nutze einen Subagent für die folgende Recherche:
Finde alle Stellen im Projekt, an denen Geldbeträge berechnet,
gerundet oder formatiert werden.
Der Subagent gibt nur eine Liste zurück: Datei, Zeile und ein Satz
je Fundstelle. Er ändert keine Datei.
```

## Erwartetes Ergebnis

- Die Projektdateien sind nach den Schritten 1, 2 und 5 unverändert.
- Der erste Wert ist größer als null: Eine frische Sitzung ist nicht leer.
- Der zweite Wert ist normalerweise größer als der erste, sofern das Werkzeug den Kontext zwischendurch nicht reduziert hat: Gelesene Dateien und die Antwort stehen im Verlauf.
- Hast Du einen Schwellenbereich berechnet, passt er zur abgelesenen Größe des Kontextfensters.
- Die Schwelle steht dort, wo Du sie gesetzt hast (Claude Code) oder notiert hast (Copilot).
- Nach der manuellen Compaction liegt der Füllstand unter dem Wert davor.

Deine Zahlen hängen von Werkzeug, Modell, Version und Projektstand ab; vergleichbar sind nur Läufe unter denselben Bedingungen. Zu prüfen bleibt in Schritt 4, ob die Kontrollantwort beide Regeln nennt und ob der Diff der Folgeaufgabe sie einhält. Ordne zum Schluss Deine Ablesungen in das Zonenmodell des Kapitels ein, sofern Du mit einer der behandelten Größen arbeitest.

Zeigen die Vergleichsläufe keinen eindeutigen Unterschied, ist auch das ein Ergebnis: Du weißt dann, welchen Füllstand Deine Sitzung nach einigen Aufgaben tatsächlich erreicht und in welche Zone er fällt. Die Compaction liefert in jedem Fall einen Befund: Die Kontrollantwort zeigt, was die Zusammenfassung erhalten hat, und der Diff der Folgeaufgabe, ob das für die weitere Arbeit genügt.

## Wenn es hakt

Für Copilot nennt die Dokumentation zu diesen Schritten kein Problem. Für `/autocompact` in Claude Code beschreibt sie vier Fälle.

| Symptom | Ursache laut Dokumentation | Abhilfe |
|---|---|---|
| `/autocompact` ist unbekannt | Der Befehl setzt Claude Code 2.1.221 oder neuer voraus. | `claude update` |
| Der Befehl meldet, dass ein anderer Wert gilt | Die Umgebungsvariable `CLAUDE_CODE_AUTO_COMPACT_WINDOW` ist gesetzt und geht vor, oder verwaltete Einstellungen der Organisation legen die Schwelle fest. | Variable entfernen; bei verwalteten Einstellungen bleibt es beim Wert der Organisation. |
| Nach einem Modellwechsel gilt wieder der Standard | Der Wert wird je Modell gespeichert. | Den Befehl für das neue Modell wiederholen. |
| Der Wert wird abgelehnt oder begrenzt | Zulässig sind 100.000 bis 1 Million Tokens, höchstens die Größe des Kontextfensters des Modells. | Einen Wert im Bereich wählen. |
