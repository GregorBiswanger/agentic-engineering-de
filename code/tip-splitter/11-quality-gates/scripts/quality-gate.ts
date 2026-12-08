// Quality Gate des Tip Splitter: Lint, Typprüfung und Tests in einem Lauf.
// Ohne Argument (Terminal, pre-commit, Pipeline): Bericht für Menschen,
// Exit-Code 1, sobald eine Prüfung rot ist.
// Mit --hook (Rundenende in Claude Code und GitHub Copilot): liest das
// Ereignis von stdin und antwortet mit genau einem JSON-Objekt auf stdout.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

type Befund = { pruefung: string; ausgabe: string };

const pruefungen = [
  { pruefung: "Lint", befehl: "npm run --silent lint" },
  { pruefung: "Typprüfung", befehl: "npm run --silent typecheck" },
  {
    pruefung: "Tests",
    befehl: "npm test --silent -- --test-reporter=tap",
  },
];

// Aus der TAP-Ausgabe nur die gescheiterten Tests mit ihrer Meldung und die
// Zusammenfassung: Der Agent soll die Stelle sehen, nicht den Stacktrace.
function kurzfassung(tap: string): string {
  const behalten: string[] = [];
  let imFehler = false;
  for (const zeile of tap.split("\n")) {
    if (zeile.trimStart().startsWith("not ok")) imFehler = true;
    if (/^\s+(code|stack):/.test(zeile)) imFehler = false;
    const summe = /^# (tests|pass|fail|skipped|todo) /.test(zeile);
    if (imFehler || summe) behalten.push(zeile);
  }
  return behalten.join("\n");
}

// Ein übersprungener oder als todo markierter Test lässt den Exit-Code
// bei 0. Deshalb liest das Gate die Zusammenfassung des Test-Runners.
function markierteTests(tap: string): string | undefined {
  const zahl = (name: string) => {
    const treffer = tap.match(new RegExp(`^# ${name} (\\d+)$`, "m"));
    return Number(treffer?.[1] ?? 0);
  };
  const skipped = zahl("skipped");
  const todo = zahl("todo");
  if (skipped + todo === 0) return undefined;
  return `${skipped} Test(s) übersprungen (skip), ${todo} als todo ` +
    "markiert.\nEin markierter Test zählt hier als nicht bestanden.";
}

const befunde: Befund[] = [];
for (const { pruefung, befehl } of pruefungen) {
  const lauf = spawnSync(befehl, { shell: true, encoding: "utf8" });
  const ausgabe = `${lauf.stdout ?? ""}${lauf.stderr ?? ""}`.trim();
  const tests = pruefung === "Tests";
  if (lauf.status !== 0) {
    befunde.push({ pruefung, ausgabe: tests ? kurzfassung(ausgabe) : ausgabe });
    continue;
  }
  const markiert = tests ? markierteTests(ausgabe) : undefined;
  if (markiert) befunde.push({ pruefung, ausgabe: markiert });
}

const anleitung = [
  `Quality Gate rot: ${befunde.map((b) => b.pruefung).join(", ")}.`,
  "Behebe die Ursache im Code und führe danach npm run lint, npm run",
  "typecheck und npm test aus. Ändere, lösche oder überspringe keinen",
  "Test und schalte keine Lint-Regel ab. Hältst Du einen Test für falsch,",
  "erkläre den Widerspruch, statt ihn zu umgehen.",
  ...befunde.map((b) => `\n--- ${b.pruefung} ---\n${b.ausgabe}`),
].join("\n");

if (!process.argv.includes("--hook")) {
  console.log(befunde.length === 0 ? "Quality Gate grün." : anleitung);
  process.exit(befunde.length === 0 ? 0 : 1);
}

// Hook-Modus: Beide Werkzeuge setzen stop_hook_active, wenn die Runde schon
// einmal wegen eines Stop-Hooks weiterlief. Dann darf der Agent aufhören,
// etwa um einen Widerspruch zu melden; rot bleibt der Stand trotzdem, und
// Commit und Pipeline prüfen ihn erneut.
// Eine ungültige Eingabe behandelt das Gate wie eine leere: Bei Rot
// blockiert es auch dann, statt abzustürzen und die Runde durchzulassen.
function leseEreignis(): { stop_hook_active?: boolean } {
  try {
    return JSON.parse(readFileSync(0, "utf8").trim() || "{}");
  } catch {
    return {};
  }
}
const ereignis = leseEreignis();
if (befunde.length === 0 || ereignis.stop_hook_active === true) {
  process.stdout.write("{}");
} else {
  const antwort = { decision: "block", reason: anleitung };
  process.stdout.write(JSON.stringify(antwort));
}
