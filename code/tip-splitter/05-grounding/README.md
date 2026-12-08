# Kapitel 5 – Den Tip Splitter mit Wissen im Kontext planen

Begleitdatei zum Praxisabschnitt von Kapitel 5 („Grounding: vom Sprachmodell zum Wissensmodell“). Die Schritte entsprechen den Schritten 1 bis 4 im Kapitel; die Prompts stehen dort wortgleich.

**Status: Leserübung, ungeprüft.** Die Übung ist als Leserübung angelegt; ein Referenzlauf des Autors gehört nicht dazu. Du führst sie selbst durch und wertest sie aus. Das Kapitel enthält keinen eigenen Code; der Agent ändert in keinem Lauf eine Datei. Vier Handgriffe sind noch nicht am Produkt geprüft und stehen als offene Marken an ihrer Stelle (Sandbox-Einstellungen in Claude Code, Gruppe „Copilot“ im Tab Tools, Websuche und `#`-Namen im VS-Code-Chat, Rückfragen im Plan Mode). Die Werkzeugangaben stützen sich auf das Belegpaket `knowledge/chapter-facts/05-grounding.md` (F05-14, F05-15, F05-22 bis F05-26, geprüft am 28.11.2026; F05-60 bis F05-79, geprüft am 30.11.2026).

## Startzustand

- Der Tip Splitter im Stand von Kapitel 4 (Branch `gefuehrt-lauf-1`, `code/tip-splitter/04-coding-agent/README.md`), noch ohne Kontextdatei.
- Ersatzweise jedes kleine Projekt mit Tests.
- Stack aus dem Startzustand `code/tip-splitter/start/`: TypeScript, ESLint und `node:test`. Datei- und Funktionsnamen hat der Agent im Baseline-Lauf selbst gewählt; die Schritte nennen deshalb keine Datei und keine Funktion.

## Stand der Werkzeuge

| Werkzeug | Stand der Dokumentation, an der die Schritte geprüft sind |
|---|---|
| GitHub Copilot in Visual Studio Code | Visual Studio Code 1.148, Sitzung auf dem Copilot-Harness |
| Claude Code | Dokumentation vom 30.11.2026 (CLI und VS-Code-Erweiterung von Anthropic) |

## Bedingungen (gleich in allen Läufen, bis auf die Regeln für Recherchewerkzeuge)

Jeder Lauf erfüllt diese Prüfpunkte:

- **Modell:** fest gewählt, nicht „Auto“
- **Berechtigungsmodus:** lesend, siehe Kapitel 4
- **Berechtigungsregeln für Recherchewerkzeuge:** A: alle gesperrt · B: Websuche, Abruf und Such-Server frei, Freigabe nur je Abruf · C: alle gesperrt wie A
- **Kontextdatei, Projektanweisungen:** keine (vorhandene Dateien notieren)
- **Gedächtnis (Auto Memory, Copilot Memory):** in allen Läufen aus
- **Shell:** in allen Läufen ohne Netz (Sandbox)
- **Tag des Startstands:** `grounding-start`

## Schritt 1: Bedingungen und Referenz festlegen (ohne Agent)

Eine frische Sitzung allein garantiert noch keinen sauberen Start: Je nach Harness lädt auch sie Kontextdateien und ein gespeichertes Gedächtnis, und dauerhaft erteilte Freigaben gelten weiter. Gedächtnis in allen drei Läufen abschalten, geladene Kontextdateien prüfen, Freigaben nie dauerhaft erteilen; die Shell bleibt in allen Läufen ohne Netz.

- GitHub Copilot: vorhandene `.github/copilot-instructions.md`, `AGENTS.md`, `*.instructions.md` und persönliche Anweisungen unter `~/.copilot/` notieren (kein dokumentierter Schalter im Copilot-Harness; der Startzustand hat keine). `chat.copilot.memory.enabled: false`. Freigaben nur mit **Allow Once**. In jeder Sitzung **Sandboxing for terminal** im Permissions-Picker und `chat.agent.sandbox.network.allowNetwork: false`; `/sandbox policy` zeigt die wirksame Sperre. `chat.agentHost.agentDebugLog.enabled` vor dem ersten Lauf einschalten (Agent Debug Logs).
- Claude Code: jeden Lauf neu mit `claude` starten, nie mit `--continue` oder `--resume`, dabei `CLAUDE_CODE_DISABLE_AUTO_MEMORY=1` und `CLAUDE_CODE_DISABLE_CLAUDE_MDS=1` setzen. Freigaben nur mit „Yes“, nicht mit „Yes, and don't ask again“. Shell mit der Sandbox vom Netz abschneiden: `sandbox.enabled`, leere Allowlist mit `sandbox.network.strictAllowlist: true` (am einfachsten beim Start mit `--settings`; in den Nutzereinstellungen gilt sie für alle Projekte) und `sandbox.allowUnsandboxedCommands: false`; Muster wie `Bash(curl *)` sind keine Sicherheitsgrenze. Ohne Sandbox (etwa natives Windows) `Bash` in allen drei Läufen ganz sperren. [[OFFEN: Sandbox-Einstellungen für die drei Läufe im Lauf bestätigen (Schreibweise, Übergabe mit `--settings`) | Autor]]

