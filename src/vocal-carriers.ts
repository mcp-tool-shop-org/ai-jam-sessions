// ─── ai-jam-sessions: Vocal Carrier Sample Management ───────────────────────
//
// Loads and indexes the pre-rendered vocal carrier WAVs.
// Each carrier is a sustained vowel tone at a known pitch.
// The vocal engine picks the nearest carrier and playbackRate-shifts it.
//
// Carrier layout:
//   samples/vocal/carrier-c2.wav   (MIDI 36)
//   samples/vocal/carrier-fs2.wav  (MIDI 42)
//   samples/vocal/carrier-c3.wav   (MIDI 48)
//   ...every 6 semitones up to C7 (MIDI 96)
//
// Usage:
//   const bank = loadCarrierBank(ctx, "samples/vocal");
//   const { carrier, rate } = pickCarrier(bank, 64);  // target E4
// ─────────────────────────────────────────────────────────────────────────────

import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface VocalCarrier {
  /** MIDI note this carrier was recorded at. */
  referenceMidi: number;
  /** Loaded AudioBuffer (24kHz mono — Web Audio auto-resamples to context rate). */
  buffer: any; // AudioBuffer from node-web-audio-api
  /** Filename for debugging. */
  filename: string;
}

export interface CarrierBank {
  /** Sorted array of carriers (ascending by MIDI note). */
  carriers: VocalCarrier[];
}

export interface VocalCarrierManifestEntry {
  file: string;
  note: string;
  midi: number;
  frequencyHz: number;
  bytes: number;
  sha256: string;
}

export interface VocalCarrierManifest {
  schemaVersion: 1;
  assetSet: string;
  description: string;
  generator: string;
  license: string;
  licenseUrl: string;
  author: string;
  provenance: {
    synthetic: boolean;
    method: string;
    humanVoiceRecording: boolean;
    voiceCloning: boolean;
    syntheticVoiceDisclosure: string;
  };
  consent: {
    status: string;
    humanSubjectCount: number;
    biometricData: boolean;
    notes: string;
  };
  format: {
    container: string;
    encoding: string;
    sampleRate: number;
    channels: number;
    bitDepth: number;
    durationSeconds: number;
  };
  carriers: VocalCarrierManifestEntry[];
}

export interface CarrierManifestVerificationResult {
  ok: boolean;
  manifestPath: string;
  carrierCount: number;
  errors: string[];
}

// ─── Carrier Filename → MIDI Note Mapping ───────────────────────────────────

// Note name offsets from C within an octave
const NOTE_OFFSETS: Record<string, number> = {
  c: 0, cs: 1, d: 2, ds: 3, e: 4, f: 5,
  fs: 6, g: 7, gs: 8, a: 9, as: 10, b: 11,
};

/**
 * Extract MIDI note from a carrier filename like "carrier-c4.wav" → 60
 * or "carrier-ds3.wav" → 51. Supports naturals and sharps (s = sharp).
 */
export function filenameToMidi(filename: string): number | null {
  const match = filename.match(/^carrier-([a-g]s?)(\d)\.wav$/i);
  if (!match) return null;
  const noteName = match[1].toLowerCase();
  const octave = parseInt(match[2], 10);
  const offset = NOTE_OFFSETS[noteName];
  if (offset === undefined) return null;
  return (octave + 1) * 12 + offset;
}

// ─── WAV Parsing (matches sample-engine.ts parseWavToAudioBuffer) ───────────

/**
 * Parse a WAV file into an AudioBuffer.
 * Handles 16-bit and 24-bit PCM, mono or stereo.
 */
