# Kapitel 21 – Ein Wechselkurs-Tool am Tip Splitter anbinden

Begleitdatei zum Praxisabschnitt von Kapitel 21 („Werkzeuge anbinden: Function Calling, MCP und Tool Search“, Abschnitt „Ein Wechselkurs-Tool am Tip Splitter anbinden“). Die Schritte entsprechen den Schritten 1 bis 3 und „Ergebnis prüfen“ im Kapitel; Befehle, Konfiguration und Prompts stehen dort wortgleich.

**Status:**

- Server, Kommandozeilenprogramm und Tests am 29.11.2026 nach der Korrektur erneut ausgeführt (Node.js 22.23.5, npm 10.9.9), die Tests ohne Netzzugriff: 19 von 19 bestanden, `npm run lint` (`eslint . --max-warnings 0`) und `npm run typecheck` fehlerfrei. Protokoll: `protokoll-2026-11-29.txt`. Auch der Befehl mit `anfragen/tools-list.json` aus Schritt 1 ist so ausgeführt.
- Spezifikationstreue: `test/schema.test.ts` prüft die Antworten auf `server/discover`, `tools/list`, `tools/call` (auch im Fehlerfall) und den Fehler -32022 gegen das JSON-Schema der Revision 2026-07-28 (`testdaten/mcp-schema-2026-07-28.json`, Kopie aus dem Repository `modelcontextprotocol`, Commit `1f91d49`, mit ajv 8.20.0). Gegenprobe: Ohne `ttlMs`/`cacheScope` schlägt der Test fehl.
- Mit GitHub Copilot (Copilot-Harness) oder Claude Code als Host: **ungeprüft; die Übung führst Du selbst durch.** Offen ist insbesondere, welche Protokollrevision die Hosts mit dem Server aushandeln und ob eine gemeinsame `.mcp.json` beide Werkzeuge versorgt.
- Die Kurse in `wechselkurs-server/testdaten/ezb-testkurse.xml` sind **fiktiv**. Das Format folgt der täglichen XML-Datei der EZB. Ob das Buch die EZB-Referenzkurse als Datenquelle verwendet und wie die Tagesdatei bezogen wird, entscheidet der Autor.
- Node.js 26 LTS: ungeprüft.

## Inhalt

| Datei | Inhalt |
|---|---|
| `wechselkurs-server/src/kurse.ts` | Fachlicher Kern: Kursdatei im EZB-Format lesen, Euro-Betrag in Cent umrechnen, Fehlermeldungen mit verfügbaren Währungen |
| `wechselkurs-server/src/server.ts` | MCP-Server über stdio nach Revision 2026-07-28: `server/discover`, `tools/list`, `tools/call`; Pflichtfelder `protocolVersion` und `clientCapabilities` in `_meta` jeder Anfrage (fehlen sie, -32602), `UnsupportedProtocolVersionError` (-32022), `ttlMs` und `cacheScope` in den cachebaren Ergebnissen; für ältere Hosts zusätzlich `initialize` (Server für beide Epochen); Protokolle nur auf stderr |
| `wechselkurs-server/src/server-sdk.ts` | Dieselbe Umrechnung mit dem offiziellen TypeScript-SDK v2 (`@modelcontextprotocol/server` 2.4.0, `zod` 4.6.7): `McpServer`, `registerTool`, `serveStdio` (beide Revisionen); getestet, nicht die Übungsvariante |
| `wechselkurs-server/src/kurs.ts` | Dieselbe Umrechnung als Kommandozeilenprogramm (`--help`), für den Vergleich Kommandozeile gegen MCP |
| `wechselkurs-server/test/` | `node:test`: Kern (7 Tests), Protokoll über stdio als Unterprozess (6 Tests), Antworten gegen das Schema (4 Tests), SDK-Variante über stdio gegen das Schema und mit `initialize` (2 Tests) |
| `wechselkurs-server/anfragen/tools-list.json` | Eine Anfrage `tools/list` mit allen Pflichtfeldern, wie ein Host sie schickt (eine Zeile, wie stdio es verlangt) |
| `wechselkurs-server/testdaten/mcp-schema-2026-07-28.json` | JSON-Schema der Spezifikation 2026-07-28 (Kopie, Commit `1f91d49`) |
| `wechselkurs-server/testdaten/ezb-testkurse.xml` | Fiktive Testkurse: USD 1,1000, JPY 160,00, GBP 0,8500, CHF 0,9500, Datum 2026-11-27 |
| `mcp.json.beispiel` | Vorlage für die `.mcp.json` im Wurzelverzeichnis des Tip Splitter |
| `protokoll-2026-11-29.txt` | Lauf der Tests, des Lint-Gates und der Typprüfung |

