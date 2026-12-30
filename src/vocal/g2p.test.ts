import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { describe, it, expect } from "vitest";
import { loadEngineG2P } from "./g2p.js";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const DIST_INDEX = resolve(REPO_ROOT, "dist", "index.js");

function plainNodeEnv(): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...process.env };
  delete env.NODE_OPTIONS;
  delete env.TSX_TSCONFIG_PATH;
  return env;
}

describe("loadEngineG2P", () => {
  it("syllabifies a dictionary word via vocal-synth-engine", async () => {
    const g2p = await loadEngineG2P();
    const hello = g2p.wordToSyllables("hello");
    expect(hello.length).toBeGreaterThanOrEqual(2);
    expect(hello.some((s) => s.nucleus.length > 0)).toBe(true);
  });

  it("resolves @mcptoolshop/vocal-synth-engine/phonemize under bare Node ESM (no tsx)", () => {
    const script = [
      'const mod = await import("@mcptoolshop/vocal-synth-engine/phonemize");',
      'const words = mod.textToPhonemes("lamplight");',
      'const syls = words.flatMap((w) => mod.syllabify(w.phonemes));',
      'console.log(JSON.stringify(syls.map((s) => ({ onset: s.onset.map((p) => p.symbol), nucleus: s.nucleus.symbol, coda: s.coda.map((p) => p.symbol) }))));',
    ].join(" ");

    const stdout = execFileSync(
      process.execPath,
      ["--input-type=module", "-e", script],
      { cwd: REPO_ROOT, env: plainNodeEnv(), encoding: "utf8" },
    ).trim();

    const parsed = JSON.parse(stdout) as Array<{ onset: string[]; nucleus: string; coda: string[] }>;
    expect(parsed.length).toBeGreaterThanOrEqual(2);
    expect(parsed.every((s) => s.nucleus.length > 0)).toBe(true);
  });

  it.skipIf(!existsSync(DIST_INDEX))(
    "loads compiled dist/index.js loadEngineG2P() under bare Node ESM (no tsx)",
    () => {
      const distUrl = pathToFileURL(DIST_INDEX).href;
      const script = [
        `const { loadEngineG2P } = await import(${JSON.stringify(distUrl)});`,
        'const g2p = await loadEngineG2P();',
        'console.log(JSON.stringify(g2p.wordToSyllables("lamplight")));',
      ].join(" ");

      const stdout = execFileSync(
        process.execPath,
        ["--input-type=module", "-e", script],
        { cwd: REPO_ROOT, env: plainNodeEnv(), encoding: "utf8" },
      ).trim();

      const parsed = JSON.parse(stdout) as Array<{ onset: string[]; nucleus: string; coda: string[] }>;
      expect(parsed.length).toBeGreaterThanOrEqual(2);
      expect(parsed.every((s) => s.nucleus.length > 0)).toBe(true);
    },
  );
});