function parseWavToAudioBuffer(ctx: any, filePath: string): any {
  const fileData = readFileSync(filePath);
  const view = new DataView(fileData.buffer, fileData.byteOffset, fileData.byteLength);

  // Find fmt and data chunks
  let offset = 12;
  let fmtOffset = -1;
  let dataOffset = -1;
  let dataSize = 0;

  while (offset < view.byteLength - 8) {
    const chunkId =
      String.fromCharCode(view.getUint8(offset)) +
      String.fromCharCode(view.getUint8(offset + 1)) +
      String.fromCharCode(view.getUint8(offset + 2)) +
      String.fromCharCode(view.getUint8(offset + 3));
    const chunkSize = view.getUint32(offset + 4, true);

    if (chunkId === "fmt ") fmtOffset = offset + 8;
    else if (chunkId === "data") {
      dataOffset = offset + 8;
      dataSize = chunkSize;
    }

    if (fmtOffset >= 0 && dataOffset >= 0) break;
    offset += 8 + chunkSize + (chunkSize % 2);
  }

  if (fmtOffset < 0) throw new Error(`No 'fmt ' chunk in ${filePath}`);
  if (dataOffset < 0) throw new Error(`No 'data' chunk in ${filePath}`);

  let audioFormat = view.getUint16(fmtOffset, true);
  const numChannels = view.getUint16(fmtOffset + 2, true);
  const sampleRate = view.getUint32(fmtOffset + 4, true);
  let bitsPerSample = view.getUint16(fmtOffset + 14, true);

  // Handle WAVE_FORMAT_EXTENSIBLE
  if (audioFormat === 0xFFFE) {
    const validBits = view.getUint16(fmtOffset + 18, true);
    if (validBits > 0) bitsPerSample = validBits;
    audioFormat = view.getUint16(fmtOffset + 24, true);
  }

  if (audioFormat !== 1 && audioFormat !== 3) {
    throw new Error(`Unsupported WAV format ${audioFormat} in ${filePath}`);
  }
  const isFloat = audioFormat === 3;

  const bytesPerSample = bitsPerSample / 8;
  const numFrames = Math.floor(dataSize / (numChannels * bytesPerSample));

  const audioBuffer = ctx.createBuffer(numChannels, numFrames, sampleRate);

  for (let ch = 0; ch < numChannels; ch++) {
    const channelData = new Float32Array(numFrames);
    for (let i = 0; i < numFrames; i++) {
      const sampleOffset = dataOffset + (i * numChannels + ch) * bytesPerSample;
      let sample: number;

      if (isFloat && bitsPerSample === 32) {
        sample = view.getFloat32(sampleOffset, true);
      } else if (bitsPerSample === 24) {
        const b0 = view.getUint8(sampleOffset);
        const b1 = view.getUint8(sampleOffset + 1);
        const b2 = view.getUint8(sampleOffset + 2);
        const raw = b0 | (b1 << 8) | (b2 << 16);
        sample = (raw > 0x7FFFFF ? raw - 0x1000000 : raw) / 8388608;
      } else if (bitsPerSample === 16) {
        sample = view.getInt16(sampleOffset, true) / 32768;
      } else {
        throw new Error(`Unsupported bit depth ${bitsPerSample} in ${filePath}`);
      }

      channelData[i] = sample;
    }
    audioBuffer.copyToChannel(channelData, ch);
  }

  return audioBuffer;
}

// ─── Public API ─────────────────────────────────────────────────────────────

/**
 * Load all carrier WAV files from a directory into a CarrierBank.
 * Files must be named "carrier-{note}.wav" (e.g., carrier-c4.wav).
 */
export function loadCarrierBank(ctx: any, carrierDir: string): CarrierBank {
  const files = readdirSync(carrierDir).filter((f) => f.startsWith("carrier-") && f.endsWith(".wav"));

  if (files.length === 0) {
    throw new Error(`No carrier WAV files found in ${carrierDir}`);
  }

  const carriers: VocalCarrier[] = [];

  let skipped = 0;
  for (const filename of files) {
    const midi = filenameToMidi(filename);
    if (midi === null) {
      console.error(`  SKIP ${filename}: can't determine MIDI note`);
      skipped++;
      continue;
    }

    const filePath = join(carrierDir, filename);
    try {
      const buffer = parseWavToAudioBuffer(ctx, filePath);
      carriers.push({ referenceMidi: midi, buffer, filename });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`  SKIP ${filename}: failed to parse WAV — ${msg}`);
      skipped++;
    }
  }

  if (carriers.length === 0) {
    throw new Error(`No usable carrier WAV files in ${carrierDir} (${skipped} skipped)`);
  }

  // Sort ascending by MIDI note
  carriers.sort((a, b) => a.referenceMidi - b.referenceMidi);

  const skippedNote = skipped > 0 ? `, ${skipped} skipped` : "";
  console.error(`Loaded ${carriers.length} vocal carriers (${carriers[0]?.filename} – ${carriers[carriers.length - 1]?.filename}${skippedNote})`);

  return { carriers };
}

/**
 * Find the nearest carrier for a target MIDI note and compute the playback rate.
 * Returns null if bank is empty.
 */
export function pickCarrier(
  bank: CarrierBank,
  targetMidi: number,
): { carrier: VocalCarrier; rate: number } | null {
  const { carriers } = bank;
  if (carriers.length === 0) return null;

  // Binary search for nearest
  let lo = 0;
  let hi = carriers.length - 1;

  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (carriers[mid].referenceMidi < targetMidi) lo = mid + 1;
    else hi = mid;
  }

  // lo is the first carrier >= targetMidi. Check lo and lo-1 for nearest.
  let best = lo;
  if (lo > 0) {
    const distLo = Math.abs(carriers[lo].referenceMidi - targetMidi);
    const distPrev = Math.abs(carriers[lo - 1].referenceMidi - targetMidi);
    if (distPrev < distLo) best = lo - 1;
  }

  const carrier = carriers[best];
  const semitoneDiff = targetMidi - carrier.referenceMidi;
  const rate = Math.pow(2, semitoneDiff / 12);

  return { carrier, rate };
}

/**
 * Get the default carrier directory path (relative to this module's package).
 */
export function defaultCarrierDir(): string {
  // From dist/vocal-carriers.js → ../samples/vocal/
  const thisDir = dirname(fileURLToPath(import.meta.url));
  return join(thisDir, "..", "samples", "vocal");
}

