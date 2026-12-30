// ─── ai-jam-sessions: Audio Analysis ─────────────────────────────────────────
//
// The audio counterpart to the MIDI inspector surface.
//
// THE ARCHITECTURE IN ONE PARAGRAPH. The model already queries the SCORE
// through deterministic tools rather than eyeballing a piano roll, because
// eyeballing is unreliable. Sound gets the same treatment. This layer turns
// rendered audio into numbers the model can reason about, and those numbers,
// not a picture, are what the timing and pitch gates run on. A spectrogram
// image is an optional orientation aid layered on top, never the measurement.
// The evidence for that split is in docs/spectrogram-surface-study-2026-09.md.
//
// LAYERS, bottom to top:
//   fft / window        numerical primitives, zero dependencies
//   stft                framing, padding, the transform itself
//   mel                 the mel scale and filterbank, both conventions pinned
//   db                  decibel scaling, absolute for analysis, peak for display
//   cqt                 true constant-Q, sparse Brown–Puckette kernels
//   onsets              SuperFlux on log-mel (or any TimeFrequencyData)
//   pitch               YIN plus the cents-against-target gate
//   loudness            BS.1770-4 LUFS, peak dBFS, clipped-sample runs
//   defects             dropouts (gaps) and noise bursts / clicks
//   loop-seam           the click where a loop's end meets its start
//   balance             spectral balance by band, against pink noise or a reference
//   wav                 minimal RIFF/WAVE decode, the way audio gets in
//   transcribe          monophonic notes → MidiNoteEvent[] (lossy at the convert)
//   render              spectrogram → PNG bytes (tier 3, orientation only)
//   fixtures            synthetic generators for tests and later goldens
//   stream              incremental ring-buffer analyser (live path; reuses offline)
//   ensemble            live intent + acoustic view, per instrument
//   tap                 ScriptProcessor fan-out from a dedicated tap bus
//   tap-bus             the GainNode helper every engine's createTapOutput uses
//   bridge              PlaybackController events → Ensemble (audio clock)
//   roster              connector → instrument list (solo vs layered)
//
// The inspector stack (fft through fixtures) is pure and synchronous: no
// files, no network, no Web Audio. stream, ensemble and roster stay pure
// DSP. tap and bridge are the live-graph layer — they take a node and a
// controller; they never create an AudioContext.
// ─────────────────────────────────────────────────────────────────────────────

export { Fft, isPowerOfTwo, fftFrequencies } from "./fft.js";

export {
  hann,
  hamming,
  blackman,
  rectangular,
  window,
  type WindowName,
} from "./window.js";

export {
  reflectPad,
  frameCountFor,
  frameSignal,
  stft,
  type StftOptions,
  type Spectrogram,
  type TimeFrequencyData,
  type TimeFrequencyScale,
} from "./stft.js";

export {
  hzToMel,
  melToHz,
  melFrequencies,
  melFilterbank,
  applyFilterbank,
  type MelScale,
  type MelNorm,
  type MelFilterbankOptions,
  type MelFilterbank,
} from "./mel.js";

export {
  powerToDb,
  amplitudeToDb,
  type DbOptions,
} from "./db.js";

export {
  C1_HZ,
  KERNEL_SPARSITY,
  qFactor,
  binToMidi,
  midiToBin,
  cqtBinFrequencies,
  cqtKernels,
  cqt,
  type CqtOptions,
  type CqtParams,
  type CqtKernels,
  type CqtSpectrogram,
} from "./cqt.js";

export {
  HOUSE_TOLERANCE_MS,
  MIR_EVAL_TOLERANCE_MS,
  ONSET_DETECTOR_CAVEAT,
  maxFilterFrame,
  superfluxNovelty,
  spectralFluxNovelty,
  detectOnsets,
  scoreOnsets,
  type OnsetOptions,
  type OnsetEvent,
  type OnsetResult,
  type OnsetScore,
} from "./onsets.js";

export {
  YIN_THRESHOLD,
  PITCH_FAIL_CENTS,
  PITCH_WARN_CENTS,
  OCTAVE_TRIPWIRE_CENTS,
  hzToMidi,
  midiToHz,
  centsFromTarget,
  yinFrame,
  trackPitch,
  scorePitchWindow,
  type PitchOptions,
  type PitchFrame,
  type PitchTrack,
  type PitchVerdict,
} from "./pitch.js";

export {
  transcribe,
  toMidiNoteEvents,
  velocityFromRms,
  MIN_DURATION_SEC,
  MIN_CONFIDENCE,
  type TranscribeOptions,
  type TranscribedNote,
  type TranscribeResult,
} from "./transcribe.js";

export {
  BS1770_ABSOLUTE_GATE_LUFS,
  BS1770_RELATIVE_GATE_LU,
  BS1770_LOUDNESS_OFFSET,
  BS1770_SURROUND_WEIGHT,
  LOUDNESS_BLOCK_SEC,
  LOUDNESS_BLOCK_OVERLAP,
  CLIP_THRESHOLD,
  bs1770ChannelWeights,
  kWeightingBiquads,
  filterBiquad,
  kWeight,
  integratedLoudnessFromBlocks,
  measureLevels,
  type BiquadCoeffs,
  type ClipRun,
  type LoudnessChannelMode,
  type LevelInput,
  type LevelReport,
  type LevelOptions,
} from "./loudness.js";

