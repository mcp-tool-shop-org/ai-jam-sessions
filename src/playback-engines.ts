// ─── ai-jam-sessions: Shared Playback Engine Factory ─────────────────────────
//
// Single engine instantiation helper shared by CLI (`src/cli.ts`) and MCP
// (`src/mcp-server.ts`) across all 9 canonical playback engines. Layered
// engines always attach explicit `children` metadata so `rosterFor()` and
// `ensemble_now` inspect and tap each voice independently.
// ─────────────────────────────────────────────────────────────────────────────

import { createAudioEngine } from "./audio-engine.js";
import { createSampleEngine } from "./sample-engine.js";
import { resolvePianoSamplesDir } from "./sample-paths.js";
import { createVocalEngine } from "./vocal-engine.js";
import { createTractEngine, type TractVoiceId } from "./vocal-tract-engine.js";
import { createGuitarEngine } from "./guitar-engine.js";
import { createVocalSynthEngine, type VocalSynthOptions } from "./vocal-synth-adapter.js";
import { createLayeredEngine } from "./layered-engine.js";
import type { GuitarVoiceId } from "./guitar-voices.js";
import type { PianoVoiceId } from "./piano-voices.js";
import { ENGINE_LABELS, type PlaybackEngineId, type VmpkConnector } from "./types.js";

/**
 * Backing-pad tuning for the synth child inside layered engines (`piano+synth`,
 * `guitar+synth`, `vocal+synth`): keeps pitch locked to equal temperament
 * (`depthCents: 4`), rolls off nasal upper-mid buzz (`lowpassHz: 1800`), sits
 * cleanly behind the primary instrument (`masterGain: 0.26`), and skips
 * sub-vocal bass notes (`minMidi: 48`, C3) on harmonic accompaniments.
 */
const LAYERED_SYNTH_OPTIONS: VocalSynthOptions = {
  preset: "kokoro-af-heart",
  blockSize: 1024,
  masterGain: 0.45,
  lowpassHz: 1600,
  minMidi: 48,
  releaseMs: 350,
  vibrato: { rateHz: 4.5, depthCents: 4, onsetSec: 0.4 },
};

/** Thrown when `engine: "sample"` is requested but no Salamander sample pack is installed. */
export class SamplePackMissingError extends Error {
  constructor(message = "Sampled piano is not installed. Set AI_JAM_SAMPLES_DIR to an Accurate-Salamander directory, or use the oscillator piano fallback.") {
    super(message);
    this.name = "SamplePackMissingError";
  }
}

export interface CreatePlaybackEngineOptions {
  engine: PlaybackEngineId;
  /** Oscillator piano voice preset. When omitted on `piano+synth`, sampled piano is used if installed and `preferSampleForLayered` is true. */
  keyboard?: PianoVoiceId;
  /** Guitar voice preset (used by `guitar` and `guitar+synth`). */
  guitarVoice?: GuitarVoiceId;
  /** Vocal tract voice preset (used by `tract`). */
  tractVoice?: TractVoiceId;
  /**
   * When true (default), `piano+synth` uses the sampled Concert Grand if a
   * Salamander pack is installed and no explicit `keyboard` override was given.
   */
  preferSampleForLayered?: boolean;
}

/**
 * Instantiate any of the 9 canonical playback engines.
 * Layered combinations attach explicit `children` metadata so `rosterFor()` and
 * `ensemble_now` can distinguish (and separately tap) each voice.
 */
export function createPlaybackEngine(options: CreatePlaybackEngineOptions): VmpkConnector {
  const keyboardId: PianoVoiceId = options.keyboard ?? "grand";
  const guitarVoice: GuitarVoiceId = options.guitarVoice ?? "steel-dreadnought";
  const tractVoice: TractVoiceId = options.tractVoice ?? "soprano";
  const preferSampleForLayered = options.preferSampleForLayered ?? true;

  switch (options.engine) {
    case "tract":
      return createTractEngine({ voice: tractVoice });
    case "vocal":
      return createVocalEngine();
    case "synth":
      return createVocalSynthEngine();
    case "sample": {
      const samplesDir = resolvePianoSamplesDir();
      if (!samplesDir) {
        throw new SamplePackMissingError();
      }
      return createSampleEngine({ samplesDir });
    }
    case "guitar":
      return createGuitarEngine({ voice: guitarVoice });
    case "piano+synth": {
      const samplesDir = preferSampleForLayered && options.keyboard === undefined
        ? resolvePianoSamplesDir()
        : null;
      const pianoEngine = samplesDir
        ? createSampleEngine({ samplesDir })
        : createAudioEngine(keyboardId);
      const pianoLabel = samplesDir
        ? ENGINE_LABELS.sample
        : options.keyboard
          ? `${keyboardId} piano`
          : ENGINE_LABELS.piano;
      return createLayeredEngine([pianoEngine, createVocalSynthEngine(LAYERED_SYNTH_OPTIONS)], {
        label: "piano+synth",
        children: [
          { id: "piano", label: pianoLabel },
          { id: "synth", label: "vocal-synth" },
        ],
      });
    }
    case "vocal+synth":
      return createLayeredEngine([createVocalEngine(), createVocalSynthEngine({ ...LAYERED_SYNTH_OPTIONS, minMidi: undefined })], {
        label: "vocal+synth",
        children: [
          { id: "vocal", label: ENGINE_LABELS.vocal },
          { id: "synth", label: "vocal-synth" },
        ],
      });
    case "guitar+synth":
      return createLayeredEngine([createGuitarEngine({ voice: guitarVoice }), createVocalSynthEngine(LAYERED_SYNTH_OPTIONS)], {
        label: "guitar+synth",
        children: [
          { id: "guitar", label: options.guitarVoice ? `${guitarVoice} guitar` : ENGINE_LABELS.guitar },
          { id: "synth", label: "vocal-synth" },
        ],
      });
    case "piano":
    default:
      return createAudioEngine(keyboardId);
  }
}
