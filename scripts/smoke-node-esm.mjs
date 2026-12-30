// Plain-Node ESM smoke check (NO tsx / loader hooks).
//
// Proves the compiled dist/ artifacts resolve and execute under bare `node`,
// catching dependency/subpath-export regressions (such as importing unbuilt
// .ts paths from `@mcptoolshop/vocal-synth-engine/phonemize`) that `node
// --import tsx` can mask.

import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function assert(condition, msg) {
  if (!condition) {
    throw new Error(`Plain-Node ESM smoke failed: ${msg}`);
  }
}

async function importDist(relPath) {
  const fullPath = resolve(repoRoot, "dist", relPath);
  if (!existsSync(fullPath)) {
    throw new Error(`Missing compiled artifact dist/${relPath}; run "pnpm build" first.`);
  }
  return import(pathToFileURL(fullPath).href);
}

async function main() {
  const rootMod = await importDist("index.js");
  const vocalMod = await importDist("vocal/index.js");
  const audioMod = await importDist("audio/index.js");

  const { loadEngineG2P, alignSyllablesToNotes } = rootMod;
  const { loadEngineG2P: loadVocalEngineG2P } = vocalMod;
  const { decodeWav, measureLevels } = audioMod;

  assert(
    loadEngineG2P === loadVocalEngineG2P,
    "root dist/index.js and dist/vocal/index.js must export the same loadEngineG2P",
  );

  const g2p = await loadEngineG2P();
  const lamplight = g2p.wordToSyllables("lamplight");
  assert(
    Array.isArray(lamplight) && lamplight.length >= 2,
    `expected >= 2 syllables for "lamplight", got ${JSON.stringify(lamplight)}`,
  );
  assert(
    lamplight.every((s) => typeof s.nucleus === "string" && s.nucleus.length > 0),
    `every syllable must have a non-empty vowel nucleus: ${JSON.stringify(lamplight)}`,
  );

  const hello = g2p.wordToSyllables("hello");
  assert(
    Array.isArray(hello) && hello.length >= 2,
    `expected >= 2 syllables for "hello", got ${JSON.stringify(hello)}`,
  );

  const aligned = alignSyllablesToNotes(
    lamplight.slice(0, 2),
    [
      { id: "n0", startSec: 0.5, durationSec: 0.5, midi: 57 },
      { id: "n1", startSec: 1.0, durationSec: 0.5, midi: 59 },
    ],
    { borrowRelease: true },
  );
  assert(
    aligned.warnings.length === 0,
    `expected 0 alignment warnings with borrowRelease on non-zero start, got ${JSON.stringify(aligned.warnings)}`,
  );

  assert(typeof decodeWav === "function", "decodeWav must be exported from dist/audio/index.js");
  assert(typeof measureLevels === "function", "measureLevels must be exported from dist/audio/index.js");

  const tone = new Float64Array(48000);
  for (let i = 0; i < tone.length; i++) {
    tone[i] = 0.5 * Math.sin((2 * Math.PI * 1000 * i) / 48000);
  }
  const stereo = measureLevels([tone, tone], { sampleRate: 48000 });
  assert(stereo.channelMode === "stereo", `expected stereo channelMode, got ${stereo.channelMode}`);
  assert(stereo.integratedLufs !== null, "expected finite stereo integratedLufs");

  console.log(
    `Plain-Node ESM smoke OK: loadEngineG2P("lamplight") -> ${lamplight.length} syllables ` +
      `(${lamplight.map((s) => `${s.onset.join("")}[${s.nucleus}]${s.coda.join("")}`).join("-")}), ` +
      `stereo BS.1770 = ${stereo.integratedLufs.toFixed(2)} LUFS`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
