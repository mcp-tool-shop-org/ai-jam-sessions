export {
  alignLyricsToNotes,
  alignSyllablesToNotes,
  tokenizeLyricUnits,
  DEFAULT_BORROW_RELEASE,
  resolveBorrowRelease,
} from "./align-lyrics.js";
export { extractMelodyNotes, applyPhraseVibrato } from "./melody-notes.js";
export { buildScoreLockedVocals, scoreDurationSec } from "./score-locked.js";
export { createScoreSinger, renderScoreLockedPcm, listScoreSingerPresets } from "./score-singer.js";
export { loadEngineG2P } from "./g2p.js";
export { renderOfflineSvs } from "./svs-offline.js";
export { generateFullSong } from "./song-generate.js";
export { renderTractScore, TRACT_VOWELS } from "./tract-render.js";
export { BreathContext, BREATH } from "./breath.js";
export { getVocalTune, realizeVocalTune, AMAZING_GRACE_TUNE } from "./tunes.js";
export { retuneLockedTake, pitchShiftPreserveDuration } from "./voice-changer.js";
export {
  renderKokoroLead,
  resolveKokoroLockWav,
  kokoroLeadHint,
  loadKokoroLockWav,
  validateKokoroCarrier,
  MIN_KOKORO_CARRIER_DURATION_SEC,
  MIN_KOKORO_CARRIER_RMS_DBFS,
} from "./kokoro-lead.js";
export { renderSoulxLead, createSoulxScoreSinger } from "./soulx-singer.js";
export { deriveScoreClock, detectMelodyTrack } from "./score-clock.js";
export type {
  ScoreNote,
  ScorePhoneme,
  LyricSyllable,
  AlignOptions,
  BorrowReleasePolicy,
  NoteSyllableMap,
  AlignResult,
  LyricG2P,
} from "./types.js";
export type { BuiltVocalScore } from "./score-locked.js";
export type { ScoreSinger } from "./score-singer.js";
export type { SoulxSingerConfig } from "./soulx-singer.js";
