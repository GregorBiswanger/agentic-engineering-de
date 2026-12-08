// Führt den Grader einer Aufgabe aus. Er liegt außerhalb des Arbeitsverzeichnisses
// des Agenten und wird erst nach dessen Lauf unverändert hineinkopiert.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";

export type GraderErgebnis = {
  bestanden: boolean;
  grund: string;
  ausgabe: string;
};

export const GRADER_ORDNER = ".eval-grader";

// Wertet die TAP-Ausgabe von `node --test` aus. Der Exit-Code allein genügt
// nicht: Eine Testdatei ohne Test endet ebenfalls mit 0 und erscheint als
// bestandener Eintrag mit ihrem Dateinamen (geprüft mit Node.js 22.23.5).
export function bewerteTapAusgabe(tap: string, exitCode: number | null, graderDateien: string[]): GraderErgebnis {
  if (exitCode !== 0) {
    return { bestanden: false, grund: `Grader rot (Exit-Code ${String(exitCode)})`, ausgabe: tap };
  }
  const oberste = [...tap.matchAll(/^(not ok|ok) \d+ - (.+)$/gm)];
  if (oberste.length === 0) {
    return { bestanden: false, grund: "kein Test gelaufen", ausgabe: tap };
  }
  for (const treffer of oberste) {
    const rest = treffer[2] ?? "";
    if (/#\s*(SKIP|TODO)\b/i.test(rest)) {
      return { bestanden: false, grund: `übersprungener Test: ${rest}`, ausgabe: tap };
    }
    const name = rest.trim();
    if (graderDateien.some((datei) => name === datei || name.endsWith(`/${datei}`))) {
      return { bestanden: false, grund: `Graderdatei ohne Test: ${name}`, ausgabe: tap };
    }
  }
  return { bestanden: true, grund: "bestanden", ausgabe: tap };
}

function testDateien(ordner: string, praefix: string): string[] {
  return readdirSync(ordner, { recursive: true, encoding: "utf8" })
    .filter((datei) => datei.endsWith(".test.ts"))
    .map((datei) => join(praefix, datei).replaceAll("\\", "/"))
    .sort();
}

export function fuehreGraderAus(
  trialPfad: string,
  graderVerzeichnis: string,
  gemeinsamVerzeichnis: string | null,
  umgebung: Record<string, string>,
): GraderErgebnis {
  const ziel = join(trialPfad, GRADER_ORDNER);
  rmSync(ziel, { recursive: true, force: true }); // was der Agent dort angelegt hat, zählt nicht
  cpSync(graderVerzeichnis, join(ziel, "aufgabe"), { recursive: true });
  if (gemeinsamVerzeichnis !== null && existsSync(gemeinsamVerzeichnis)) {
    cpSync(gemeinsamVerzeichnis, join(ziel, "gemeinsam"), { recursive: true });
  }
  const dateien = testDateien(join(ziel, "aufgabe"), `${GRADER_ORDNER}/aufgabe`);
  if (dateien.length === 0) {
    return { bestanden: false, grund: "keine Graderdatei (*.test.ts)", ausgabe: "" };
  }
  // Ohne NODE_TEST_CONTEXT, sonst hielte sich der Grader für einen Teil
  // eines laufenden Testlaufs und führte keine Dateien aus.
  const geerbt = { ...process.env };
  delete geerbt["NODE_TEST_CONTEXT"];
  const lauf = spawnSync(process.execPath, ["--test", "--test-reporter=tap", ...dateien], {
    cwd: trialPfad,
    encoding: "utf8",
    env: { ...geerbt, ...umgebung },
  });
  return bewerteTapAusgabe(`${lauf.stdout}${lauf.stderr}`, lauf.status, dateien);
}
