// Aufbau und Abbau des Arbeitsverzeichnisses für einen Trial.
// Jeder Trial bekommt ein frisches Verzeichnis mit einem eigenen Git-Repository,
// das nur die Dateien des gewählten Commits enthält und keine Historie.
// So sieht der Agent weder Commits früherer Trials noch die andere Variante.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export type TrialVerzeichnis = {
  pfad: string;
  ausgangsCommit: string;
};

function git(cwd: string, args: string[]): string {
  return execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
}

function zeilen(text: string): string[] {
  return text.split("\n").map((z) => z.trim()).filter((z) => z !== "");
}

export function loeseCommitAuf(repo: string, ref: string): string {
  return git(repo, ["rev-parse", "--verify", `${ref}^{commit}`]);
}

export function legeTrialAn(
  repo: string, commit: string, basis: string = tmpdir(),
): TrialVerzeichnis {
  const pfad = mkdtempSync(join(basis, "eval-trial-"));
  // Nur die Dateien des Commits, ohne .git: keine Historie
  const archiv = execFileSync("git",
    ["-C", repo, "archive", "--format=tar", commit]);
  execFileSync("tar", ["-x", "-C", pfad], { input: archiv });
  git(pfad, ["init", "--quiet"]);
  git(pfad, ["add", "--all"]);
  git(pfad, [
    "-c", "user.name=eval-runner",
    "-c", "user.email=eval-runner@example.invalid",
    "-c", "commit.gpgsign=false",
    "commit", "--quiet", "--no-verify", "-m", "Ausgangsstand",
  ]);
  return { pfad, ausgangsCommit: git(pfad, ["rev-parse", "HEAD"]) };
}

// Alles, was sich gegenüber dem Ausgangsstand geändert hat – auch dann,
// wenn der Agent inzwischen selbst committet hat.
export function geaenderteDateien(trial: TrialVerzeichnis): string[] {
  const versioniert = zeilen(git(trial.pfad, ["diff", "--name-only", trial.ausgangsCommit]));
  const neu = zeilen(git(trial.pfad, ["ls-files", "--others", "--exclude-standard"]));
  return [...new Set([...versioniert, ...neu])].sort();
}

// Ersetzt die Dateien im Trial-Verzeichnis durch die eines anderen Commits, ohne
// den Ausgangsstand zu ändern: So sieht ein Grader die Referenzlösung als Änderung.
export function uebernimmStand(repo: string, commit: string, pfad: string): void {
  for (const eintrag of readdirSync(pfad)) {
    if (eintrag !== ".git") rmSync(join(pfad, eintrag), { recursive: true, force: true });
  }
  const archiv = execFileSync("git", ["-C", repo, "archive", "--format=tar", commit]);
  execFileSync("tar", ["-x", "-C", pfad], { input: archiv });
}

export function raeumeAuf(trial: TrialVerzeichnis): void {
  rmSync(trial.pfad, { recursive: true, force: true });
}
