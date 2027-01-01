// ─── ai-jam-sessions: Vocal Synth Adapter ────────────────────────────────────
//
// Wraps vocal-synth-engine's LiveSynthEngine as a VmpkConnector.
// Additive synthesis with 15 Kokoro voice presets — drop-in replacement for
// createVocalEngine() (sample-based) or createTractEngine() (Pink Trombone).
//
// Audio path:
//   LiveSynthEngine.render() → ScriptProcessorNode → master gain → speakers
//
// The engine runs in the audio thread callback: each block, we call render()
// and copy PCM samples into the Web Audio output buffer. Deterministic and
// reproducible (seeded RNG, no timing variance).
//
// Usage:
//   const synth = createVocalSynthEngine({ preset: "kokoro-af-heart" });
//   await synth.connect();
//   synth.noteOn(60, 100);   // middle C — sung vocal
//   synth.noteOff(60);       // smooth release
//   await synth.disconnect();
// ─────────────────────────────────────────────────────────────────────────────

import type { VmpkConnector, MidiStatus, MidiNote } from "./types.js";
import { createTapBus } from "./audio/tap-bus.js";
import { resolve, join } from "node:path";
import { readdirSync, existsSync } from "node:fs";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface VocalSynthOptions {
  /** Preset ID (directory name under presets/). Default: "kokoro-af-heart" (falls back to "default-voice"). */
  preset?: string;
  /** Maximum simultaneous voices. Default: 8. */
  maxPolyphony?: number;
  /** Requested context rate in Hz (default 48000). Live rendering follows the opened context. */
  sampleRate?: number;
  /** Block size for rendering. Default: 1024 (~21.3ms at 48kHz — prevents ScriptProcessorNode overruns). */
  blockSize?: number;
  /** RNG seed for deterministic output. Default: 42. */
  seed?: number;
  /** Default timbre within the preset. Uses first available if omitted. */
  defaultTimbre?: string;
  /** Global breathiness override (0–1). Default: preset default. */
  breathiness?: number;
  /** Vibrato override passed to noteOn(). Keeps pitch tight when layered with fixed-pitch instruments. */
  vibrato?: { rateHz: number; depthCents: number; onsetSec: number };
  /** Warmth lowpass cutoff in Hz (0 or Infinity disables filtering). Default: 2400 Hz. */
  lowpassHz?: number;
  /** Minimum MIDI note sounded by this synth (lower notes are ignored, e.g. bass accompaniment in layered mode). */
  minMidi?: number;
  /** Note release tail in ms for smooth choral decay. Default: 280 ms. */
  releaseMs?: number;
  /** Master gain (0–1). Default: 0.7. */
  masterGain?: number;
  /** If true, log note events. Default: false. */
  debug?: boolean;
}

export interface VocalSynthTelemetry {
  voicesActive: number;
  voicesMax: number;
  peakDbfs: number;
  rtf: number;
}

// ─── Preset discovery ───────────────────────────────────────────────────────

/**
 * Resolve the presets directory — looks for vocal-synth-engine's bundled presets
 * in node_modules, or a local presets/ dir if present.
 */
function findPresetsDir(): string {
  const candidates = [
    join(__dirname, "..", "node_modules", "@mcptoolshop", "vocal-synth-engine", "presets"),
    join(__dirname, "..", "node_modules", "vocal-synth-engine", "presets"),
    join(__dirname, "..", "presets"),
    resolve("node_modules", "@mcptoolshop", "vocal-synth-engine", "presets"),
    resolve("node_modules", "vocal-synth-engine", "presets"),
    resolve("presets"),
  ];
  for (const dir of candidates) {
    if (existsSync(dir)) return dir;
  }

  throw new Error(
    "vocal-synth-engine presets not found. Install: npm install @mcptoolshop/vocal-synth-engine"
  );
}