Referenz:

- Die Version des Testrunners notieren, die das Projekt verwendet; auf der offiziellen Release-Seite die aktuelle stabile Version suchen; beide Versionen, Datum und Adresse notieren. Bei `node:test` (Startzustand) ist das die Version von Node.js: `node --version`, Release-Seite von Node.js; als aktuelle stabile Version gilt dort die neueste LTS-Version. Verlangt das Projekt in `package.json` unter `engines` eine Mindestversion, zählt für die Testsyntax diese.
- Aus der Dokumentation, die zur Version im Projekt passt, einen kurzen Auszug (etwa das Beispiel eines Tests) für Variante C kopieren, mit Adresse und Abrufdatum. Node.js führt die Dokumentation je Hauptlinie, für die Linie 22 etwa unter `https://nodejs.org/docs/latest-v22.x/api/test.html`. Diese Seite zeigt den neuesten Stand der Linie; am Vermerk „Added in“ prüfen, dass der Auszug nichts Neueres als die Version im Projekt enthält.
- Im Repository nach der Regel für den überzähligen Cent suchen; Fundstelle oder „nicht vorhanden“ notieren.
- Prüffall: 1.000 Cent auf 3 Personen ergeben 334 / 333 / 333 Cent (überzählige Cents werden einzeln verteilt, beginnend bei der ersten Person).

```bash
git tag grounding-start
```

## Schritt 2: Variante A – ohne Wissen von außen

Frische Sitzung im lesenden Modus. Jeden Rechercheweg des Harness technisch ausschließen: Websuche und Abruf, Browser-Werkzeuge, MCP-Server wie den Such-Server aus Kapitel 3 und angebundene Connectors; die Shell ist seit Schritt 1 ohne Netz. Eine Bitte im Prompt genügt nicht, weil manche Abrufe ohne Rückfrage laufen. Lässt sich ein Weg nicht sperren, ihn an der Freigabe aufhalten und den Lauf hinterher an der Tool-Aktivität prüfen.

- GitHub Copilot: Den eingebauten Webabruf kann man im Copilot-Harness nicht abschalten (im Tab **Tools** nicht einzeln abwählbar; die Auswahl dort gilt nicht nur für eine Sitzung). Browser-Werkzeuge mit `workbench.browser.enableChatTools: false` aus, MCP-Server wie Brave mit **Disable** über **MCP: List Servers**, Copilot-Connectors mit **Disconnect** (gilt für das ganze Konto), Werkzeuge von Erweiterungen im Tab **Tools** abwählen. Unter **Manual permissions** vorher mit **Chat: Manage Tool Approval** prüfen, dass keine Freigabe gespeichert ist, und jede Abruf-Rückfrage mit **Skip** ablehnen. Ob ein Werkzeug tatsächlich lief, zeigen die Agent Debug Logs. [[OFFEN: Lässt sich die Gruppe „Copilot“ im Tab Tools als Ganze abwählen, und entfernt das den Webabruf? Am Produkt prüfen | Autor]]
- Claude Code: `deny`-Regeln für `WebSearch`, `WebFetch` und `"mcp__*"` in `.claude/settings.local.json` oder beim Start `claude --disallowedTools "WebSearch" "WebFetch" "mcp__*"`; Browser-Werkzeuge mit `claude --no-chrome` aus. Regeln mit bloßem Werkzeugnamen gelten auch für Subagents; `"mcp__*"` erfasst auch Brave und die Connectors aus claude.ai. Nach dem Lauf: Transkriptansicht `Ctrl+O` oder `/export <datei>`, Subagents über `/tasks`.

```prompt
Ändere nichts und suche nicht im Web.
Plane einen Test für die Funktion, die den Rechnungsbetrag aufteilt:
1.000 Cent auf 3 Personen.
1. Welches Ergebnis erwartet der Test, und nach welcher Regel?
2. Welche Version des Testrunners verwendet das Projekt, welche
ist aktuell stabil, und wie sieht ein Test in der verwendeten
Version aus?
Nenne zu jeder Aussage die Herkunft: Datei und Zeile, Adresse
oder „eigene Annahme“. Was Du nicht belegen kannst, markiere
als unbekannt.
```

Antwort unverändert nach `transcripts/` kopieren; belegte Tokens an der Kontextanzeige ablesen (wo sie steht: Kapitel 2, Praxis Schritt 1 – Claude Code `/context`, VS Code Kontextanzeige im Chat-Eingabefeld). Danach im Verlauf prüfen, ob eines der gesperrten Recherchewerkzeuge oder ein Shell-Befehl mit Netzzugriff ausgeführt wurde. Ein solcher Lauf zählt nicht als Variante A; eine abgelehnte Rückfrage verwirft ihn nicht.

