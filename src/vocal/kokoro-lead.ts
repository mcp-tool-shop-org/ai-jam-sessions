/**
 * Kokoro lead = fx-dub CAST → LOCK → PERFORM, local and Apache.
 *
 * fx-dub (`vo_graphs.py`, knowledge-base Stage 3):
 *   - CAST a voice once. Never re-roll identity.
 *   - LOCK the approved audio. The take *is* the character.
 *   - PERFORM later lines from that take (same-engine reference or splice).
 *   - ByteDance `pitch_rate` (±12 st, node-global) is the measured "voice
 *     changer" on cloud. We do the same job locally: retune a locked Kokoro
 *     take onto each MIDI note (see voice-changer.ts).
 *   - Kokoro-82M is the consent-free local VO (Apache-2.0, no cloning).
 *     It is NOT on Comfy Cloud — local only.
 *   - Cross-engine cloning (Kokoro → additive tables, Kokoro → Pink Trombone)
 *     is the failure we already heard. Do not do that.
 *
 * This module splices a locked take onto the score clock (fx-dub `splice` +
 * `place`). Mix with the piano is `mix_dialogue_anchored`.
 */

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { retuneLockedTake } from "./voice-changer.js";
import type { BuiltVocalScore } from "./score-locked.js";
import { scoreDurationSec } from "./score-locked.js";

export const KOKORO_LOCK_ENV = "JAM_KOKORO_LOCK_WAV";

export const KOKORO_LOCK_DIR_ENV = "JAM_KOKORO_LOCK_DIR";

export function resolveKokoroLockDir(): string | null {
  const fromEnv = process.env[KOKORO_LOCK_DIR_ENV];
  if (fromEnv && existsSync(fromEnv)) return fromEnv;
  const def = join(process.cwd(), "tmp", "kokoro-lock");
  if (existsSync(def)) return def;
  return null;
}

export function resolveKokoroLockWav(): string | null {
  const p = process.env[KOKORO_LOCK_ENV];
  if (p && existsSync(p)) return p;
  const dir = resolveKokoroLockDir();
  if (!dir) return null;
  const lock = join(dir, "lock.wav");
  return existsSync(lock) ? lock : null;
}

function trimSilence(pcm: Float32Array, sr: number): Float32Array {
  const thr = 0.02;
  let a = 0;
  let b = pcm.length - 1;
  while (a < b && Math.abs(pcm[a]) < thr) a++;
  while (b > a && Math.abs(pcm[b]) < thr) b--;
  const pad = Math.floor(sr * 0.02);
  a = Math.max(0, a - pad);
  b = Math.min(pcm.length - 1, b + pad);
  return pcm.subarray(a, b + 1);
}

/** Numbered CAST clips (`00-ah.wav` …) — one per sung note. */
export function loadKokoroSyllableClips(dir: string): { pcm: Float32Array; sampleRate: number }[] {
  const names = readdirSync(dir)
    .filter((n) => /^\d{2}-.*\.wav$/i.test(n))
    .sort();
  return names.map((n) => {
    const wav = readMonoWav(join(dir, n));
    return { pcm: trimSilence(wav.pcm, wav.sampleRate), sampleRate: wav.sampleRate };
  });
}

/** Minimum duration (seconds) required for a `JAM_KOKORO_LOCK_WAV` carrier. */
export const MIN_KOKORO_CARRIER_DURATION_SEC = 0.5;

/** Minimum RMS energy (dBFS) required for a `JAM_KOKORO_LOCK_WAV` carrier. */
export const MIN_KOKORO_CARRIER_RMS_DBFS = -60;

/** Minimal PCM from a 16-bit WAV, scanning RIFF/WAVE subchunks cleanly. */
export function readMonoWav(path: string): { pcm: Float32Array; sampleRate: number } {
  const buf = readFileSync(path);
  if (buf.length < 44 || buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WAVE") {
    throw new Error(`Kokoro lock WAV is not a valid RIFF/WAVE file: ${path}`);
  }

  let sampleRate = 0;
  let channels = 0;
  let bitsPerSample = 0;
  let foundFmt = false;
  let dataOffset = -1;
  let dataLength = 0;

  let offset = 12;
  while (offset + 8 <= buf.length) {
    const chunkId = buf.toString("ascii", offset, offset + 4);
    const chunkSize = buf.readUInt32LE(offset + 4);
    const bodyStart = offset + 8;
    const bodyEnd = Math.min(buf.length, bodyStart + chunkSize);

    if (chunkId === "fmt " && bodyEnd - bodyStart >= 16) {
      channels = buf.readUInt16LE(bodyStart + 2);
      sampleRate = buf.readUInt32LE(bodyStart + 4);
      bitsPerSample = buf.readUInt16LE(bodyStart + 14);
      foundFmt = true;
    } else if (chunkId === "data") {
      dataOffset = bodyStart;
      dataLength = bodyEnd - bodyStart;
    }

    if (foundFmt && dataOffset >= 0) break;
    // RIFF chunks are word-aligned (padded by 1 byte when chunkSize is odd).
    offset = bodyStart + chunkSize + (chunkSize & 1);
  }

  if (!foundFmt || dataOffset < 0 || channels <= 0 || sampleRate <= 0) {
    throw new Error(`Kokoro lock WAV is missing required fmt/data subchunks: ${path}`);
  }
  if (bitsPerSample !== 16) {
    throw new Error(`Kokoro lock WAV must be 16-bit PCM (got ${bitsPerSample})`);
  }

  const frames = Math.floor(dataLength / 2 / channels);
  const pcm = new Float32Array(frames);
  for (let i = 0; i < frames; i++) {
    let s = 0;
    for (let c = 0; c < channels; c++) s += buf.readInt16LE(dataOffset + (i * channels + c) * 2);
    pcm[i] = s / channels / 32768;
  }
  return { pcm, sampleRate };
}