// Workaround: __dirname not available in ESM, compute from import.meta.url
const __dirname = (() => {
  try {
    return new URL(".", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
  } catch {
    return ".";
  }
})();

/** List available preset IDs. */
export function listVocalSynthPresets(): string[] {
  const dir = findPresetsDir();
  return readdirSync(dir, { withFileTypes: true })
    .filter(d => d.isDirectory() && existsSync(join(dir, d.name, "voicepreset.json")))
    .map(d => d.name)
    .sort();
}

// ─── Lazy imports ───────────────────────────────────────────────────────────

let _AudioContext: any = null;

async function loadAudioContext(): Promise<any> {
  if (!_AudioContext) {
    const mod = await import("node-web-audio-api");
    _AudioContext = mod.AudioContext;
  }
  return _AudioContext;
}

type LiveSynthEngineType = import("@mcptoolshop/vocal-synth-engine/engine/live").LiveSynthEngine;
type LiveEngineConfigType = import("@mcptoolshop/vocal-synth-engine/engine/live").LiveEngineConfig;

async function loadSynthEngine() {
  try {
    const { LiveSynthEngine } = await import("@mcptoolshop/vocal-synth-engine/engine/live");
    const { loadVoicePreset } = await import("@mcptoolshop/vocal-synth-engine/preset/loader");
    return { LiveSynthEngine, loadVoicePreset };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(
      `Failed to load @mcptoolshop/vocal-synth-engine. ` +
      `Run 'pnpm install' (or 'npm install @mcptoolshop/vocal-synth-engine') or use --engine piano instead. ` +
      `(${msg})`
    );
  }
}

// ─── Engine ─────────────────────────────────────────────────────────────────

/**
 * Create a vocal synth engine connector.
 *
 * Uses additive synthesis with Kokoro voice presets from vocal-synth-engine.
 * Implements VmpkConnector — drop-in replacement for createVocalEngine()
 * or createTractEngine().
 */
export function createVocalSynthEngine(options?: VocalSynthOptions): VmpkConnector & {
  debugLog: Array<{ type: string; t: number; midi?: number; velocity?: number }>;
  getTelemetry(): VocalSynthTelemetry | null;
  setTimbreWeights(weights: Record<string, number> | null): void;
} {
  const {
    preset: requestedPreset,
    maxPolyphony = 8,
    sampleRate = 48000,
    blockSize = 1024,
    seed = 42,
    defaultTimbre,
    breathiness,
    vibrato = { rateHz: 4.8, depthCents: 6, onsetSec: 0.35 },
    lowpassHz = 2200,
    minMidi,
    releaseMs = 280,
    masterGain = 0.7,
    debug = false,
  } = options ?? {};
  let presetId = requestedPreset ?? "kokoro-af-heart";

  let engine: LiveSynthEngineType | null = null;
  let ctx: any = null;
  let scriptNode: any = null;
  let filterNode: any = null;
  let gainNode: any = null;
  /** Dedicated fan-out for observers. Never sits between gainNode and destination. */
  let tapBus: any = null;
  let currentStatus: MidiStatus = "disconnected";
  let connectTime = 0;
  let noteCounter = 0;

  // Map MIDI note number → FIFO queue of engine noteIds for noteOff
  // lookup. A single-slot map (the previous shape) had the same bug as
  // audio-engine.ts's Map<number, Voice>: a same-pitch noteOn/noteOff pair
  // could overlap another same-pitch pair (unison / fast retrigger), and a
  // "late" noteOff for an already-superseded noteId would wrongly release
  // the newer voice occupying the slot instead (F-c1eab2d2). Bounded at 2
  // — see audio-engine.ts's MAX_VOICES_PER_NOTE for the full rationale.
  const MAX_VOICES_PER_NOTE = 2;
  const activeNoteIds = new Map<number, string[]>();

  const debugLog: Array<{ type: string; t: number; midi?: number; velocity?: number }> = [];

  function now(): number {
    return ctx ? ctx.currentTime - connectTime : 0;
  }

  return {
    debugLog,

    async connect(): Promise<void> {
      if (currentStatus === "connected") return;

      // Load synth modules
      const { LiveSynthEngine, loadVoicePreset } = await loadSynthEngine();

      // Load preset (graceful fallback to default-voice only when preset was omitted)
      const presetsDir = findPresetsDir();
      let manifestPath = join(presetsDir, presetId, "voicepreset.json");
      if (!existsSync(manifestPath) && requestedPreset === undefined) {
        const fallbackPath = join(presetsDir, "default-voice", "voicepreset.json");
        if (existsSync(fallbackPath)) {
          presetId = "default-voice";
          manifestPath = fallbackPath;
        }
      }
      if (!existsSync(manifestPath)) {
        const available = listVocalSynthPresets();
        throw new Error(
          `Vocal synth preset '${presetId}' not found. Available: [${available.join(", ")}]`
        );
      }
      const preset = await loadVoicePreset(manifestPath);

      // Resolve default timbre
      const timbreNames = Object.keys(preset.timbres);
      const resolvedTimbre = defaultTimbre && timbreNames.includes(defaultTimbre)
        ? defaultTimbre
        : timbreNames[0];

      // ScriptProcessor consumes one synth frame per context frame. The device
      // can negotiate a different rate from the one requested.
      const AudioContext = await loadAudioContext();
      ctx = new AudioContext({ sampleRate });
      const actualRate = Number(ctx.sampleRate);
      const config: LiveEngineConfigType = {
        sampleRateHz: Number.isFinite(actualRate) && actualRate > 0 ? actualRate : sampleRate,
        blockSize,
        maxPolyphony,
        defaultTimbre: resolvedTimbre,
        rngSeed: seed,
      };
      try {
        engine = new LiveSynthEngine(config, preset);
        engine.play();
      } catch (error) {
        await this.disconnect();
        throw error;
      }

      // Master gain
      gainNode = ctx.createGain();
      gainNode.gain.value = masterGain;
      gainNode.connect(ctx.destination);

      // Script processor: pump engine blocks into Web Audio.
      // node-web-audio-api requires inputChannels in [1, 32] (0 throws RangeError).
      scriptNode = ctx.createScriptProcessor(blockSize, 1, 1);
      let synthAudioErrorLogged = false;
      scriptNode.onaudioprocess = (event: any) => {
        if (!engine) return;
        const output = event.outputBuffer.getChannelData(0);
        try {
          const rendered = engine.render();
          // Copy rendered PCM into output (lengths should match)
          const len = Math.min(output.length, rendered.length);
          for (let i = 0; i < len; i++) {
            output[i] = rendered[i];
          }
        } catch (err) {
          for (let i = 0; i < output.length; i++) output[i] = 0;
          if (!synthAudioErrorLogged) {
            const msg = err instanceof Error ? err.message : String(err);
            console.error(`Vocal synth audio error (further errors suppressed): ${msg}`);
            synthAudioErrorLogged = true;
          }
        }
      };
      // Warmth lowpass filter (rolls off harsh upper-mid additive buzz while keeping vowel formants clear)
      if (typeof lowpassHz === "number" && Number.isFinite(lowpassHz) && lowpassHz > 0 && typeof ctx.createBiquadFilter === "function") {
        filterNode = ctx.createBiquadFilter();
        filterNode.type = "lowpass";
        filterNode.frequency.value = lowpassHz;
        filterNode.Q.value = 0.707;
        scriptNode.connect(filterNode);
        filterNode.connect(gainNode);
      } else {
        scriptNode.connect(gainNode);
      }

      connectTime = ctx.currentTime;
      currentStatus = "connected";

      if (debug) {
        debugLog.push({ type: "connect", t: 0 });
      }
    },

    async disconnect(): Promise<void> {
      const disconnectAt = now();
      if (engine) {
        engine.stop();
        engine = null;
      }
      if (scriptNode) {
        try { scriptNode.disconnect(); } catch { /* ok */ }
        scriptNode = null;
      }
      if (filterNode) {
        try { filterNode.disconnect(); } catch { /* ok */ }
        filterNode = null;
      }
      if (gainNode) {
        try { gainNode.disconnect(); } catch { /* ok */ }
        gainNode = null;
      }
      tapBus = null;
      if (ctx) {
        try { await ctx.close(); } catch { /* ok */ }
        ctx = null;
      }
      activeNoteIds.clear();
      currentStatus = "disconnected";

      if (debug) {
        debugLog.push({ type: "disconnect", t: disconnectAt });
      }
    },

    status(): MidiStatus {
      return currentStatus;
    },

    listPorts(): string[] {
      return [`VocalSynth:${presetId}`];
    },

    /**
     * Fan-out bus for observers. Lazily `gainNode.connect(tapBus)`.
     * gainNode is this engine's master in all but name. The existing
     * gainNode → destination edge is not touched, so a tap cannot
     * silence the instrument.
     */
    createTapOutput(): unknown {
      if (!ctx || currentStatus !== "connected" || !gainNode) {
        throw new Error("Vocal synth engine not connected");
      }
      if (!tapBus) tapBus = createTapBus(ctx, gainNode);
      return tapBus;
    },

    noteOn(note: number, velocity: number, _channel?: number): void {
      if (!engine || currentStatus !== "connected") return;
      if (typeof minMidi === "number" && note < minMidi) return;

      // Bounded overlap instead of an unconditional release — a same-pitch
      // noteOn/noteOff pair can legitimately overlap another same-pitch
      // pair (unison / fast retrigger). Only once a pitch already has
      // MAX_VOICES_PER_NOTE voices queued do we release the oldest
      // (F-c1eab2d2).
      let queue = activeNoteIds.get(note);
      if (queue && queue.length >= MAX_VOICES_PER_NOTE) {
        const oldestId = queue.shift()!;
        engine.noteOff(oldestId);
        if (queue.length === 0) activeNoteIds.delete(note);
      }

      const noteId = `n${noteCounter++}`;
      queue = activeNoteIds.get(note);
      if (!queue) {
        queue = [];
        activeNoteIds.set(note, queue);
      }
      queue.push(noteId);

      const noteOnConfig: {
        noteId: string;
        midi: number;
        velocity: number;
        breathiness?: number;
        vibrato?: { rateHz: number; depthCents: number; onsetSec: number };
      } = {
        noteId,
        midi: note,
        velocity: velocity / 127,
      };

      if (typeof breathiness === "number" && Number.isFinite(breathiness)) {
        noteOnConfig.breathiness = Math.max(0, Math.min(1, breathiness));
      }
      if (vibrato) {
        noteOnConfig.vibrato = vibrato;
      }

      engine.noteOn(noteOnConfig);

      if (debug) {
        debugLog.push({ type: "on", t: now(), midi: note, velocity });
      }
    },

    noteOff(note: number, _channel?: number): void {
      if (!engine || currentStatus !== "connected") return;

      // FIFO pairing — release the OLDEST still-active noteId for this
      // pitch, not "whatever's in a single slot" (F-c1eab2d2).
      const queue = activeNoteIds.get(note);
      if (queue && queue.length > 0) {
        const noteId = queue.shift()!;
        if (queue.length === 0) activeNoteIds.delete(note);
        engine.noteOff(noteId, releaseMs);
      }

      if (debug) {
        debugLog.push({ type: "off", t: now(), midi: note });
      }
    },

    allNotesOff(_channel?: number): void {
      if (!engine) return;
      engine.panic();
      activeNoteIds.clear();
    },

    async playNote(midiNote: MidiNote): Promise<void> {
      if (!engine || currentStatus !== "connected") return;

      const durationMs = typeof midiNote.durationMs === "number"
        ? midiNote.durationMs
        : parseInt(midiNote.durationMs, 10) || 500;

      this.noteOn(midiNote.note, midiNote.velocity ?? 80);
      await new Promise(resolve => setTimeout(resolve, durationMs));
      this.noteOff(midiNote.note);
    },

    // ── Extended API ──

    getTelemetry(): VocalSynthTelemetry | null {
      if (!engine) return null;
      const t = engine.getTelemetryAndReset();
      return {
        voicesActive: t.voicesActive,
        voicesMax: t.voicesMax,
        peakDbfs: t.peakDbfs,
        rtf: t.rtf,
      };
    },

    setTimbreWeights(weights: Record<string, number> | null): void {
      if (engine) engine.setTimbreWeights(weights);
    },
  };
}