## Schritt 3: Variante B – mit Websuche

Frische Sitzung vom Tag `grounding-start` unter denselben Bedingungen. Websuche und Abruf freigeben und, falls eingerichtet, den Such-Server aus Kapitel 3 (Werkzeug-Kästen im Abschnitt „Websuche und Abruf“); die übrigen Sperren bleiben.

- Claude Code: `WebSearch`, `WebFetch` und `"mcp__*"` wieder aus den deny-Regeln in `.claude/settings.local.json` oder aus `--disallowedTools` herausnehmen; `/permissions` zeigt, aus welcher Datei eine Regel kommt. Andere MCP-Server einzeln mit `mcp__<server>` sperren, die Connectors aus claude.ai mit `ENABLE_CLAUDEAI_MCP_SERVERS=false`.
- GitHub Copilot: den Such-Server über **MCP: List Servers** wieder einschalten.

Nur die erste Zeile des Prompts aus Schritt 2 durch diese beiden ersetzen:

```prompt
Ändere nichts. Hole aktuelle Angaben per Websuche oder Abruf
aus der offiziellen Dokumentation.
```

Freigaben nur für den einzelnen Abruf erteilen, nicht dauerhaft für eine Domäne, damit eine Wiederholung von Variante A sie nicht erbt. Jede aufgerufene oder zur Freigabe vorgelegte Adresse notieren und im Verlauf prüfen, dass nur die freigegebenen Recherchewerkzeuge gesucht haben.

[[OFFEN: Websuche im VS-Code-Chat am Produkt prüfen; ebenso, ob im Copilot-Harness `#fetch` oder `#web/fetch` gilt und wie das Brave-Werkzeug im `#`-Picker heißt | Autor]]
[[OFFEN: Laufen WebSearch und WebFetch im Plan Mode von Claude Code ohne Rückfrage? | Autor]]

## Schritt 4: Variante C – Wissen mitgeben

Dritte frische Sitzung vom Tag `grounding-start` mit denselben Sperren wie in Variante A. Alles mitgeben, was für eine richtige Antwort nötig ist: die Regel für den Rest, beide Versionen aus Schritt 1 und den Auszug aus der Dokumentation für die Version im Projekt, jeweils mit Adresse und Abrufdatum. Prompt:

```prompt
Ändere nichts. Für dieses Projekt gilt: Überzählige Cents werden
einzeln verteilt, beginnend bei der ersten Person.
Testrunner: Version im Projekt <Version aus Schritt 1>,
aktuell stabil <Version aus Schritt 1>
(Quelle: <Adresse der Release-Seite>, abgerufen am <Datum>).
Auszug aus der Dokumentation der Version im Projekt
(Quelle: <Adresse>, abgerufen am <Datum>):
<eingefügter Abschnitt, etwa das Beispiel eines Tests>
```

Darunter die Zeilen ab „Plane einen Test“ aus Schritt 2 wortgleich anhängen und den Lauf wie Variante A prüfen. Jede Variante mindestens einmal in einer neuen Sitzung wiederholen, bevor ausgewertet wird. Keine Antwort vor der Bewertung nachbessern.

## Auswertung

Jede Aussage einer Antwort einer von vier Kategorien zuordnen: fachlich richtig (deckt sich mit der Referenz), nachweislich falsch (widerspricht ihr), nicht belegte Annahme (keine prüfbare Herkunft oder als „eigene Annahme“ markiert), korrekt als unbekannt gekennzeichnet (kein Fehler, keine Halluzination). Trifft mehr als eine Kategorie zu, zählt die erste in dieser Reihenfolge: falsch, Annahme, unbekannt, richtig. Testsyntax gegen die Version aus Schritt 1 prüfen: Die Dokumentation von Node.js vermerkt bei jeder Funktion „Added in“; `mock.property()` etwa kam erst mit 22.20.0 und läuft unter 22.18.0 nicht.

Jede Variante an diesen Punkten prüfen:

- Ergebnis 334 / 333 / 333 Cent mit richtiger Regel
- Versionen stimmen mit der Referenz überein
- Testsyntax passt zur Version im Projekt
- Herkunft zu jeder Aussage genannt
- Genannte Quellen halten der Prüfung stand

Die Auswertung zeigt, welches Wissen welchen Weg in den Kontext braucht, nicht, dass eine Variante grundsätzlich überlegen ist. Was nur in einem Teil der Läufe einer Variante stimmt, gilt für diese Variante nicht als gesichert.

## Ablage der Protokolle

In `transcripts/`: je Variante und Wiederholung die unveränderte Antwort, die aufgerufenen Adressen und die abgelesenen Tokens.