export {
  GAP_DETECTOR_CAVEAT,
  BURST_DETECTOR_CAVEAT,
  rmsEnvelope,
  detectGaps,
  detectBursts,
  type RmsEnvelope,
  type EnvelopeOptions,
  type GapEvent,
  type GapOptions,
  type BurstKind,
  type BurstEvent,
  type BurstOptions,
} from "./defects.js";

export {
  BALANCE_BANDS,
  BALANCE_GATE_DB,
  BALANCE_ROLLOFF_FRACTION,
  TILT_FLOOR_DB,
  BALANCE_CAVEAT,
  measureBalance,
  compareBalance,
  type BalanceBandSpec,
  type BalanceOptions,
  type BalanceBand,
  type BalanceReport,
  type BalanceBandDifference,
  type BalanceComparison,
} from "./balance.js";

export {
  LOOP_SEAM_CAVEAT,
  SEAM_STEP_CLICK_RISK,
  SEAM_LEVEL_STEP_DB,
  checkLoopSeam,
  type LoopSeamOptions,
  type LoopSeamReport,
  type LoopSeamVerdict,
} from "./loop-seam.js";

export {
  decodeWav,
  type WavChannelMode,
  type DecodedAudio,
  type DecodeWavOptions,
} from "./wav.js";

export {
  renderSpectrogram,
  encodeIndexedPng,
  indexedPngByteLength,
  DEFAULT_WIDTH,
  DEFAULT_HEIGHT,
  DEFAULT_TOP_DB,
  type ColormapName,
  type ZlibCompressor,
  type OverlayNote,
  type ContourPoint,
  type Gridline,
  type RenderOptions,
  type RenderSidecar,
} from "./render.js";

export {
  AudioStream,
  DEFAULT_HOP_LENGTH,
  DEFAULT_WINDOW_SEC,
  DEFAULT_N_FFT,
  DEFAULT_POST_AVG_SEC,
  EDGE_POLICY_WITHHOLD,
  type StreamOptions,
  type StreamSnapshot,
  type EdgePolicy,
} from "./stream.js";

export {
  sine,
  harmonicStack,
  clickTrain,
  chirp,
  vibratoNote,
  type SineOptions,
  type HarmonicStackOptions,
  type ClickTrainOptions,
  type ChirpOptions,
  type VibratoNoteOptions,
} from "./fixtures.js";

export {
  Ensemble,
  RELEASE_LOOKBACK_SEC,
  type InstrumentSpec,
  type NoteOnInput,
  type SoundingNote,
  type InstrumentView,
  type EnsembleView,
} from "./ensemble.js";

export {
  attachTap,
  TAP_BUFFER_SIZE,
  type AttachTapOptions,
  type TapHandle,
} from "./tap.js";

export {
  createTapBus,
  type TapBusGain,
  type TapBusContext,
  type TapBusSource,
} from "./tap-bus.js";

export {
  subscribeEnsemble,
  audioClockSeconds,
  type BridgeOptions,
} from "./bridge.js";

export {
  rosterFor,
  soloInstrument,
  type SoloIdentity,
} from "./roster.js";

export {
  SINGER_SWEET_SPOTS,
  detectKeyModeFromText,
  auditVocalScorePreflight,
  extractVocalF010ms,
  computeUncorrectedPitchTruth,
  computeBackingConsonanceAndMode,
  computeFlowAndTimbreTells,
  scoreFivePillars,
  renderVocalCriticSvg,
  auditVocalPerformance,
  auditVocalGlitches,
  formatVocalPreflightReport,
  formatVocalCriticReport,
  type KeyMode,
  type CriticVerdict,
  type VocalScoreNote,
  type VocalScorePhrase,
  type VocalScoreInput,
  type VocalPreflightIssue,
  type VocalPreflightMetrics,
  type VocalPreflightReport,
  type VocalNoteDetail,
  type UncorrectedPitchMetrics,
  type BackingConsonanceMetrics,
  type FlowTimbreMetrics,
  type OptionalEarMetrics,
  type OptionalClapMetrics,
  type OptionalEyeMetrics,
  type VocalCriticPillars,
  type VocalCriticReport,
  type VocalGlitchKind,
  type VocalGlitchEvent,
  type VocalGlitchReport,
  type AuditVocalGlitchesOptions,
  type AuditVocalPerformanceOptions,
} from "./vocal-critic.js";

export {
  auditVocalVibrato,
  auditVocalExpressiveness,
  auditStudioVocalScorecard,
  formatStudioVocalScorecard,
  type VibratoClassification,
  type ExpressivenessVerdict,
  type StudioReadinessVerdict,
  type VibratoHoldMetric,
  type VibratoAuditReport,
  type BreathSwooshEvent,
  type ExpressivenessAuditReport,
  type StudioVocalScorecard,
  type AuditVocalVibratoOptions,
  type AuditVocalExpressivenessOptions,
  type AuditStudioVocalScorecardOptions,
} from "./vocal-scorecard.js";

export {
  PRODUCTION_LESSONS,
  queryProductionLessons,
  formatProductionLessonsBrief,
  type LessonSource,
  type LessonStatus,
  type LessonDomain,
  type ProductionLesson,
  type QueryLessonsOptions,
} from "./production-lessons.js";
