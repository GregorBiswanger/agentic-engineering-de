// Hilfsfunktionen für die Tests: kleine Git-Repositories in temporären Ordnern.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

export function git(cwd: string, ...args: string[]): string {
  return execFileSync("git", [
    "-c", "user.name=test", "-c", "user.email=test@example.invalid", "-c", "commit.gpgsign=false",
    ...args,
  ], { cwd, encoding: "utf8" }).trim();
}

export function schreibe(wurzel: string, pfad: string, inhalt: string): void {
  mkdirSync(dirname(join(wurzel, pfad)), { recursive: true });
  writeFileSync(join(wurzel, pfad), inhalt);
}

export function tempOrdner(name: string): string {
  return mkdtempSync(join(tmpdir(), `${name}-`));
}

// Quell-Repository mit zwei Varianten: `mit-karte` enthält KARTE.md,
// `ohne-karte` entfernt sie in einem eigenen Commit.
export function quellRepo(): string {
  const repo = tempOrdner("eval-quelle");
  git(repo, "init", "--quiet", "--initial-branch=main");
  schreibe(repo, ".gitignore", "node_modules/\n");
  schreibe(repo, "src/rechnen.ts", "export const eins = 1;\n");
  schreibe(repo, "KARTE.md", "Berechnung: src/\n");
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", "Stand mit Karte");
  git(repo, "branch", "mit-karte");
  git(repo, "rm", "--quiet", "KARTE.md");
  git(repo, "commit", "--quiet", "-m", "Karte entfernt");
  git(repo, "branch", "ohne-karte");
  return repo;
}
