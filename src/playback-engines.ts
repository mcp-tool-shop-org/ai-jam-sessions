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
import { createVocalSynthEngine } from "./vocal-synth-adapter.js";
import { createLayeredEngine } from "./layered-engine.js";
import type { GuitarVoiceId } from "./guitar-voices.js";
import type { PianoVoiceId } from "./piano-voices.js";
import { ENGINE_LABELS, type PlaybackEngineId, type VmpkConnector } from "./types.js";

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
      return createLayeredEngine([pianoEngine, createVocalSynthEngine()], {
        label: "piano+synth",
        children: [
          { id: "piano", label: pianoLabel },
          { id: "synth", label: "vocal-synth" },
        ],
      });
    }
    case "vocal+synth":
      return createLayeredEngine([createVocalEngine(), createVocalSynthEngine()], {
        label: "vocal+synth",
        children: [
          { id: "vocal", label: ENGINE_LABELS.vocal },
          { id: "synth", label: "vocal-synth" },
        ],
      });
    case "guitar+synth":
      return createLayeredEngine([createGuitarEngine({ voice: guitarVoice }), createVocalSynthEngine()], {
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