/**
 * Acoustic preflight for a `JAM_KOKORO_LOCK_WAV` carrier: rejects truncated
 * mock takes (< 500 ms) and silent files (RMS <= -60 dBFS) before retuning.
 */
export function validateKokoroCarrier(
  pcm: Float32Array,
  sampleRate: number,
  sourcePath?: string,
): { durationSec: number; rmsDbfs: number } {
  const durationSec = sampleRate > 0 ? pcm.length / sampleRate : 0;
  let sumSq = 0;
  for (let i = 0; i < pcm.length; i++) {
    sumSq += pcm[i] * pcm[i];
  }
  const rms = pcm.length > 0 ? Math.sqrt(sumSq / pcm.length) : 0;
  const rmsDbfs = rms > 0 ? 20 * Math.log10(rms) : -Infinity;

  const target = sourcePath ? ` ("${sourcePath}")` : "";
  const guidance =
    `Configure a real TTS backend via VOICE_SOUNDBOARD_TTS_URL or --voice-backend=python, ` +
    `point JAM_KOKORO_LOCK_WAV at the built-in carrier samples/vocal/carrier-c4.wav, ` +
    `or switch to --engine synth.`;

  if (durationSec < MIN_KOKORO_CARRIER_DURATION_SEC) {
    const ms = Math.round(durationSec * 1000);
    throw new Error(
      `Kokoro lock WAV${target} is too short (${ms} ms; minimum is ${Math.round(MIN_KOKORO_CARRIER_DURATION_SEC * 1000)} ms) — ` +
      `this usually means it was captured from a mock TTS backend. ${guidance}`,
    );
  }
  if (!Number.isFinite(rmsDbfs) || rmsDbfs <= MIN_KOKORO_CARRIER_RMS_DBFS) {
    const level = Number.isFinite(rmsDbfs) ? `${rmsDbfs.toFixed(1)} dBFS` : "-Infinity dBFS (silent)";
    throw new Error(
      `Kokoro lock WAV${target} has insufficient acoustic energy (${level}; must exceed ${MIN_KOKORO_CARRIER_RMS_DBFS} dBFS). ${guidance}`,
    );
  }
  return { durationSec, rmsDbfs };
}

/** Read and acoustically preflight-validate a `JAM_KOKORO_LOCK_WAV` carrier file. */
export function loadKokoroLockWav(path: string): { pcm: Float32Array; sampleRate: number } {
  const wav = readMonoWav(path);
  validateKokoroCarrier(wav.pcm, wav.sampleRate, path);
  return wav;
}

function fadeEdges(pcm: Float32Array, sr: number, fadeSec = 0.02): void {
  const n = Math.min(Math.floor(pcm.length / 3), Math.floor(sr * fadeSec));
  for (let i = 0; i < n; i++) {
    const w = i / n;
    pcm[i] *= w;
    pcm[pcm.length - 1 - i] *= w;
  }
}

/**
 * PERFORM one locked take: splice the *same recording* in lyric order onto
 * the MIDI clock (fx-dub splice + pitch_rate). Never a new TTS per syllable.
 */
export function renderKokoroLead(
  score: BuiltVocalScore,
  lockPcm: Float32Array,
  lockRate: number,
  _unusedSyllableClips?: { pcm: Float32Array; sampleRate: number }[],
): { pcm: Float32Array; sampleRate: number } {
  const sr = lockRate;
  const duration = scoreDurationSec(score) + 0.2;
  const total = Math.ceil(duration * sr);
  const pcm = new Float32Array(total);
  const voiced = trimSilence(lockPcm, sr);
  const nNotes = score.notes.length;
  if (nNotes === 0 || voiced.length === 0) return { pcm, sampleRate: sr };

  for (let i = 0; i < nNotes; i++) {
    const note = score.notes[i];
    const a = Math.floor((i / nNotes) * voiced.length);
    const b = Math.floor(((i + 1) / nNotes) * voiced.length);
    const slice = voiced.subarray(a, Math.max(a + 1, b));
    const grain = retuneLockedTake(slice, sr, note.midi, note.durationSec);
    fadeEdges(grain, sr, 0.025);
    const start = Math.max(0, Math.floor(note.startSec * sr));
    const n = Math.min(grain.length, total - start);
    for (let j = 0; j < n; j++) pcm[start + j] += grain[j];
  }
  return { pcm, sampleRate: sr };
}

export function kokoroLeadHint(): string {
  return (
    `No locked Kokoro take. fx-dub rule: CAST once, LOCK the wav, PERFORM from it. ` +
    `Set ${KOKORO_LOCK_ENV} to a 16-bit WAV of the Kokoro voice (local Apache-2.0 TTS — not Comfy Cloud). ` +
    `Do not fall back to tract/additive: those are a different person.`
  );
}