Der Übungsserver `src/server.ts` kommt bewusst ohne SDK aus: Das Protokoll bleibt sichtbar (wenige Nachrichten in einer Datei), er hat keine Laufzeitabhängigkeit und läuft ohne Netzzugriff. Für eigene Server in der Praxis ist das offizielle SDK der richtige Weg. Stand 29.11.2026 (npm, selbst nachgesehen): Die stabile Linie ist v2, `@modelcontextprotocol/server` 2.4.0 (seit 2.0.0 vom 27.07.2026), laut Paket-README mit Umsetzung der Spezifikation 2026-07-28; das ältere Paket `@modelcontextprotocol/sdk` (v1, 1.32.2) führt als neueste Revision 2025-11-25. `src/server-sdk.ts` zeigt die SDK-Variante. Das Tool liest nur die Datei aus `KURSE_DATEI`; es hat keinen Netzzugriff.

Gestaltung nach dem Kapitel: ein einziges, schmales Tool mit Namensraum (`ezb_…`), Betrag als ganze Zahl in Cent (Poka-Yoke), knappe Antwort mit Kurs und Kursdatum, Ausführungsfehler mit `isError` und dem Hinweis, was gültig ist; Protokollfehler (unbekanntes Tool) als JSON-RPC-Fehler. Gerundet wird kaufmännisch auf zwei Nachkommastellen, bei JPY, ISK und KRW auf ganze Einheiten.

## Startzustand

Tip Splitter in einem beliebigen Stand mit sauberem Arbeitsverzeichnis, etwa am Ende von Kapitel 20. Der Server ändert den Tip Splitter nicht; die Umrechnung ist eine Fähigkeit des Agenten (Handout: „keine Währungsumrechnung“ im Produkt).

## Schritt 1: Den Server prüfen, bevor er startet

Node.js ab 22.18 (führt `.ts` direkt aus).

```bash
SERVER=~/mcp/kurs
mkdir -p ~/mcp
cp -r <buch>/code/tip-splitter/21-mcp-tools/wechselkurs-server "$SERVER"
cd "$SERVER"
npm ci
npm test
```

```bash
KURSE_DATEI=testdaten/ezb-testkurse.xml \
  node src/server.ts < anfragen/tools-list.json
```

Erwartet (selbst ausgeführt): auf stdout eine JSON-Zeile, die so beginnt: `{"jsonrpc":"2.0","id":1,"result":{"resultType":"complete","ttlMs":3600000,"cacheScope":"public","tools":[{"name":"ezb_euro_umrechnen",…`; auf stderr zwei Zeilen:

```text
[wechselkurs-server] Kursdatei testdaten/ezb-testkurse.xml, Kursdatum 2026-11-27, 4 Währungen
[wechselkurs-server] Host spricht Revision 2026-07-28
```

In PowerShell kopierst Du mit `Copy-Item -Recurse`; die Umleitung `<` schreibst Du dort als `Get-Content anfragen/tools-list.json | node src/server.ts` (ungeprüft), `KURSE_DATEI` setzt Du mit `$env:KURSE_DATEI = "testdaten/ezb-testkurse.xml"`.

## Schritt 2: Den Server im Projekt registrieren

`mcp.json.beispiel` als `.mcp.json` ins Wurzelverzeichnis des Tip Splitter kopieren und `/home/du` durch das eigene Heimatverzeichnis ersetzen. Die Datei enthält Pfade des eigenen Rechners: nicht einchecken. Server im Werkzeug starten (Copilot: „MCP: List Servers“; Claude Code: Rückfrage beim Start, danach `/mcp`). Kontextanteil ablesen (Claude Code: `/context all`; Copilot: Chat Debug View).

## Schritt 3: Den Agenten rechnen lassen

Neue Sitzung, dann:

```text
Eine Person zahlt beim Tip Splitter 55,00 Euro. Rechne den Betrag mit dem Wechselkurs-Tool in US-Dollar um und nenne Kurs und Kursdatum.
```

Erwartet: Aufruf `ezb_euro_umrechnen` mit `{"betragCent": 5500, "zielwaehrung": "USD"}`, Ergebnis `55.00 EUR = 60.50 USD (Referenzkurs 1.1 vom 2026-11-27)`.

In derselben Sitzung:

```text
Rechne denselben Betrag in die Währung XYZ um.
```

Erwartet: Ergebnis mit `isError: true` und `Für XYZ gibt es keinen Referenzkurs. Verfügbar: CHF, GBP, JPY, USD.`; der Agent nennt keinen eigenen Kurs.

Optionaler Vergleich: Server abschalten, neue Sitzung, dieselben Aufträge mit dem Hinweis auf `node ~/mcp/kurs/src/kurs.ts --help` und auf die Umgebungsvariable `KURSE_DATEI=~/mcp/kurs/testdaten/ezb-testkurse.xml` (ohne sie endet das Programm mit „KURSE_DATEI fehlt.“).

## Ergebnis

Der Ablauf stimmt, wenn alle Prüfpunkte zutreffen:

- **Tool-Aufruf:** `ezb_euro_umrechnen`, `betragCent` 5500, `zielwaehrung` `USD`
- **Ergebnis:** 60,50 USD, Kurs 1,1, Kursdatum 27.11.2026
- **Fehlerfall:** Hinweis auf fehlenden Kurs, kein erfundener Kurs
- **Kontextkosten:** Tokens des Tools vor und nach dem ersten Aufruf