/**
 * Compute lowercase hex SHA-256 digest of a file on disk.
 */
export function computeFileSha256(filePath: string): string {
  return createHash("sha256").update(readFileSync(filePath)).digest("hex");
}

/**
 * Load the canonical vocal carrier manifest from a carrier directory.
 */
export function loadCarrierManifest(carrierDir: string = defaultCarrierDir()): VocalCarrierManifest {
  const manifestPath = join(carrierDir, "manifest.json");
  return JSON.parse(readFileSync(manifestPath, "utf8")) as VocalCarrierManifest;
}

const SHA256_HEX_RE = /^[a-f0-9]{64}$/;

/**
 * Verify a vocal carrier directory against its manifest.json:
 * checks schema/license/consent/synthetic-voice provenance metadata,
 * confirms every carrier WAV on disk is listed in the manifest, and
 * validates file existence, MIDI mapping, byte size, and SHA-256 digest.
 */
export function verifyCarrierManifest(
  carrierDir: string = defaultCarrierDir(),
): CarrierManifestVerificationResult {
  const manifestPath = join(carrierDir, "manifest.json");
  const errors: string[] = [];

  if (!existsSync(manifestPath)) {
    return {
      ok: false,
      manifestPath,
      carrierCount: 0,
      errors: [`Missing manifest.json at ${manifestPath}`],
    };
  }

  const manifest = loadCarrierManifest(carrierDir);

  if (manifest.schemaVersion !== 1) {
    errors.push(`Unsupported schemaVersion: ${String(manifest.schemaVersion)}`);
  }
  if (!manifest.license?.trim()) errors.push("Missing required field: license");
  if (!manifest.licenseUrl?.trim()) errors.push("Missing required field: licenseUrl");
  if (!manifest.author?.trim()) errors.push("Missing required field: author");
  if (!manifest.generator?.trim()) errors.push("Missing required field: generator");

  if (!manifest.provenance || manifest.provenance.synthetic !== true) {
    errors.push("provenance.synthetic must be true for synthesized vocal carriers");
  }
  if (!manifest.provenance?.method?.trim()) {
    errors.push("Missing required field: provenance.method");
  }
  if (manifest.provenance?.humanVoiceRecording !== false) {
    errors.push("provenance.humanVoiceRecording must be false");
  }
  if (manifest.provenance?.voiceCloning !== false) {
    errors.push("provenance.voiceCloning must be false");
  }
  if (!manifest.provenance?.syntheticVoiceDisclosure?.trim()) {
    errors.push("Missing required field: provenance.syntheticVoiceDisclosure");
  }

  if (!manifest.consent?.status?.trim()) {
    errors.push("Missing required field: consent.status");
  }
  if (manifest.consent?.humanSubjectCount !== 0) {
    errors.push("consent.humanSubjectCount must be 0 for synthetic carriers");
  }
  if (manifest.consent?.biometricData !== false) {
    errors.push("consent.biometricData must be false");
  }
  if (!manifest.consent?.notes?.trim()) {
    errors.push("Missing required field: consent.notes");
  }

  const entries = Array.isArray(manifest.carriers) ? manifest.carriers : [];
  const seenFiles = new Set<string>();

  for (const entry of entries) {
    if (seenFiles.has(entry.file)) {
      errors.push(`Duplicate manifest entry for ${entry.file}`);
      continue;
    }
    seenFiles.add(entry.file);

    const parsedMidi = filenameToMidi(entry.file);
    if (parsedMidi !== entry.midi) {
      errors.push(`MIDI mismatch for ${entry.file}: filename=${String(parsedMidi)}, manifest=${String(entry.midi)}`);
    }

    if (!SHA256_HEX_RE.test(entry.sha256)) {
      errors.push(`Invalid SHA-256 format for ${entry.file}: ${String(entry.sha256)}`);
    }

    const filePath = join(carrierDir, entry.file);
    if (!existsSync(filePath)) {
      errors.push(`Missing carrier file on disk: ${entry.file}`);
      continue;
    }

    const actualBytes = statSync(filePath).size;
    if (actualBytes !== entry.bytes) {
      errors.push(`Byte size mismatch for ${entry.file}: expected ${entry.bytes}, got ${actualBytes}`);
    }

    const actualSha256 = computeFileSha256(filePath);
    if (actualSha256 !== entry.sha256) {
      errors.push(`SHA-256 mismatch for ${entry.file}: expected ${entry.sha256}, got ${actualSha256}`);
    }
  }

  const diskCarriers = readdirSync(carrierDir).filter(
    (f) => f.startsWith("carrier-") && f.endsWith(".wav"),
  );
  for (const diskFile of diskCarriers) {
    if (!seenFiles.has(diskFile)) {
      errors.push(`Unlisted carrier file on disk: ${diskFile}`);
    }
  }

  return {
    ok: errors.length === 0,
    manifestPath,
    carrierCount: entries.length,
    errors,
  };
}
