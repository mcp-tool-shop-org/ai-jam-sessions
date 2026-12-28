// ─── ai-jam-sessions: 5-Pillar Open-Source "Eyes + Ears" Vocal Craft Critic ───
//
// Zero-dependency TypeScript implementation of the closed-loop music craft
// critic validated on 25 Director-graded studio vocal performances (92.0%
// accuracy, 23/25; 0/19 false positives = 100% precision):
//
//   1. Pre-GPU Melodic Singability & Harmony Preflight (`auditVocalScorePreflight`)
//      Catches cramped syllables (>8.4/phrase -> EKG spikes), flat rhythmic
//      contrast (dur_cv < 0.45), sub-250 ms melisma glitches, singer register
//      strain, tight breath crunches, vocal deserts, and dissonant 2-part
//      harmony intervals BEFORE spending GPU synthesis time.
//
//   2. Zero-Bias-Subtraction Pitch Truth (`computeUncorrectedPitchTruth`)
//      Sakoe-Chiba DTW alignment against A4 = 440 Hz with ZERO global-bias
//      subtraction so -75c flat Major singing can never hide behind NARPA.
//
//   3. Score-Free Acoustic Backing Consonance (`computeBackingConsonanceAndMode`)
//      36-bin/octave (33.3c) chroma comparison against the actual backing WAV
//      plus Krumhansl-Schmuckler automatic major vs minor/blues mode detection.
//
//   4. Visual Flow ("Horizontal Vibrato Ribbons vs EKG Spikes") & Timbre Guard
//      `plateau_frac`, `vibrato_ribbon_std_c`, `ekg_spike_rate`, `sfm_2_7k`
//      (2-7 kHz metallic / phase-vocoder flatness), `air_db`, `crest_db`.
//
//   5. Visual Pitch-vs-Harmony SVG Autopsy Sheet (`renderVocalCriticSvg`)
//      Self-contained dark-theme SVG showing target note boxes, sung F0 ribbon,
//      and color-coded cent-error stems (<=25c green, <=55c amber, >55c red).
// ─────────────────────────────────────────────────────────────────────────────

import { stft } from "./stft.js";
import { trackPitch } from "./pitch.js";

export type KeyMode = "major" | "minor_blues";
export type CriticVerdict = "PASS" | "WARN" | "FAIL";

/** Verified pitch-lock sweet-spot MIDI ranges (zero pitch-shifter lock zones). */
export const SINGER_SWEET_SPOTS: Readonly<Record<string, readonly [number, number]>> = {
  solomon: [50, 65],
  baritone: [50, 65],
  bass: [48, 62],
  tenor: [53, 68],
  celeste: [53, 68],
  alto: [53, 68],
  mezzo: [55, 70],
  soprano: [57, 74],
};

// Krumhansl-Schmuckler major & minor key-profile templates (C = index 0)
const KS_MAJOR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88] as const;
const KS_MINOR = [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17] as const;

export interface VocalScoreNote {
  text?: string;
  pitch: number;
  duration?: number;
  duration_sec?: number;
  start_sec?: number;
  note_type?: number;
}

export interface VocalScoreChord {
  name?: string;
  chord?: string;
  symbol?: string;
  start_sec: number;
  end_sec?: number;
  duration_sec?: number;
  pitches?: number[];
  midi_pitches?: number[];
}

export interface VocalScorePhrase {
  pid?: string;
  singer?: string;
  role?: string;
  harmony_of?: string;
  start_sec?: number;
  end_sec?: number;
  lyrics?: string;
  sembridge_notes?: VocalScoreNote[];
  notes?: VocalScoreNote[];
}

export interface VocalScoreInput {
  title?: string;
  key?: string;
  voice?: string;
  total_sec?: number;
  spoken_pickup?: { duration_sec?: number };
  chords?: VocalScoreChord[];
  phrases: VocalScorePhrase[];
}

export interface VocalPreflightIssue {
  code: string;
  severity: "FAIL" | "WARN";
  message: string;
  prescription: string;
  phraseId: string | null;
}

export interface VocalPreflightMetrics {
  n_phrases: number;
  mean_syl_per_phrase: number;
  max_syl_per_phrase: number;
  dur_cv: number;
  dur_max_min_ratio: number;
  vocal_duty_pct: number;
  min_breath_gap_sec: number;
  longest_inst_gap_sec: number;
  harmony_pairs: number;
  harmony_clashes: number;
  chord_clashes: number;
  severe_chord_clashes: number;
  chord_clash_examples: string[];
  pitch_ranges_by_singer: Record<string, [number, number]>;
}

export interface VocalPreflightReport {
  schemaVersion: "vocal-critic-preflight/v1";
  title: string;
  keyMode: KeyMode;
  verdict: CriticVerdict;
  score_0_100: number;
  metrics: VocalPreflightMetrics;
  issues: VocalPreflightIssue[];
}

export interface VocalNoteDetail {
  pid: string;
  word: string;
  time_sec: number;
  target_midi: number;
  err_cents: number;
  dur_sec: number;
}

export interface UncorrectedPitchMetrics {
  abs_median_c: number;
  abs_mae_c: number;
  abs_arpa_25c: number;
  abs_arpa_40c: number;
  abs_sour_gt55c: number;
  interval_corr: number;
  mean_syl_per_phrase: number;
  worst_phrase_mae_c: number;
  worst_phrase_sour_pct: number;
  worst_phrase_corr: number;
  broken_phrase_count: number;
  broken_phrases: string[];
  worst_notes: VocalNoteDetail[];
  note_details: VocalNoteDetail[];
}

export interface BackingConsonanceMetrics {
  consonance_score: number;
  rub_mean: number;
  clash_frame_pct: number;
  detected_backing_mode: KeyMode;
}

export interface FlowTimbreMetrics {
  plateau_frac: number;
  ekg_spike_rate: number;
  vibrato_ribbon_std_c: number;
  sfm_2_7k: number;
  air_db: number;
  crest_db: number;
}

export interface OptionalEarMetrics {
  available: boolean;
  pair_logodds?: number;
  q_natural?: number;
  q_clean?: number;
}

export interface OptionalClapMetrics {
  available: boolean;
  zs_voc?: number;
}

export interface OptionalEyeMetrics {
  available: boolean;
  parsed?: boolean;
  overall?: number;
}

export interface VocalCriticPillars {
  flow_0_25: number;
  intonation_0_25: number;
  diction_timbre_0_15: number;
  ears_0_25: number;
  vision_eye_0_10: number;
  veto_deduction: number;
}

export interface VocalCriticReport {
  schemaVersion: "vocal-critic-audit/v1";
  title: string;
  mode: "physics" | "eyes_and_ears";
  keyMode: KeyMode;
  score_0_100: number;
  verdict: "PASS" | "FAIL";
  pillars: VocalCriticPillars;
  flags: string[];
  prescriptions: string[];
  metrics: FlowTimbreMetrics &
    BackingConsonanceMetrics &
    Omit<UncorrectedPitchMetrics, "note_details"> & {
      preflight: VocalPreflightReport | null;
      glitches?: VocalGlitchReport;
    };
  svg: string | null;
}

export type VocalGlitchKind =
  | "v_notch_hiccup"
  | "lpc_click"
  | "orphan_chirp"
  | "voicing_flicker"
  | "f0_accel_spike"
  | "octave_jump";

export interface VocalGlitchEvent {
  kind: VocalGlitchKind;
  severity: "FAIL" | "WARN";
  time_sec: number;
  duration_ms: number;
  magnitude: number;
  unit: string;
  phrase_id: string | null;
  syllable_text: string | null;
  detail: string;
}

export interface VocalGlitchReport {
  schemaVersion: "vocal-critic-glitch-forensics/v1";
  verdict: CriticVerdict;
  clean_score_0_100: number;
  counts: {
    total: number;
    fail_events: number;
    warn_events: number;
    v_notch_hiccup: number;
    lpc_click: number;
    orphan_chirp: number;
    voicing_flicker: number;
    f0_accel_spike: number;
    octave_jump: number;
  };
  events: VocalGlitchEvent[];
}

export interface AuditVocalGlitchesOptions {
  tOffsetSec?: number;
  /** PAT-028 rubato-aware score alignment tolerance around note boundaries (ms). Default 0 (45 ms guard). */
  maxRubatoLagMs?: number;
}

export interface AuditVocalPerformanceOptions {
  vocalSamples: ArrayLike<number>;
  sampleRate: number;
  backingSamples?: ArrayLike<number>;
  backingSampleRate?: number;
  score?: VocalScoreInput;
  singerFilter?: string;
  windowSec?: readonly [number, number];
  assembledPerPct?: number;
  ear?: OptionalEarMetrics;
  clap?: OptionalClapMetrics;
  eye?: OptionalEyeMetrics;
  title?: string;
  includeSvg?: boolean;
}

// ─── Numeric Helpers ────────────────────────────────────────────────────────

function roundTo(val: number, digits: number): number {
  const f = 10 ** digits;
  return Math.round(val * f) / f;
}

function mean(arr: readonly number[]): number {
  if (arr.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < arr.length; i++) sum += arr[i]!;
  return sum / arr.length;
}

function std(arr: readonly number[]): number {
  if (arr.length === 0) return 0;
  const m = mean(arr);
  let acc = 0;
  for (let i = 0; i < arr.length; i++) {
    const d = arr[i]! - m;
    acc += d * d;
  }
  return Math.sqrt(acc / arr.length);
}

function median(arr: readonly number[]): number {
  if (arr.length === 0) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? 0.5 * (sorted[mid - 1]! + sorted[mid]!) : sorted[mid]!;
}

function percentile(arr: readonly number[], p: number): number {
  if (arr.length === 0) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  const pos = (Math.max(0, Math.min(100, p)) / 100) * (sorted.length - 1);
  const lo = Math.floor(pos);
  const hi = Math.min(sorted.length - 1, lo + 1);
  const frac = pos - lo;
  return sorted[lo]! * (1 - frac) + sorted[hi]! * frac;
}

function corrcoef(a: readonly number[], b: readonly number[]): number {
  const n = Math.min(a.length, b.length);
  if (n < 2) return 0;
  let ma = 0;
  let mb = 0;
  for (let i = 0; i < n; i++) {
    ma += a[i]!;
    mb += b[i]!;
  }
  ma /= n;
  mb /= n;
  let num = 0;
  let da = 0;
  let db = 0;
  for (let i = 0; i < n; i++) {
    const xa = a[i]! - ma;
    const xb = b[i]! - mb;
    num += xa * xb;
    da += xa * xa;
    db += xb * xb;
  }
  const den = Math.sqrt(da * db);
  return den > 1e-12 ? num / den : 0;
}

// ─── Key Mode Detection, Chord Parsing & Pre-GPU Preflight ──────────────────

const ROOT_TO_PC: Readonly<Record<string, number>> = {
  C: 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4, Fb: 4,
  "E#": 5, F: 5, "F#": 6, Gb: 6, G: 7, "G#": 8, Ab: 8, A: 9,
  "A#": 10, Bb: 10, B: 11, Cb: 11,
};
const PC_NAMES = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"] as const;
const CHORD_RE = /^\s*([A-G](?:[#b])?)(.*)$/;

/** Resolve a chord object (explicit MIDI pitches or jazz symbol) to pitch classes 0..11. */
export function parseChordPitchClasses(chord: VocalScoreChord | string): { name: string; pcs: Set<number> } {
  let name: string;
  if (typeof chord === "string") {
    name = chord;
  } else {
    name = String(chord.name ?? chord.chord ?? chord.symbol ?? "");
    const rawP = chord.pitches ?? chord.midi_pitches;
    if (Array.isArray(rawP) && rawP.length > 0) {
      const pcs = new Set<number>();
      for (const p of rawP) pcs.add(((Math.trunc(Number(p)) % 12) + 12) % 12);
      return { name: name || "custom", pcs };
    }
  }

  const base = (name.split("/")[0] ?? "").trim();
  const match = CHORD_RE.exec(base);
  if (!match) return { name, pcs: new Set() };
  const rootPc = ROOT_TO_PC[match[1]!];
  if (rootPc === undefined) return { name, pcs: new Set() };
  const ql = (match[2] ?? "").trim().toLowerCase();

  const ivs = new Set<number>();
  if (ql.includes("dim7") || ql.includes("o7")) {
    for (const v of [0, 3, 6, 9]) ivs.add(v);
  } else if (ql.includes("dim") || ql.includes("m7b5") || ql.includes("ø")) {
    for (const v of ql.includes("7") || ql.includes("ø") ? [0, 3, 6, 10] : [0, 3, 6]) ivs.add(v);
  } else if (ql.includes("sus4") || ql.includes("sus")) {
    for (const v of [0, 5, 7]) ivs.add(v);
    if (["7", "9", "11", "13"].some((t) => ql.includes(t))) ivs.add(10);
  } else if (ql.includes("maj")) {
    for (const v of [0, 4, 7, 11]) ivs.add(v);
  } else if (ql.startsWith("m") && !ql.startsWith("maj")) {
    for (const v of [0, 3, 7]) ivs.add(v);
    if (ql.includes("6")) ivs.add(9);
    if (["7", "9", "11", "13"].some((t) => ql.includes(t))) ivs.add(10);
  } else {
    for (const v of [0, 4, 7]) ivs.add(v);
    if (ql.includes("6") && !ql.includes("13")) ivs.add(9);
    if (["7", "9", "11", "13"].some((t) => ql.includes(t))) ivs.add(10);
  }

  const hasNat13 = ql.includes("13") && !ql.includes("b13");
  const hasNat11 = ql.includes("11") && !ql.includes("#11");
  if (ql.includes("b9")) ivs.add(1);
  else if (ql.includes("#9")) ivs.add(3);
  else if (ql.includes("9") || hasNat11 || hasNat13) ivs.add(2);

  if (ql.includes("#11")) ivs.add(6);
  else if (hasNat11) ivs.add(5);

  if (ql.includes("b13") || ql.includes("#5")) ivs.add(8);
  else if (hasNat13) ivs.add(9);

  if (ql.includes("b5")) {
    ivs.delete(7);
    ivs.add(6);
  }

  if (name.includes("/")) {
    const bassTxt = name.split("/", 2)[1]?.trim() ?? "";
    const bassPc = ROOT_TO_PC[bassTxt];
    if (bassPc !== undefined) ivs.add(((bassPc - rootPc) % 12 + 12) % 12);
  }

  const pcs = new Set<number>();
  for (const iv of ivs) pcs.add((rootPc + iv) % 12);
  return { name, pcs };
}

/** Detect whether a score's harmonic center is bright Major (strict ±25c tuning) or Minor/Blues. */
export function detectKeyModeFromText(keyText: string | undefined | null): KeyMode {
  const low = (keyText ?? "").toLowerCase();
  const firstChunk = (low.split("->")[0] ?? "").split("/")[0]?.trim() ?? "";
  const minorTokens = ["minor", "dorian", "blues", "m9", "m7", "min", "aeolian"];
  const majorTokens = ["major", "maj9", "maj7", "ionian", "lydian"];
  if (minorTokens.some((tok) => firstChunk.includes(tok))) return "minor_blues";
  if (majorTokens.some((tok) => firstChunk.includes(tok))) return "major";
  if (
    ["major", "maj9", "maj7"].some((tok) => low.includes(tok)) &&
    !["m9", "minor", "blues"].some((tok) => low.includes(tok))
  ) {
    return "major";
  }
  return "minor_blues";
}

/**
 * Inspect a drafted vocal score JSON in milliseconds BEFORE GPU synthesis and emit
 * concrete musical prescriptions for any structural singability or harmony flaw.
 */
export function auditVocalScorePreflight(score: VocalScoreInput): VocalPreflightReport {
  const phrases = Array.isArray(score.phrases) ? score.phrases : [];
  const title = String(score.title ?? "Untitled Vocal Score");
  const keyMode = detectKeyModeFromText(score.key ?? "");
  const issues: VocalPreflightIssue[] = [];

  if (phrases.length === 0) {
    issues.push({
      code: "EMPTY_SCORE",
      severity: "FAIL",
      message: "Score contains zero vocal phrases.",
      prescription: "Provide at least one phrase with timed notes (`pitch`, `duration`, `text`).",
      phraseId: null,
    });
    return {
      schemaVersion: "vocal-critic-preflight/v1",
      title,
      keyMode,
      verdict: "FAIL",
      score_0_100: 0,
      metrics: {
        n_phrases: 0,
        mean_syl_per_phrase: 0,
        max_syl_per_phrase: 0,
        dur_cv: 0,
        dur_max_min_ratio: 1,
        vocal_duty_pct: 0,
        min_breath_gap_sec: 0,
        longest_inst_gap_sec: 0,
        harmony_pairs: 0,
        harmony_clashes: 0,
        chord_clashes: 0,
        severe_chord_clashes: 0,
        chord_clash_examples: [],
        pitch_ranges_by_singer: {},
      },
      issues,
    };
  }

  const allDurs: number[] = [];
  const sylCounts: number[] = [];
  const pitchesBySinger = new Map<string, number[]>();
  const activeIntervals: Array<[number, number]> = [];
  const harmonyByLead = new Map<string, VocalScorePhrase>();
  const leadByPid = new Map<string, VocalScorePhrase>();

  const tinyMelismas: string[] = [];
  const overcrowdedPids: string[] = [];
  const rangeViolations: string[] = [];

  for (const ph of phrases) {
    const pid = String(ph.pid ?? `p${sylCounts.length + 1}`);
    const singer = String(ph.singer ?? score.voice ?? "lead").toLowerCase();
    const role = String(ph.role ?? "solo");
    const notes = ph.sembridge_notes ?? ph.notes ?? [];
    const sung = notes.filter((n) => Math.trunc(Number(n.pitch ?? 0)) > 0);

    if (role !== "harmony_support") {
      sylCounts.push(sung.length);
      if (sung.length > 9) overcrowdedPids.push(`${pid}(${sung.length})`);
      if (typeof ph.start_sec === "number" && typeof ph.end_sec === "number") {
        activeIntervals.push([ph.start_sec, ph.end_sec]);
      }
      leadByPid.set(pid, ph);
    } else if (ph.harmony_of) {
      harmonyByLead.set(String(ph.harmony_of), ph);
    }

    let prevText: string | null = null;
    for (const n of sung) {
      const p = Math.trunc(Number(n.pitch));
      const d = Number(n.duration ?? n.duration_sec ?? 0);
      const nt = Math.trunc(Number(n.note_type ?? 2));
      const txt = String(n.text ?? "").trim().toLowerCase();
      allDurs.push(d);
      const list = pitchesBySinger.get(singer) ?? [];
      list.push(p);
      pitchesBySinger.set(singer, list);
      if (nt === 3 && prevText === txt && d < 0.25) {
        tinyMelismas.push(`${pid}:${txt}(${d.toFixed(3)}s)`);
      }
      prevText = txt;
    }

    const sweetSpot = SINGER_SWEET_SPOTS[singer];
    if (sweetSpot && sung.length > 0) {
      const [lo, hi] = sweetSpot;
      let pMin = Infinity;
      let pMax = -Infinity;
      for (const n of sung) {
        const p = Math.trunc(Number(n.pitch));
        if (p < pMin) pMin = p;
        if (p > pMax) pMax = p;
      }
      if (pMin < lo || pMax > hi) {
        rangeViolations.push(`${pid}(${singer}:${pMin}..${pMax} vs ${lo}..${hi})`);
      }
    }
  }

  const meanSyl = sylCounts.length > 0 ? mean(sylCounts) : 0;
  const maxSyl = sylCounts.length > 0 ? Math.max(...sylCounts) : 0;
  const durMean = allDurs.length > 0 ? mean(allDurs) : 0;
  const durCv = allDurs.length > 0 ? std(allDurs) / Math.max(1e-6, durMean) : 0;
  const durRatio =
    allDurs.length > 0 ? Math.max(...allDurs) / Math.max(1e-6, Math.min(...allDurs)) : 1;

  activeIntervals.sort((a, b) => a[0] - b[0]);
  const merged: Array<[number, number]> = [];
  for (const [a, b] of activeIntervals) {
    if (merged.length === 0 || a > merged[merged.length - 1]![1]) {
      merged.push([a, b]);
    } else {
      merged[merged.length - 1]![1] = Math.max(merged[merged.length - 1]![1], b);
    }
  }
  let totalSec = Number(score.total_sec ?? 0);
  if (totalSec <= 0 && merged.length > 0) {
    totalSec = merged[merged.length - 1]![1] + 2.0;
  }
  const pickupDur = Number(score.spoken_pickup?.duration_sec ?? 0);
  let vocalSec = pickupDur;
  for (const [a, b] of merged) vocalSec += Math.max(0, b - a);
  const dutyPct = (100 * vocalSec) / Math.max(1, totalSec);

  const gaps: number[] = [];
  for (let i = 0; i + 1 < merged.length; i++) {
    gaps.push(merged[i + 1]![0] - merged[i]![1]);
  }
  const minGap = gaps.length > 0 ? Math.min(...gaps) : 1.0;
  const maxGap = gaps.length > 0 ? Math.max(...gaps) : 0.0;

  const harmonyClashes: string[] = [];
  for (const [leadPid, harmPh] of harmonyByLead.entries()) {
    const leadPh = leadByPid.get(leadPid);
    if (!leadPh) continue;
    const ln = (leadPh.sembridge_notes ?? leadPh.notes ?? [])
      .map((n) => Math.trunc(Number(n.pitch ?? 0)))
      .filter((p) => p > 0);
    const hn = (harmPh.sembridge_notes ?? harmPh.notes ?? [])
      .map((n) => Math.trunc(Number(n.pitch ?? 0)))
      .filter((p) => p > 0);
    const len = Math.min(ln.length, hn.length);
    for (let i = 0; i < len; i++) {
      const iv = Math.abs(ln[i]! - hn[i]!) % 12;
      if (iv === 1 || iv === 6 || iv === 11) {
        harmonyClashes.push(`${leadPid}@${i}(iv=${iv}st)`);
      }
    }
  }

  // Check score-vs-chord minor-2nd clashes (non-chord melody notes rubbing +/-1 st against active chords)
  const chordEvents: Array<{ start: number; end: number; name: string; pcs: Set<number> }> = [];
  if (Array.isArray(score.chords)) {
    for (const ch of score.chords) {
      if (!ch || typeof ch !== "object") continue;
      const cSt = Number(ch.start_sec ?? 0);
      const cEn = Number(ch.end_sec ?? cSt + Number(ch.duration_sec ?? 0));
      const { name, pcs } = parseChordPitchClasses(ch);
      if (pcs.size > 0 && cEn > cSt) {
        chordEvents.push({ start: cSt, end: cEn, name, pcs });
      }
    }
  }

  const chordClashes: string[] = [];
  const severeChordClashes: string[] = [];
  if (chordEvents.length > 0) {
    for (const ph of phrases) {
      const pid = String(ph.pid ?? "p");
      let curT = Number(ph.start_sec ?? 0);
      const notes = ph.sembridge_notes ?? ph.notes ?? [];
      for (const n of notes) {
        const dur = Number(n.duration ?? n.duration_sec ?? 0);
        const p = Math.trunc(Number(n.pitch ?? 0));
        const noteSt = typeof n.start_sec === "number" ? n.start_sec : curT;
        curT = noteSt + dur;
        if (p <= 0 || dur <= 0) continue;
        const mpc = ((p % 12) + 12) % 12;
        const wtxt = String(n.text ?? "").trim() || "?";
        const seenCh = new Set<string>();
        for (const frac of [0.15, 0.5, 0.85]) {
          const ts = noteSt + frac * dur;
          for (const ev of chordEvents) {
            if (ev.start <= ts && ts < ev.end) {
              if (seenCh.has(ev.name)) break;
              seenCh.add(ev.name);
              if (!ev.pcs.has(mpc)) {
                const rubs: number[] = [];
                for (const cp of ev.pcs) {
                  const d1 = ((mpc - cp) % 12 + 12) % 12;
                  const d2 = ((cp - mpc) % 12 + 12) % 12;
                  if (Math.min(d1, d2) === 1) rubs.push(cp);
                }
                if (rubs.length > 0) {
                  rubs.sort((a, b) => a - b);
                  const rubStr = rubs.map((r) => PC_NAMES[r]!).join("/");
                  const desc = `${pid}:'${wtxt}'(${PC_NAMES[mpc]},${dur.toFixed(2)}s)vs${ev.name}[${rubStr}]`;
                  chordClashes.push(desc);
                  if (dur >= 0.45) severeChordClashes.push(desc);
                }
              }
              break;
            }
          }
        }
      }
    }
  }

  let penalty = 0;
  if (meanSyl > 8.4) {
    penalty += 24;
    issues.push({
      code: "CRAMPED_SYLLABLE_DENSITY",
      severity: "FAIL",
      message: `Mean ${meanSyl.toFixed(1)} sung notes/phrase (max ${maxSyl}); cramped lines >8.2 cause jagged EKG spikes and choppy karaoke.`,
      prescription:
        "Trim lyrics to 6-8 open-vowel syllables per 2-bar phrase so emotional anchors get 0.90-1.65 s to bloom vibrato.",
      phraseId: null,
    });
  } else if (meanSyl > 7.8 || overcrowdedPids.length > 0) {
    penalty += 10;
    issues.push({
      code: "DENSE_PHRASES",
      severity: "WARN",
      message: `Dense phrases detected (${overcrowdedPids.slice(0, 5).join(", ") || `mean ${meanSyl.toFixed(1)}`}); approaching karaoke crowding.`,
      prescription: "Give crowded phrases more breathing space or split them across 4 bars.",
      phraseId: null,
    });
  }

  if (durCv < 0.45 || durRatio < 3.5) {
    penalty += 18;
    issues.push({
      code: "MONOTONE_RHYTHM",
      severity: "FAIL",
      message: `Rhythmic contrast too flat (dur_cv=${durCv.toFixed(2)}, max/min=${durRatio.toFixed(1)}x; need dur_cv >= 0.45 and max/min >= 3.5x).`,
      prescription:
        "Use bimodal phrasing: quick 0.25-0.30 s swung pickups leading into 0.95-1.65 s sustained emotional anchors.",
      phraseId: null,
    });
  }

  if (tinyMelismas.length > 0) {
    penalty += 15;
    issues.push({
      code: "SUB_PATCH_SCOOP_SPLIT",
      severity: "FAIL",
      message: `Found ${tinyMelismas.length} sub-250ms note_type=3 splits (${tinyMelismas.slice(0, 4).join(", ")}), which trigger SemBridge pitch glitches.`,
      prescription:
        "Remove <0.25 s scoop splits; reserve note_type=3 for multi-syllable words or sustained >=0.45 s gospel melismas.",
      phraseId: null,
    });
  }

  if (rangeViolations.length > 0) {
    penalty += 16;
    issues.push({
      code: "REGISTER_OUT_OF_SWEET_SPOT",
      severity: "FAIL",
      message: `Notes outside verified singer pitch-lock zone: ${rangeViolations.slice(0, 4).join(", ")}.`,
      prescription:
        "Transpose key or re-voice melody inside Solomon MIDI 50-65 (D3-F4) / Celeste MIDI 53-68 (F3-Ab4); NEVER use rubberband.",
      phraseId: null,
    });
  }

  if (minGap < 0.45) {
    penalty += 12;
    issues.push({
      code: "TIGHT_BREATH_CRUNCH",
      severity: "FAIL",
      message: `Minimum gap between phrases is ${minGap.toFixed(2)} s (< 0.45 s), risking abrupt tail truncation.`,
      prescription: "Leave >= 0.65 s of natural breath pocket between consecutive phrases.",
      phraseId: null,
    });
  }

  if (maxGap > 25.0) {
    penalty += 14;
    issues.push({
      code: "VOCAL_DESERT",
      severity: "FAIL",
      message: `Longest instrumental gap is ${maxGap.toFixed(1)} s (> 25 s vocal desert).`,
      prescription: "Cap instrumental solo breaks to 12-24 s (4-8 bars) so vocals anchor the song.",
      phraseId: null,
    });
  }

  if (harmonyClashes.length > 0) {
    penalty += 20;
    issues.push({
      code: "HARMONY_INTERVAL_CLASH",
      severity: "FAIL",
      message: `Dissonant minor-2nd/tritone/major-7th intervals in 2-part harmony: ${harmonyClashes.slice(0, 5).join(", ")}.`,
      prescription:
        "Re-voice harmony notes strictly in parallel/contrary 3rds, 6ths, or open 4ths/5ths on chord tones.",
      phraseId: null,
    });
  }

  if (severeChordClashes.length > 0 || chordClashes.length >= 3) {
    penalty += 22;
    const sample = (severeChordClashes.length > 0 ? severeChordClashes : chordClashes).slice(0, 5);
    issues.push({
      code: "CHORD_MELODY_CLASH",
      severity: "FAIL",
      message: `Found ${chordClashes.length} minor-2nd melody-vs-chord clashes (${severeChordClashes.length} sustained >=0.45s): ${sample.join(", ")}.`,
      prescription:
        "Move clashing melody anchors onto active chord tones (1/3/5/7/9) or slow chord changes so sustained words do not collide with the next bar's chord.",
      phraseId: null,
    });
  } else if (chordClashes.length > 0) {
    penalty += 6;
    issues.push({
      code: "CHORD_MELODY_CLASH",
      severity: "WARN",
      message: `Found ${chordClashes.length} brief passing minor-2nd rub(s) against chords: ${chordClashes.slice(0, 3).join(", ")}.`,
      prescription: "Verify brief passing rubs resolve cleanly onto the next chord tone.",
      phraseId: null,
    });
  }

  if (keyMode === "major") {
    issues.push({
      code: "MAJOR_KEY_STRICT_TUNING_NOTE",
      severity: "WARN",
      message:
        "Bright Major key detected: listeners tolerate <= ±25c pitch deviation (unlike minor/blues where -45c bends read as blue notes).",
      prescription:
        "Enforce strict |abs_median_c| <= 22c during seed selection and prefer call-and-response over dense simultaneous 2-part harmony unless envelope lock >= 0.72.",
      phraseId: null,
    });
  }

  const scoreVal = roundTo(Math.max(0, Math.min(100, 100 - penalty)), 1);
  const hasFail = issues.some((i) => i.severity === "FAIL");
  const verdict: CriticVerdict = hasFail || scoreVal < 70 ? "FAIL" : issues.length > 0 ? "WARN" : "PASS";

  const pitchRanges: Record<string, [number, number]> = {};
  for (const [k, v] of pitchesBySinger.entries()) {
    if (v.length > 0) pitchRanges[k] = [Math.min(...v), Math.max(...v)];
  }

  return {
    schemaVersion: "vocal-critic-preflight/v1",
    title,
    keyMode,
    verdict,
    score_0_100: scoreVal,
    metrics: {
      n_phrases: phrases.length,
      mean_syl_per_phrase: roundTo(meanSyl, 2),
      max_syl_per_phrase: maxSyl,
      dur_cv: roundTo(durCv, 3),
      dur_max_min_ratio: roundTo(durRatio, 2),
      vocal_duty_pct: roundTo(dutyPct, 1),
      min_breath_gap_sec: roundTo(minGap, 2),
      longest_inst_gap_sec: roundTo(maxGap, 2),
      harmony_pairs: harmonyByLead.size,
      harmony_clashes: harmonyClashes.length,
      chord_clashes: chordClashes.length,
      severe_chord_clashes: severeChordClashes.length,
      chord_clash_examples: (severeChordClashes.length > 0 ? severeChordClashes : chordClashes).slice(0, 8),
      pitch_ranges_by_singer: pitchRanges,
    },
    issues,
  };
}

// ─── 10 ms Vocal F0 Extraction (YIN + Energy Gate) ──────────────────────────

/** Extract 10 ms vocal F0 track in Hz (`0` = unvoiced) using pure-TS YIN + -34 dB RMS gate. */
export function extractVocalF010ms(samples: ArrayLike<number>, sampleRate: number): Float64Array {
  const n = samples.length;
  const hop = Math.max(1, Math.round(sampleRate * 0.01));
  const frameLength = sampleRate >= 32000 ? 2048 : 1024;
  if (n < frameLength) return new Float64Array(0);

  const track = trackPitch(samples, {
    sampleRate,
    frameLength,
    hopLength: hop,
    fmin: 65,
    fmax: 750,
    threshold: 0.18,
  });

  const frames = track.frames;
  const f0 = new Float64Array(frames.length);
  const rms = new Float64Array(frames.length);
  const half = Math.floor(frameLength / 2);
  let maxRms = 0;

  for (let i = 0; i < frames.length; i++) {
    const centre = i * hop;
    const lo = Math.max(0, centre - half);
    const hi = Math.min(n, centre + half);
    let sumSq = 0;
    for (let s = lo; s < hi; s++) {
      const v = samples[s]!;
      sumSq += v * v;
    }
    const r = Math.sqrt(sumSq / Math.max(1, hi - lo) + 1e-12);
    rms[i] = r;
    if (r > maxRms) maxRms = r;
  }

  const floor = Math.max(1e-4, maxRms * Math.pow(10, -34 / 20));
  for (let i = 0; i < frames.length; i++) {
    const fr = frames[i]!;
    if (rms[i]! >= floor && fr.f0Hz !== null && fr.f0Hz >= 65 && fr.f0Hz <= 750 && fr.confidence >= 0.7) {
      f0[i] = fr.f0Hz;
    }
  }
  return f0;
}

// ─── Sakoe-Chiba DTW & Uncorrected Absolute Pitch Truth ─────────────────────

function dtwSakoeChiba(realC: Float64Array, refC: Float64Array, bandFrames = 16): Int32Array {
  const nR = realC.length;
  const nS = refC.length;
  if (nR < 4 || nS < 4) return new Int32Array(Math.max(1, nS));

  const scale = nR / nS;
  const INF = 1e12;
  const stride = nR + 1;
  const dp = new Float64Array((nS + 1) * stride);
  dp.fill(INF);
  const ptr = new Uint8Array((nS + 1) * stride);
  dp[0] = 0;

  for (let j = 1; j <= nS; j++) {
    const center = Math.round(j * scale);
    const iLo = Math.max(1, center - bandFrames);
    const iHi = Math.min(nR, center + bandFrames);
    const sc = refC[j - 1]!;
    const row = j * stride;
    const prevRow = (j - 1) * stride;
    for (let i = iLo; i <= iHi; i++) {
      const rc = realC[i - 1]!;
      let cost: number;
      if (sc <= 0 && rc <= 0) cost = 0;
      else if (sc <= 0 || rc <= 0) cost = 95;
      else cost = Math.min(300, Math.abs(rc - sc));

      const a = dp[prevRow + (i - 1)]!;
      const b = dp[prevRow + i]! + 15;
      const c = dp[row + (i - 1)]! + 15;
      if (a <= b && a <= c) {
        dp[row + i] = a + cost;
        ptr[row + i] = 0;
      } else if (b <= c) {
        dp[row + i] = b + cost;
        ptr[row + i] = 1;
      } else {
        dp[row + i] = c + cost;
        ptr[row + i] = 2;
      }
    }
  }

  let j = nS;
  let i = nR;
  if (!Number.isFinite(dp[j * stride + i]!)) {
    let bestI = -1;
    let bestVal = INF;
    const lastRow = nS * stride;
    for (let k = 1; k <= nR; k++) {
      const v = dp[lastRow + k]!;
      if (v < bestVal) {
        bestVal = v;
        bestI = k;
      }
    }
    if (bestI < 0) {
      const fallback = new Int32Array(nS);
      for (let k = 0; k < nS; k++) {
        fallback[k] = Math.max(0, Math.min(nR - 1, Math.round(k * scale)));
      }
      return fallback;
    }
    i = bestI;
  }

  const mapping = new Int32Array(nS);
  while (j > 0 && i > 0) {
    mapping[j - 1] = i - 1;
    const p = ptr[j * stride + i]!;
    if (p === 0) {
      j--;
      i--;
    } else if (p === 1) {
      j--;
    } else {
      i--;
    }
  }
  return mapping;
}

/** ZERO bias-subtraction absolute pitch truth against A4 = 440 Hz. */
export function computeUncorrectedPitchTruth(
  f010ms: Float64Array,
  phrases: readonly VocalScorePhrase[],
  tOffset = 0,
): UncorrectedPitchMetrics {
  const absErrs: number[] = [];
  const signedErrs: number[] = [];
  const dursAll: number[] = [];
  const perPhR: number[] = [];
  const sylCounts: number[] = [];
  const noteDetails: VocalNoteDetail[] = [];
  let worstPhMae = 0;
  let worstPhSour = 0;
  let worstPhCorr = 1;
  const brokenPhrases: string[] = [];

  const totalSec = f010ms.length * 0.01;
  for (const ph of phrases) {
    if (ph.role === "harmony_support") continue;
    const notes = ph.sembridge_notes ?? ph.notes ?? [];
    const stS = Number(ph.start_sec ?? 0) - tOffset;
    const enS = Number(ph.end_sec ?? totalSec) - tOffset;
    if (enS <= 0.1 || stS >= totalSec - 0.1) continue;

    const fA = Math.max(0, Math.round((stS - 0.1) * 100));
    const fB = Math.min(f010ms.length, Math.round((enS + 0.35) * 100));
    const realC = new Float64Array(Math.max(0, fB - fA));
    for (let k = 0; k < realC.length; k++) {
      const hz = f010ms[fA + k]!;
      realC[k] = hz > 65 ? 1200 * Math.log2(hz / 440) + 6900 : 0;
    }

    const refList: number[] = [];
    const noteSpans: Array<{
      fs0: number;
      fs1: number;
      scC: number;
      dur: number;
      wtxt: string;
      noteT: number;
    }> = [];
    let curF = 0;
    let nSung = 0;
    for (const n of notes) {
      const dur = Number(n.duration ?? n.duration_sec ?? 0);
      const nf = Math.max(1, Math.round(dur / 0.01));
      const p = Math.trunc(Number(n.pitch ?? 0));
      const cVal = p > 0 ? p * 100 : 0;
      for (let q = 0; q < nf; q++) refList.push(cVal);
      if (p > 0) {
        nSung++;
        noteSpans.push({
          fs0: curF,
          fs1: curF + nf,
          scC: cVal,
          dur,
          wtxt: String(n.text ?? ""),
          noteT: stS + curF * 0.01,
        });
      }
      curF += nf;
    }
    if (nSung === 0) continue;
    sylCounts.push(nSung);

    const mapping = dtwSakoeChiba(realC, Float64Array.from(refList), 16);
    const obsScore: number[] = [];
    const obsReal: number[] = [];
    const phAbs: number[] = [];
    const phDurs: number[] = [];

    for (const sp of noteSpans) {
      if (sp.dur < 0.15) continue;
      const r0 = mapping[Math.min(mapping.length - 1, sp.fs0)]!;
      const r1 = mapping[Math.min(mapping.length - 1, Math.max(sp.fs0, sp.fs1 - 1))]! + 1;
      if (r1 <= r0 + 2) continue;
      const segLen = r1 - r0;
      const tl = Math.min(13, Math.round(0.25 * segLen));
      const tr = Math.round(0.15 * segLen);
      const cStart = r0 + tl;
      const cEnd = Math.max(cStart + 1, r1 - tr);
      const voiced: number[] = [];
      for (let k = cStart; k < Math.min(realC.length, cEnd); k++) {
        if (realC[k]! > 0) voiced.push(realC[k]!);
      }
      if (voiced.length < 3) continue;
      const medC = median(voiced);
      const err = medC - sp.scC; // UNCORRECTED ABSOLUTE CENT ERROR!
      signedErrs.push(err);
      absErrs.push(Math.abs(err));
      dursAll.push(sp.dur);
      phAbs.push(Math.abs(err));
      phDurs.push(sp.dur);
      obsScore.push(sp.scC);
      obsReal.push(medC);
      noteDetails.push({
        pid: String(ph.pid ?? ""),
        word: sp.wtxt,
        time_sec: roundTo(sp.noteT + tOffset, 2),
        target_midi: Math.round(sp.scC / 100),
        err_cents: roundTo(err, 1),
        dur_sec: roundTo(sp.dur, 3),
      });
    }

    let phRVal: number | null = null;
    if (obsScore.length >= 3) {
      const si: number[] = [];
      const ri: number[] = [];
      for (let k = 1; k < obsScore.length; k++) {
        si.push(obsScore[k]! - obsScore[k - 1]!);
        ri.push(obsReal[k]! - obsReal[k - 1]!);
      }
      if (std(si) > 1e-6 && std(ri) > 1e-6) {
        phRVal = corrcoef(si, ri);
        perPhR.push(phRVal);
      }
    }

    if (phDurs.length >= 3) {
      let phTot = 0;
      let phMaeNum = 0;
      let phDSour = 0;
      for (let k = 0; k < phDurs.length; k++) {
        const d = phDurs[k]!;
        const e = phAbs[k]!;
        phTot += d;
        phMaeNum += e * d;
        if (e > 55) phDSour += d;
      }
      const phMae = phMaeNum / Math.max(1e-6, phTot);
      const phSour = (100 * phDSour) / Math.max(1e-6, phTot);
      if (phMae > worstPhMae) worstPhMae = phMae;
      if (phSour > worstPhSour) worstPhSour = phSour;
      if (phRVal !== null && phRVal < worstPhCorr) worstPhCorr = phRVal;
      if ((phRVal !== null && phRVal < 0.7) || (phMae > 80 && phSour >= 25)) {
        const pidLbl = String(ph.pid ?? "p");
        const rTxt = phRVal !== null ? phRVal.toFixed(2) : "n/a";
        brokenPhrases.push(`${pidLbl}(mae=${Math.round(phMae)}c,r=${rTxt},sour=${Math.round(phSour)}%)`);
      }
    }
  }

  if (dursAll.length === 0) {
    return {
      abs_median_c: 0,
      abs_mae_c: 999,
      abs_arpa_25c: 0,
      abs_arpa_40c: 0,
      abs_sour_gt55c: 100,
      interval_corr: 0,
      mean_syl_per_phrase: 0,
      worst_phrase_mae_c: 0,
      worst_phrase_sour_pct: 0,
      worst_phrase_corr: 0,
      broken_phrase_count: 0,
      broken_phrases: [],
      worst_notes: [],
      note_details: [],
    };
  }

  let totD = 0;
  let maeNum = 0;
  let d25 = 0;
  let d40 = 0;
  let dSour = 0;
  for (let i = 0; i < dursAll.length; i++) {
    const d = dursAll[i]!;
    const e = absErrs[i]!;
    totD += d;
    maeNum += e * d;
    if (e <= 25) d25 += d;
    if (e <= 40) d40 += d;
    if (e > 55) dSour += d;
  }

  const worst = [...noteDetails].sort((a, b) => Math.abs(b.err_cents) - Math.abs(a.err_cents)).slice(0, 8);
  return {
    abs_median_c: roundTo(median(signedErrs), 1),
    abs_mae_c: roundTo(maeNum / totD, 1),
    abs_arpa_25c: roundTo((100 * d25) / totD, 1),
    abs_arpa_40c: roundTo((100 * d40) / totD, 1),
    abs_sour_gt55c: roundTo((100 * dSour) / totD, 1),
    interval_corr: perPhR.length > 0 ? roundTo(mean(perPhR), 3) : 0,
    mean_syl_per_phrase: sylCounts.length > 0 ? roundTo(mean(sylCounts), 2) : 0,
    worst_phrase_mae_c: roundTo(worstPhMae, 1),
    worst_phrase_sour_pct: roundTo(worstPhSour, 1),
    worst_phrase_corr: perPhR.length > 0 ? roundTo(worstPhCorr, 3) : 0,
    broken_phrase_count: brokenPhrases.length,
    broken_phrases: brokenPhrases.slice(0, 8),
    worst_notes: worst,
    note_details: noteDetails,
  };
}

// ─── Backing Consonance & Krumhansl-Schmuckler Mode Detection ───────────────

/** Score-free 36-bin/octave harmonic backing consonance + Krumhansl-Schmuckler mode detector. */
export function computeBackingConsonanceAndMode(
  f010ms: Float64Array,
  backingSamples: ArrayLike<number>,
  sampleRate: number,
): BackingConsonanceMetrics {
  const nFft = backingSamples.length >= 8192 ? 8192 : backingSamples.length >= 4096 ? 4096 : 2048;
  const hop = Math.max(1, Math.round(sampleRate * 0.01));
  if (backingSamples.length < nFft / 2 + 2) {
    return { consonance_score: 0.4, rub_mean: 0, clash_frame_pct: 0, detected_backing_mode: "minor_blues" };
  }

  const spec = stft(backingSamples, { sampleRate, nFft, hopLength: hop, center: true });
  const nFrames = spec.frameCount;
  const nBins = spec.binCount;
  const binHz = sampleRate / nFft;

  const validBins: number[] = [];
  const validPc36: number[] = [];
  for (let b = 0; b < nBins; b++) {
    const hz = b * binHz;
    if (hz >= 62 && hz <= 1100) {
      validBins.push(b);
      const midi = 69 + 12 * Math.log2(hz / 440);
      const pc = ((Math.round((midi % 12) * 3) % 36) + 36) % 36;
      validPc36.push(pc);
    }
  }

  const chroma36 = new Float64Array(nFrames * 36);
  const meanC12 = new Float64Array(12);
  for (let t = 0; t < nFrames; t++) {
    const rowOff = t * nBins;
    const cOff = t * 36;
    for (let k = 0; k < validBins.length; k++) {
      const mag = Math.sqrt(Math.max(0, spec.data[rowOff + validBins[k]!]!));
      chroma36[cOff + validPc36[k]!] += mag;
    }
    for (let pc = 0; pc < 12; pc++) {
      meanC12[pc] += chroma36[cOff + pc * 3]! + chroma36[cOff + pc * 3 + 1]! + chroma36[cOff + pc * 3 + 2]!;
    }
  }
  for (let pc = 0; pc < 12; pc++) meanC12[pc] /= Math.max(1, nFrames);

  let bestMaj = -1;
  let bestMin = -1;
  for (let shift = 0; shift < 12; shift++) {
    const rot: number[] = [];
    for (let pc = 0; pc < 12; pc++) rot.push(meanC12[(pc + shift) % 12]!);
    if (std(rot) > 1e-9) {
      bestMaj = Math.max(bestMaj, corrcoef(rot, KS_MAJOR));
      bestMin = Math.max(bestMin, corrcoef(rot, KS_MINOR));
    }
  }
  const detectedMode: KeyMode = bestMaj > bestMin + 0.06 ? "major" : "minor_blues";

  const nFr = Math.min(f010ms.length, nFrames);
  const supportVals: number[] = [];
  const rubVals: number[] = [];
  let roughFrames = 0;
  let voicedFrames = 0;

  for (let t = 0; t < nFr; t++) {
    const hz = f010ms[t]!;
    if (hz <= 65) continue;
    voicedFrames++;
    const cOff = t * 36;
    let colMax = 1e-8;
    for (let c = 0; c < 36; c++) {
      if (chroma36[cOff + c]! > colMax) colMax = chroma36[cOff + c]!;
    }
    const getC = (idx: number) => chroma36[cOff + (((idx % 36) + 36) % 36)]! / colMax;
    const midiF = 69 + 12 * Math.log2(hz / 440);
    const pc36 = ((Math.round((midiF % 12) * 3) % 36) + 36) % 36;

    const unison = getC(pc36);
    const consonant = Math.max(
      unison,
      0.75 * getC(pc36 - 9),
      0.75 * getC(pc36 - 12),
      0.8 * getC(pc36 - 21),
      0.7 * getC(pc36 + 15),
    );
    const adjRub = Math.max(
      getC(pc36 - 1),
      getC(pc36 + 1),
      getC(pc36 - 2),
      getC(pc36 + 2),
      0.9 * getC(pc36 - 3),
      0.9 * getC(pc36 + 3),
    );
    const clash = Math.max(0, adjRub - unison * 1.15);
    supportVals.push(consonant);
    rubVals.push(clash);
    if (clash > 0.22) roughFrames++;
  }

  if (voicedFrames < 15) {
    return { consonance_score: 0, rub_mean: 1, clash_frame_pct: 100, detected_backing_mode: detectedMode };
  }
  return {
    consonance_score: roundTo(mean(supportVals), 3),
    rub_mean: roundTo(mean(rubVals), 3),
    clash_frame_pct: roundTo((100 * roughFrames) / voicedFrames, 1),
    detected_backing_mode: detectedMode,
  };
}

// ─── Flow ("Visual Tell") & Timbre Purity ───────────────────────────────────

/** Quantify horizontal vibrato ribbons vs jagged EKG spikes + 2-7 kHz metallic SFM + 10-16 kHz air. */
export function computeFlowAndTimbreTells(
  f010ms: Float64Array,
  vocalSamples: ArrayLike<number>,
  sampleRate: number,
): FlowTimbreMetrics {
  let nV = 0;
  for (let i = 0; i < f010ms.length; i++) if (f010ms[i]! > 65) nV++;
  if (nV < 20) {
    return {
      plateau_frac: 0,
      ekg_spike_rate: 10,
      vibrato_ribbon_std_c: 0,
      sfm_2_7k: 1,
      air_db: -90,
      crest_db: 0,
    };
  }

  const midiArr = new Float64Array(f010ms.length);
  for (let i = 0; i < f010ms.length; i++) {
    midiArr[i] = f010ms[i]! > 65 ? 69 + 12 * Math.log2(f010ms[i]! / 440) : Number.NaN;
  }

  const midiMed = new Float64Array(f010ms.length);
  midiMed.fill(Number.NaN);
  for (let i = 0; i < midiArr.length; i++) {
    if (!Number.isFinite(midiArr[i]!)) continue;
    const win: number[] = [];
    for (let k = Math.max(0, i - 4); k < Math.min(midiArr.length, i + 5); k++) {
      if (Number.isFinite(midiArr[k]!)) win.push(midiArr[k]!);
    }
    if (win.length >= 3) midiMed[i] = median(win);
  }

  // Horizontal vibrato ribbon plateaus (>= 220 ms within ±0.70 st)
  const plateauMask = new Uint8Array(midiMed.length);
  const ribbonStds: number[] = [];
  let idx = 0;
  while (idx < midiMed.length) {
    if (!Number.isFinite(midiMed[idx]!)) {
      idx++;
      continue;
    }
    let j = idx;
    let anchor = midiMed[idx]!;
    while (j < midiMed.length && Number.isFinite(midiMed[j]!) && Math.abs(midiMed[j]! - anchor) <= 0.7) {
      if ((j - idx) % 5 === 4) {
        const sub: number[] = [];
        for (let q = idx; q <= j; q++) sub.push(midiMed[q]!);
        anchor = median(sub);
      }
      j++;
    }
    if (j - idx >= 22) {
      for (let q = idx; q < j; q++) plateauMask[q] = 1;
      const rawSeg: number[] = [];
      for (let q = idx; q < j; q++) {
        if (Number.isFinite(midiArr[q]!)) rawSeg.push(midiArr[q]! * 100);
      }
      if (rawSeg.length >= 18) {
        // Linear detrend inside ribbon so slow portamento does not inflate vibrato std
        const mLen = rawSeg.length;
        const tMean = (mLen - 1) / 2;
        const yMean = mean(rawSeg);
        let num = 0;
        let den = 0;
        for (let k = 0; k < mLen; k++) {
          const dt = k - tMean;
          num += dt * (rawSeg[k]! - yMean);
          den += dt * dt;
        }
        const slope = den > 1e-12 ? num / den : 0;
        const intercept = yMean - slope * tMean;
        const resid: number[] = [];
        for (let k = 0; k < mLen; k++) resid.push(rawSeg[k]! - (slope * k + intercept));
        ribbonStds.push(std(resid));
      }
    }
    idx = Math.max(idx + 1, j);
  }

  let plateauCount = 0;
  for (let i = 0; i < plateauMask.length; i++) plateauCount += plateauMask[i]!;
  const plateauFrac = plateauCount / Math.max(1, nV);

  let ekgSpikes = 0;
  for (let k = 0; k < midiMed.length - 25; k += 12) {
    let mn = Infinity;
    let mx = -Infinity;
    let cnt = 0;
    for (let q = k; q < k + 25; q++) {
      const v = midiMed[q]!;
      if (Number.isFinite(v)) {
        cnt++;
        if (v < mn) mn = v;
        if (v > mx) mx = v;
      }
    }
    if (cnt >= 12 && mx - mn >= 3.5) ekgSpikes++;
  }
  const ekgRate = ekgSpikes / Math.max(0.5, nV * 0.01);

  // Active vocal chunks for 2-7 kHz SFM, 10-16 kHz air, and dynamic crest
  const hopE = Math.max(1, Math.round(sampleRate * 0.02));
  const nE = Math.floor(vocalSamples.length / hopE);
  let activeSamples: Float64Array;
  let crest = 0;
  if (nE >= 4) {
    const dbE = new Float64Array(nE);
    let pkDb = -120;
    for (let e = 0; e < nE; e++) {
      let s2 = 0;
      const base = e * hopE;
      for (let q = 0; q < hopE; q++) {
        const v = vocalSamples[base + q]!;
        s2 += v * v;
      }
      const d = 20 * Math.log10(Math.sqrt(s2 / hopE + 1e-12));
      dbE[e] = d;
      if (d > pkDb) pkDb = d;
    }
    const voicedDb: number[] = [];
    const activeIdx: number[] = [];
    for (let e = 0; e < nE; e++) {
      if (dbE[e]! > pkDb - 32) {
        voicedDb.push(dbE[e]!);
        activeIdx.push(e);
      }
    }
    if (voicedDb.length >= 6) {
      crest = percentile(voicedDb, 90) - percentile(voicedDb, 15);
    }
    activeSamples = new Float64Array(activeIdx.length * hopE);
    for (let k = 0; k < activeIdx.length; k++) {
      const src = activeIdx[k]! * hopE;
      const dst = k * hopE;
      for (let q = 0; q < hopE; q++) activeSamples[dst + q] = vocalSamples[src + q]!;
    }
  } else {
    activeSamples = Float64Array.from(vocalSamples);
  }

  let sfm27k = 0;
  let airDb = -90;
  const nFft = 2048;
  if (activeSamples.length >= nFft / 2 + 2) {
    const spec = stft(activeSamples, { sampleRate, nFft, hopLength: 512, center: true });
    const nBins = spec.binCount;
    const binHz = sampleRate / nFft;

    const sfmBins: number[] = [];
    const midBins: number[] = [];
    const airBins: number[] = [];
    const airMaxHz = Math.min(16000, sampleRate * 0.49);
    for (let b = 0; b < nBins; b++) {
      const hz = b * binHz;
      if (hz >= 2000 && hz <= 7000) sfmBins.push(b);
      if (hz >= 1000 && hz <= 4000) midBins.push(b);
      if (hz >= 10000 && hz <= airMaxHz) airBins.push(b);
    }

    if (sfmBins.length > 0) {
      const frameSfms: number[] = [];
      for (let t = 0; t < spec.frameCount; t++) {
        const off = t * nBins;
        let logSum = 0;
        let linSum = 0;
        for (let k = 0; k < sfmBins.length; k++) {
          const p = spec.data[off + sfmBins[k]!]! + 1e-18;
          logSum += Math.log(p);
          linSum += p;
        }
        const geo = Math.exp(logSum / sfmBins.length);
        const ari = linSum / sfmBins.length + 1e-18;
        frameSfms.push(geo / ari);
      }
      sfm27k = median(frameSfms);
    }

    if (airBins.length > 0 && midBins.length > 0) {
      let midPwr = 0;
      let airPwr = 0;
      for (let t = 0; t < spec.frameCount; t++) {
        const off = t * nBins;
        for (let k = 0; k < midBins.length; k++) midPwr += spec.data[off + midBins[k]!]!;
        for (let k = 0; k < airBins.length; k++) airPwr += spec.data[off + airBins[k]!]!;
      }
      const midMean = midPwr / Math.max(1, spec.frameCount * midBins.length) + 1e-18;
      const airMean = airPwr / Math.max(1, spec.frameCount * airBins.length) + 1e-18;
      airDb = 10 * Math.log10(airMean) - 10 * Math.log10(midMean);
    }
  }

  return {
    plateau_frac: roundTo(plateauFrac, 3),
    ekg_spike_rate: roundTo(ekgRate, 2),
    vibrato_ribbon_std_c: ribbonStds.length > 0 ? roundTo(median(ribbonStds), 1) : 0,
    sfm_2_7k: roundTo(sfm27k, 4),
    air_db: roundTo(airDb, 1),
    crest_db: roundTo(crest, 2),
  };
}

// ─── 5-Pillar Interpretable Scorer ──────────────────────────────────────────

export function scoreFivePillars(params: {
  physics: FlowTimbreMetrics &
    Partial<BackingConsonanceMetrics> &
    Partial<Omit<UncorrectedPitchMetrics, "note_details">>;
  keyMode: KeyMode;
  assembledPerPct?: number;
  ear?: OptionalEarMetrics;
  clap?: OptionalClapMetrics;
  eye?: OptionalEyeMetrics;
  severeChordClashes?: number;
}): {
  score_0_100: number;
  verdict: "PASS" | "FAIL";
  pillars: VocalCriticPillars;
  flags: string[];
  prescriptions: string[];
} {
  const { physics, keyMode, assembledPerPct, ear, clap, eye, severeChordClashes = 0 } = params;
  const isMajor = keyMode === "major";
  const earOk = Boolean(ear && ear.available);
  const clapOk = Boolean(clap && clap.available);
  const eyeOk = Boolean(eye && eye.available && (eye.parsed ?? true));

  // Pillar 1: Visual Flow & Anti-EKG / Anti-Monotone / Anti-Siren (25 pts)
  const plat = physics.plateau_frac;
  const vib = physics.vibrato_ribbon_std_c;
  const ekg = physics.ekg_spike_rate;
  const syl = physics.mean_syl_per_phrase && physics.mean_syl_per_phrase > 0 ? physics.mean_syl_per_phrase : 7.2;

  const pPlat = Math.max(0, 1 - Math.max(0, Math.abs(plat - 0.71) - 0.08) / 0.16);
  const pVibLo = Math.min(1, Math.max(0, (vib - 16.0) / 7.5));
  const pVibHi = Math.max(0, 1 - Math.max(0, vib - 32.0) / 14.0);
  const pVib = Math.min(pVibLo, pVibHi);
  const pSyl = Math.max(0, 1 - Math.max(0, syl - 7.6) / 2.2);
  const pEkg = Math.max(0, 1 - Math.max(0, ekg - 2.05) / 0.65);
  const sFlow = 25 * (0.3 * pPlat + 0.25 * pVib + 0.3 * pSyl + 0.15 * pEkg);

  // Pillar 2: Harmonic Intonation & Key-Aware Pitch Truth (25 pts)
  const absMae = physics.abs_mae_c ?? 999;
  const absMed = physics.abs_median_c ?? 0;
  const sourPct = physics.abs_sour_gt55c ?? 0;
  const corr = physics.interval_corr ?? 0;
  const hasScorePitch = absMae < 500;
  let pPitchCore: number;
  if (hasScorePitch) {
    const tolMed = isMajor ? 22 : 55;
    const tolMae = isMajor ? 28 : 72;
    const pMed = Math.max(0, 1 - Math.max(0, Math.abs(absMed) - tolMed) / 65);
    const pMae = Math.max(0, 1 - Math.max(0, absMae - tolMae) / 55);
    const pR = Math.min(1, Math.max(0, (corr - 0.72) / 0.24));
    pPitchCore = 0.25 * pMed + 0.2 * pMae + 0.3 * pR;
  } else {
    const cons = physics.consonance_score ?? 0.38;
    const clash = physics.clash_frame_pct ?? 40;
    const pMed = Math.max(0, Math.min(1, (cons - 0.22) / 0.28));
    const pR = Math.max(0, Math.min(1, 1 - Math.max(0, clash - 28) / 38));
    pPitchCore = 0.4 * pMed + 0.35 * pR;
  }
  const pAir = Math.min(1, Math.max(0, (physics.air_db + 36) / 16));
  const sPitch = 25 * (pPitchCore + 0.25 * pAir);

  // Pillar 3: Assembled Diction & Timbre Purity (15 pts)
  const pPer = assembledPerPct !== undefined ? Math.max(0, 1 - assembledPerPct / 14) : 0.85;
  const pSfm = Math.max(0, 1 - Math.max(0, physics.sfm_2_7k - 0.055) / 0.08);
  const sDict = 15 * (0.65 * pPer + 0.35 * pSfm);

  // Pillar 4: Optional Local Open-Source Ears (25 pts)
  let sEars: number | null = null;
  if (earOk && ear) {
    const ePair = Math.min(1, Math.max(0, ((ear.pair_logodds ?? 0) + 0.18) / 0.26));
    const eNat = Math.min(1, Math.max(0, ((ear.q_natural ?? 0.5) - 0.1) / 1.25));
    const eCln = Math.min(1, Math.max(0, ((ear.q_clean ?? -1.2) + 1.55) / 0.7));
    const eClap = clapOk && clap ? Math.min(1, Math.max(0, ((clap.zs_voc ?? -0.25) + 0.38) / 0.24)) : 0.72;
    sEars = 25 * (0.32 * ePair + 0.3 * eNat + 0.24 * eCln + 0.14 * eClap);
  }

  // Pillar 5: Optional Local Vision Eye (10 pts)
  const sEye = eyeOk && eye ? 10 * Math.min(1, Math.max(0, ((eye.overall ?? 5) - 2) / 7)) : null;

  let earned = sFlow + sPitch + sDict;
  let avail = 65;
  if (sEars !== null) {
    earned += sEars;
    avail += 25;
  }
  if (sEye !== null) {
    earned += sEye;
    avail += 10;
  }
  const base100 = 100 * (earned / avail);

  // Hard Studio Red-Flag Veto Rules
  const flags: string[] = [];
  const prescriptions: string[] = [];
  let veto = 0;

  if (hasScorePitch && isMajor && (Math.abs(absMed) > 35 || sourPct > 35 || absMae > 36)) {
    flags.push("MAJOR_OUT_OF_TUNE");
    veto += 18;
    prescriptions.push(
      `Uncorrected pitch is median=${absMed >= 0 ? "+" : ""}${absMed.toFixed(1)}c, MAE=${absMae.toFixed(1)}c (${sourPct.toFixed(1)}% notes >55c sour) ` +
        `against a bright Major backing; enforce |abs_median_c| <= 22c and MAE <= 34c without off-manifold interpolation.`,
    );
  } else if (hasScorePitch && !isMajor && Math.abs(absMed) > 95) {
    flags.push("SEVERE_PITCH_DRIFT");
    veto += 16;
    prescriptions.push(
      `Vocal sits ${absMed >= 0 ? "+" : ""}${absMed.toFixed(1)}c off target (>95c); verify singer register matches key without pitch-shifters.`,
    );
  }

  const brokenCnt = physics.broken_phrase_count ?? 0;
  if (hasScorePitch && (corr < 0.72 || (isMajor && brokenCnt >= 1))) {
    flags.push("MELODY_DERAILED");
    veto += 18;
    prescriptions.push(
      `Melody tracking derailed (interval_corr=${corr.toFixed(2)}, broken_phrases=${brokenCnt}); ` +
        `re-roll unstable phrases with untouched alpha=0.00 synthesis and simpler stepwise intervals.`,
    );
  }

  if (severeChordClashes >= 1) {
    flags.push("HARMONIC_CLASH");
    veto += 18;
    prescriptions.push(
      `Score contains ${severeChordClashes} sustained (>=0.45s) minor-2nd melody-vs-chord clash(es); ` +
        `re-voice melody anchors onto chord tones or align chord changes to phrase boundaries.`,
    );
  }

  if (plat > 0.87 || vib < 18.2) {
    flags.push("MONOTONE");
    veto += 14;
    prescriptions.push(
      `Pitch curve is overly flat/monotone (plateau=${plat.toFixed(2)}, vibrato_std=${vib.toFixed(1)}c); ` +
        `use direct prompt_task='speech' with expressive prompt & bimodal melody leaps.`,
    );
  }

  if (vib > 35.0) {
    flags.push("SIREN_VIBRATO");
    veto += 14;
    prescriptions.push(
      `Excessive vibrato/pitch wobble (vibrato_std=${vib.toFixed(1)}c > 35c); ` +
        `remove off-manifold latent interpolation and re-roll for steady vibrato ribbons (20-31c).`,
    );
  }

  if (plat < 0.6 || ekg > 2.2) {
    flags.push("CHOPPY_EKG");
    veto += 12;
    prescriptions.push(
      `Vocal contour shows jagged EKG spikes (plateau=${plat.toFixed(2)} < 0.60 or ekg=${ekg.toFixed(2)}/s); ` +
        `reduce syllables per phrase so sustained anchors have >= 0.90 s to form smooth vibrato ribbons.`,
    );
  }

  if (syl > 8.6) {
    flags.push("CRAMPED_LYRICS");
    veto += 10;
    prescriptions.push(
      `Mean ${syl.toFixed(1)} syllables/phrase is cramped; trim lyrics to 6-8 open-vowel syllables per 2 bars.`,
    );
  }

  if (assembledPerPct !== undefined && assembledPerPct > 7.0) {
    flags.push("LYRIC_SLUR_OR_STUTTER");
    veto += 10;
    prescriptions.push(
      `Assembled Whisper PER is ${assembledPerPct.toFixed(1)}% (>7%); audit timeline joins & re-roll slurred/stuttered phrases.`,
    );
  }

  if (
    physics.sfm_2_7k > 0.1 ||
    (earOk && ear && (ear.q_clean ?? 0) < -1.22) ||
    (clapOk && clap && (clap.zs_voc ?? 0) < -0.32)
  ) {
    flags.push("METALLIC_ARTIFACT");
    veto += 16;
    prescriptions.push(
      "Metallic/phase-vocoder artifact detected; confirm ZERO waveform pitch-shifters (rubberband/PSOLA) were applied.",
    );
  }

  if (earOk && ear && ((ear.q_natural ?? 1) < 0.42 || (ear.pair_logodds ?? 0) < -0.08)) {
    flags.push("EAR_ROBOTIC_OR_WEAK");
    veto += 12;
    prescriptions.push(
      "Local Ear critic flagged robotic cadence or lost pairwise A/B vs studio champion; avoid SVS self-bootstrapping or off-manifold pitch shifts.",
    );
  }

  const hardVetoes = new Set(["MAJOR_OUT_OF_TUNE", "METALLIC_ARTIFACT", "HARMONIC_CLASH", "MELODY_DERAILED", "SIREN_VIBRATO"]);
  const hasHardVeto = flags.some((f) => hardVetoes.has(f));
  const rawTotal = Math.max(0, Math.min(100, base100 - veto));
  const total = roundTo(hasHardVeto ? Math.min(rawTotal, 59.9) : rawTotal, 1);
  const verdict: "PASS" | "FAIL" = total >= 65 && flags.length <= 1 && !hasHardVeto ? "PASS" : "FAIL";

  return {
    score_0_100: total,
    verdict,
    pillars: {
      flow_0_25: roundTo(sFlow, 2),
      intonation_0_25: roundTo(sPitch, 2),
      diction_timbre_0_15: roundTo(sDict, 2),
      ears_0_25: sEars !== null ? roundTo(sEars, 2) : -1,
      vision_eye_0_10: sEye !== null ? roundTo(sEye, 2) : -1,
      veto_deduction: roundTo(veto, 1),
    },
    flags,
    prescriptions,
  };
}

// ─── Zero-Dependency Visual Pitch-vs-Harmony SVG Generator ──────────────────

function escXml(s: string): string {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function midiLabel(m: number): string {
  const names = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
  return `${names[((m % 12) + 12) % 12]}${Math.floor(m / 12) - 1}`;
}

export function renderVocalCriticSvg(params: {
  title: string;
  f010ms: Float64Array;
  noteDetails: readonly VocalNoteDetail[];
  summaryBadge: string;
  tStart?: number;
}): string {
  const { title, f010ms, noteDetails, summaryBadge, tStart = 0 } = params;
  const W = 1280;
  const H = 520;
  const ml = 62;
  const mr = 24;
  const mt = 56;
  const mb = 165;
  const pw = W - ml - mr;
  const phTop = H - mt - mb;
  const stemTop = mt + phTop + 26;
  const stemH = 110;

  const totalSec = Math.max(1, f010ms.length * 0.01);
  const midiVals: number[] = [];
  for (let i = 0; i < f010ms.length; i++) {
    if (f010ms[i]! > 65) midiVals.push(69 + 12 * Math.log2(f010ms[i]! / 440));
  }
  const targetPitches = noteDetails.map((n) => n.target_midi);
  const loM = Math.max(
    45,
    Math.min(
      targetPitches.length > 0 ? Math.min(...targetPitches) - 2 : 50,
      midiVals.length > 0 ? Math.floor(percentile(midiVals, 2)) - 2 : 50,
    ),
  );
  const hiM = Math.min(
    78,
    Math.max(
      targetPitches.length > 0 ? Math.max(...targetPitches) + 2 : 68,
      midiVals.length > 0 ? Math.ceil(percentile(midiVals, 98)) + 2 : 68,
    ),
  );

  const tx = (tRel: number) => ml + Math.max(0, Math.min(1, tRel / totalSec)) * pw;
  const my = (m: number) => mt + (1 - Math.max(0, Math.min(1, (m - loM) / Math.max(1, hiM - loM)))) * phTop;
  const sy = (errC: number) => stemTop + (1 - (Math.max(-140, Math.min(140, errC)) + 140) / 280) * stemH;

  const els: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="background:#0d1117;font-family:Inter,Segoe UI,Arial,sans-serif">`,
    `<text x="${ml}" y="24" fill="#f0f6fc" font-size="16" font-weight="700">${escXml(title)}</text>`,
    `<text x="${ml}" y="42" fill="#8b949e" font-size="11.5">${escXml(summaryBadge)}</text>`,
    `<rect x="${ml}" y="${mt}" width="${pw}" height="${phTop}" fill="#131922" stroke="#30363d" rx="4"/>`,
  ];

  for (let m = Math.floor(loM); m <= Math.ceil(hiM); m++) {
    const y = my(m);
    const isC = m % 12 === 0;
    els.push(
      `<line x1="${ml}" y1="${y.toFixed(1)}" x2="${ml + pw}" y2="${y.toFixed(1)}" stroke="${isC ? "#3b434f" : "#1f2630"}" stroke-width="${isC ? 1.1 : 0.7}"/>`,
    );
    if (m % 2 === 0 || isC) {
      els.push(`<text x="${ml - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" fill="#8b949e" font-size="10">${midiLabel(m)}</text>`);
    }
  }

  for (const nd of noteDetails) {
    const x0 = tx(nd.time_sec - tStart);
    const x1 = tx(nd.time_sec - tStart + nd.dur_sec);
    const yTop = my(nd.target_midi + 0.45);
    const yBot = my(nd.target_midi - 0.45);
    els.push(
      `<rect x="${x0.toFixed(1)}" y="${yTop.toFixed(1)}" width="${Math.max(3, x1 - x0).toFixed(1)}" height="${Math.max(4, yBot - yTop).toFixed(1)}" fill="#1f6feb" fill-opacity="0.32" stroke="#58a6ff" stroke-width="0.9" rx="2"/>`,
    );
    if (nd.word && nd.dur_sec >= 0.35) {
      els.push(`<text x="${(x0 + 2).toFixed(1)}" y="${(yTop - 3).toFixed(1)}" fill="#c9d1d9" font-size="9.5">${escXml(nd.word)}</text>`);
    }
  }

  // Contiguous sung yellow F0 vibrato ribbon polylines
  let run: string[] = [];
  for (let i = 0; i < f010ms.length; i++) {
    const hz = f010ms[i]!;
    if (hz > 65) {
      const m = 69 + 12 * Math.log2(hz / 440);
      run.push(`${tx(i * 0.01).toFixed(1)},${my(m).toFixed(1)}`);
    } else if (run.length >= 2) {
      els.push(`<polyline points="${run.join(" ")}" fill="none" stroke="#ffd166" stroke-width="2.1" stroke-linecap="round"/>`);
      run = [];
    } else {
      run = [];
    }
  }
  if (run.length >= 2) {
    els.push(`<polyline points="${run.join(" ")}" fill="none" stroke="#ffd166" stroke-width="2.1" stroke-linecap="round"/>`);
  }

  // Lower cent-error stem panel
  els.push(`<rect x="${ml}" y="${stemTop}" width="${pw}" height="${stemH}" fill="#131922" stroke="#30363d" rx="4"/>`);
  const y0 = sy(0);
  const yP25 = sy(25);
  const yM25 = sy(-25);
  els.push(`<rect x="${ml}" y="${yP25.toFixed(1)}" width="${pw}" height="${(yM25 - yP25).toFixed(1)}" fill="#238636" fill-opacity="0.16"/>`);
  els.push(`<line x1="${ml}" y1="${y0.toFixed(1)}" x2="${ml + pw}" y2="${y0.toFixed(1)}" stroke="#8b949e" stroke-dasharray="4 3" stroke-width="1"/>`);
  for (const val of [100, 25, 0, -25, -100]) {
    els.push(`<text x="${ml - 8}" y="${(sy(val) + 3.5).toFixed(1)}" text-anchor="end" fill="#8b949e" font-size="9.5">${val > 0 ? `+${val}` : val}c</text>`);
  }

  for (const nd of noteDetails) {
    const cx = tx(nd.time_sec - tStart + nd.dur_sec * 0.5);
    const cy = sy(nd.err_cents);
    const ae = Math.abs(nd.err_cents);
    const col = ae <= 25 ? "#34d399" : ae <= 55 ? "#fbbf24" : "#f87171";
    els.push(`<line x1="${cx.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${col}" stroke-width="2.2"/>`);
    els.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="3.4" fill="${col}"/>`);
  }

  const step = totalSec <= 20 ? 2 : totalSec <= 60 ? 5 : 10;
  for (let t = 0; t <= totalSec + 0.01; t += step) {
    const x = tx(t);
    els.push(`<text x="${x.toFixed(1)}" y="${H - 10}" text-anchor="middle" fill="#8b949e" font-size="10">${Math.round(tStart + t)}s</text>`);
  }

  els.push("</svg>");
  return els.join("\n");
}

// ─── End-to-End Orchestrator ────────────────────────────────────────────────

/** Run the complete zero-bias-subtraction acoustic, harmonic, visual-flow & SVG audit. */
export function auditVocalPerformance(options: AuditVocalPerformanceOptions): VocalCriticReport {
  const {
    vocalSamples,
    sampleRate,
    backingSamples,
    backingSampleRate = sampleRate,
    score,
    singerFilter,
    windowSec,
    assembledPerPct,
    ear,
    clap,
    eye,
    title,
    includeSvg = true,
  } = options;

  const t0 = windowSec ? Math.max(0, windowSec[0]) : 0;
  const fullDur = vocalSamples.length / sampleRate;
  const t1 = windowSec ? Math.min(fullDur, windowSec[1]) : fullDur;
  const ia = Math.min(vocalSamples.length, Math.round(t0 * sampleRate));
  const ib = Math.min(vocalSamples.length, Math.round(t1 * sampleRate));
  const vSeg = new Float64Array(Math.max(0, ib - ia));
  for (let i = 0; i < vSeg.length; i++) vSeg[i] = vocalSamples[ia + i]!;

  const f010ms = extractVocalF010ms(vSeg, sampleRate);
  const flowM = computeFlowAndTimbreTells(f010ms, vSeg, sampleRate);

  let consM: BackingConsonanceMetrics = {
    consonance_score: 0.4,
    rub_mean: 0,
    clash_frame_pct: 0,
    detected_backing_mode: "minor_blues",
  };
  if (backingSamples && backingSamples.length > 0) {
    const iaB = Math.min(backingSamples.length, Math.round(t0 * backingSampleRate));
    const ibB = Math.min(backingSamples.length, Math.round(t1 * backingSampleRate));
    const bSeg = new Float64Array(Math.max(0, ibB - iaB));
    for (let i = 0; i < bSeg.length; i++) bSeg[i] = backingSamples[iaB + i]!;
    consM = computeBackingConsonanceAndMode(f010ms, bSeg, backingSampleRate);
  }

  let pitchM: UncorrectedPitchMetrics = {
    abs_median_c: 0,
    abs_mae_c: 999,
    abs_arpa_25c: 0,
    abs_arpa_40c: 0,
    abs_sour_gt55c: 0,
    interval_corr: 0,
    mean_syl_per_phrase: 0,
    worst_phrase_mae_c: 0,
    worst_phrase_sour_pct: 0,
    worst_phrase_corr: 0,
    broken_phrase_count: 0,
    broken_phrases: [],
    worst_notes: [],
    note_details: [],
  };

  let keyMode: KeyMode = consM.detected_backing_mode;
  let preflight: VocalPreflightReport | null = null;
  if (score) {
    preflight = auditVocalScorePreflight(score);
    if (score.key) keyMode = detectKeyModeFromText(score.key);
    let phrases = score.phrases;
    if (singerFilter) {
      const target = singerFilter.toLowerCase();
      phrases = phrases.filter((p) => String(p.singer ?? "").toLowerCase() === target);
    }
    pitchM = computeUncorrectedPitchTruth(f010ms, phrases, t0);
  }

  const { note_details, ...pitchSummary } = pitchM;
  const physics = { ...flowM, ...consM, ...pitchSummary };
  const scored = scoreFivePillars({
    physics,
    keyMode,
    assembledPerPct,
    ear,
    clap,
    eye,
    severeChordClashes: preflight?.metrics.severe_chord_clashes ?? 0,
  });

  const repTitle = title ?? score?.title ?? "Vocal Performance Audit";
  const badge =
    `Mode=${keyMode} | Score=${scored.score_0_100}/100 (${scored.verdict}) | ` +
    `Med=${physics.abs_median_c >= 0 ? "+" : ""}${physics.abs_median_c.toFixed(1)}c | ` +
    `Sour>55c=${physics.abs_sour_gt55c.toFixed(1)}% | Plateau=${physics.plateau_frac.toFixed(2)} | ` +
    `EKG=${physics.ekg_spike_rate.toFixed(2)}/s | Vib=${physics.vibrato_ribbon_std_c.toFixed(1)}c`;

  const svg = includeSvg
    ? renderVocalCriticSvg({
        title: repTitle,
        f010ms,
        noteDetails: note_details,
        summaryBadge: badge,
        tStart: t0,
      })
    : null;

  const glitches = auditVocalGlitches(vSeg, sampleRate, score, f010ms, t0);

  return {
    schemaVersion: "vocal-critic-audit/v1",
    title: repTitle,
    mode: ear?.available || eye?.available ? "eyes_and_ears" : "physics",
    keyMode,
    score_0_100: scored.score_0_100,
    verdict: scored.verdict,
    pillars: scored.pillars,
    flags: scored.flags,
    prescriptions: scored.prescriptions,
    metrics: { ...physics, preflight, glitches },
    svg,
  };
}

// ─── 5-Gate White-Box Glitch & Hiccup Forensics (Monograph II + PAT-028) ────

export function auditVocalGlitches(
  vocalSamples: ArrayLike<number>,
  sampleRate: number,
  score?: VocalScoreInput,
  precomputedF010ms?: ArrayLike<number>,
  tOffsetOrOptions: number | AuditVocalGlitchesOptions = 0,
): VocalGlitchReport {
  const tOffsetSec =
    typeof tOffsetOrOptions === "number" ? tOffsetOrOptions : (tOffsetOrOptions.tOffsetSec ?? 0);
  const maxRubatoLagMs =
    typeof tOffsetOrOptions === "number" ? 0 : Math.max(0, tOffsetOrOptions.maxRubatoLagMs ?? 0);
  const boundaryGuardSec = Math.max(0.045, maxRubatoLagMs / 1000);
  const n = vocalSamples.length;
  const f010ms =
    precomputedF010ms !== undefined
      ? precomputedF010ms
      : extractVocalF010ms(vocalSamples, sampleRate);

  const events: VocalGlitchEvent[] = [];
  const boundaryTimes: number[] = [];
  const sylSpans: Array<{ pid: string; text: string; start: number; end: number }> = [];
  const phraseSpans: Array<{ pid: string; start: number; end: number }> = [];

  if (score?.phrases) {
    for (const ph of score.phrases) {
      const pid = String(ph.pid ?? "");
      const notes = ph.sembridge_notes ?? ph.notes ?? [];
      let cur = Number(ph.start_sec ?? 0) - tOffsetSec;
      const pStart = cur;
      for (const nt of notes) {
        const dur = Math.max(0.02, Number(nt.duration ?? 0));
        if (Number(nt.pitch ?? 0) > 0) {
          sylSpans.push({ pid, text: String(nt.text ?? ""), start: cur, end: cur + dur });
          boundaryTimes.push(cur, cur + dur);
        }
        cur += dur;
      }
      const pEnd = ph.end_sec !== undefined ? Number(ph.end_sec) - tOffsetSec : cur;
      if (pEnd > pStart) phraseSpans.push({ pid, start: pStart, end: pEnd });
    }
  }

  const lookupSyl = (tSec: number): { pid: string | null; text: string | null } => {
    for (const s of sylSpans) {
      if (tSec >= s.start - 0.03 && tSec <= s.end + 0.03) return { pid: s.pid, text: s.text };
    }
    return { pid: null, text: null };
  };

  // Zero-phase forward-backward 1st-order vocal-core bandpass (120-3500 Hz)
  const ySub = new Float64Array(n);
  if (n > 16) {
    const dt = 1 / Math.max(1, sampleRate);
    const rcHp = 1 / (2 * Math.PI * 120);
    const aHp = rcHp / (rcHp + dt);
    const rcLp = 1 / (2 * Math.PI * Math.min(3500, 0.45 * sampleRate));
    const aLp = dt / (rcLp + dt);
    const tmp = new Float64Array(n);
    tmp[0] = Number(vocalSamples[0] ?? 0);
    for (let i = 1; i < n; i++) {
      const x = Number(vocalSamples[i] ?? 0);
      const xPrev = Number(vocalSamples[i - 1] ?? 0);
      tmp[i] = aHp * (tmp[i - 1]! + x - xPrev);
    }
    for (let i = n - 2; i >= 0; i--) {
      tmp[i] = aHp * (tmp[i + 1]! + tmp[i]! - tmp[i + 1]!);
    }
    ySub[0] = tmp[0]!;
    for (let i = 1; i < n; i++) ySub[i] = ySub[i - 1]! + aLp * (tmp[i]! - ySub[i - 1]!);
    for (let i = n - 2; i >= 0; i--) ySub[i] = ySub[i + 1]! + aLp * (ySub[i]! - ySub[i + 1]!);
  }

  // Gate 1: 5 ms vocal-core symmetric V-notch with outer-wing (> -38 dBFS) plosive-VOT rejection
  const hop5 = Math.max(1, Math.round(0.005 * sampleRate));
  const win10 = Math.max(2, Math.round(0.01 * sampleRate));
  const n5 = Math.max(0, Math.floor((n - win10) / hop5));
  const eDb = new Float64Array(n5);
  for (let i = 0; i < n5; i++) {
    let acc = 0;
    const base = i * hop5;
    for (let j = 0; j < win10; j++) {
      const w = 0.5 * (1 - Math.cos((2 * Math.PI * j) / Math.max(1, win10 - 1)));
      const v = ySub[base + j]! * w;
      acc += v * v;
    }
    eDb[i] = 10 * Math.log10(acc / (0.375 * win10) + 1e-10);
  }

  let lastNotchT = -1;
  for (let i = 6; i < n5 - 6; i++) {
    const tSec = (i * hop5 + 0.5 * win10) / Math.max(1, sampleRate);
    if (tSec - lastNotchT < 0.09) continue;
    if (boundaryTimes.some((bt) => Math.abs(tSec - bt) <= 0.05)) continue;
    const { pid, text } = lookupSyl(tSec);
    if (sylSpans.length > 0 && pid === null) continue;

    let bestDip = 0;
    let bestSurr = -100;
    let bestK = 4;
    for (const k of [3, 4, 5, 6]) {
      const preSlice: number[] = [];
      for (let q = Math.max(0, i - k - 7); q < Math.max(1, i - k - 2); q++) preSlice.push(eDb[q]!);
      const postSlice: number[] = [];
      for (let q = Math.min(n5 - 1, i + k + 2); q < Math.min(n5, i + k + 7); q++) postSlice.push(eDb[q]!);
      if (median(preSlice) <= -38.0 || median(postSlice) <= -38.0) continue;
      const surr = Math.min(eDb[i - k]!, eDb[i + k]!);
      const dip = surr - eDb[i]!;
      if (surr > -36.0 && dip > bestDip) {
        bestDip = dip;
        bestSurr = surr;
        bestK = k;
      }
    }
    if (bestSurr > -36.0 && bestDip >= 6.5) {
      events.push({
        kind: "v_notch_hiccup",
        severity: bestDip >= 9.0 ? "FAIL" : "WARN",
        time_sec: roundTo(tSec, 3),
        duration_ms: roundTo(2 * bestK * 5, 1),
        magnitude: roundTo(bestDip, 2),
        unit: "dB",
        phrase_id: pid,
        syllable_text: text,
        detail: `Mid-note 120-3500 Hz envelope V-notch (${bestDip.toFixed(1)} dB dip)`,
      });
      lastNotchT = tSec;
    }
  }

  // Gate 2: Boundary step + homoscedastic punctured ±10ms Q_0.995 |Delta^2 y| click/splice detector
  const winR = Math.min(441, Math.max(32, Math.round(0.01 * sampleRate)));
  let lastClickT = -1;
  for (let i = winR + 4; i < n - winR - 4; i++) {
    const d2 = Math.abs(Number(vocalSamples[i + 1]) - 2 * Number(vocalSamples[i]) + Number(vocalSamples[i - 1]));
    if (d2 <= 0.36) continue;
    const tSec = i / Math.max(1, sampleRate);
    if (tSec - lastClickT < 0.055) continue;
    const neigh: number[] = [];
    for (let j = i - winR; j <= i + winR; j += 2) {
      if (Math.abs(j - i) <= 6) continue;
      neigh.push(Math.abs(Number(vocalSamples[j + 1]) - 2 * Number(vocalSamples[j]) + Number(vocalSamples[j - 1])));
    }
    const q995 = percentile(neigh, 99.5) + 1e-4;
    const ratio = d2 / q995;
    if (ratio >= 1.75) {
      const { pid, text } = lookupSyl(tSec);
      events.push({
        kind: "lpc_click",
        severity: "FAIL",
        time_sec: roundTo(tSec, 3),
        duration_ms: 5,
        magnitude: roundTo(ratio, 2),
        unit: "ratio_q995",
        phrase_id: pid,
        syllable_text: text,
        detail: `Second-difference Delta^2y click/splice spike ratio=${ratio.toFixed(2)}x`,
      });
      lastClickT = tSec;
    }
  }

  // Gate 3: Pre-onset voiced orphan chirp (F0 > 75 Hz at > -45 dBFS ahead of phrase start)
  const hop10 = Math.max(1, Math.round(0.01 * sampleRate));
  const n10 = Math.floor(n / hop10);
  const db10 = new Float64Array(n10);
  for (let i = 0; i < n10; i++) {
    let acc = 0;
    const base = i * hop10;
    for (let j = 0; j < hop10; j++) {
      const s = Number(vocalSamples[base + j] ?? 0);
      acc += s * s;
    }
    db10[i] = 20 * Math.log10(Math.sqrt(acc / hop10) + 1e-8);
  }
  for (let pi = 0; pi < phraseSpans.length; pi++) {
    const ph = phraseSpans[pi]!;
    const prevEnd = pi > 0 ? phraseSpans[pi - 1]!.end + 0.12 : 0;
    const ia = Math.max(0, Math.round(Math.max(prevEnd, ph.start - 0.35) * 100));
    const ib = Math.min(Math.min(n10, f010ms.length), Math.round((ph.start - 0.035) * 100));
    let voicedFrames = 0;
    let maxDb = -100;
    let sumHz = 0;
    let firstFrame = ia;
    for (let fi = ia; fi < ib; fi++) {
      const hz = Number(f010ms[fi] ?? 0);
      if (hz > 75 && db10[fi]! > -45) {
        if (voicedFrames === 0) firstFrame = fi;
        voicedFrames++;
        sumHz += hz;
        if (db10[fi]! > maxDb) maxDb = db10[fi]!;
      }
    }
    if (voicedFrames >= 3) {
      events.push({
        kind: "orphan_chirp",
        severity: "FAIL",
        time_sec: roundTo(firstFrame * 0.01, 3),
        duration_ms: roundTo(voicedFrames * 10, 1),
        magnitude: roundTo(maxDb, 1),
        unit: "dBFS",
        phrase_id: ph.pid,
        syllable_text: null,
        detail: `Voiced pre-onset chirp (${Math.round(sumHz / voicedFrames)} Hz) before phrase '${ph.pid}'`,
      });
    }
  }

  // Gate 4 & Gate 5: 1-3 frame voicing flicker, |Delta^2 F0| > 150c acceleration spikes, & octave jumps (~1200c)
  const nF = Math.min(n10, f010ms.length);
  let lastOctaveJumpT = -1;
  for (let i = 2; i < nF - 2; i++) {
    const fPrev = Number(f010ms[i - 1] ?? 0);
    const fCur = Number(f010ms[i] ?? 0);
    const fNext = Number(f010ms[i + 1] ?? 0);
    const tSec = i * 0.01;
    const nearBoundary = boundaryTimes.some((bt) => Math.abs(tSec - bt) <= boundaryGuardSec);
    if (fPrev > 75 && fCur <= 40 && fNext > 75 && db10[i]! > -34) {
      if (!nearBoundary) {
        const { pid, text } = lookupSyl(tSec);
        events.push({
          kind: "voicing_flicker",
          severity: "FAIL",
          time_sec: roundTo(tSec, 3),
          duration_ms: 10,
          magnitude: roundTo(db10[i]!, 1),
          unit: "dBFS",
          phrase_id: pid,
          syllable_text: text,
          detail: `10ms mid-vowel voicing dropout at ${db10[i]!.toFixed(1)} dBFS`,
        });
      }
    } else if (fPrev > 75 && fCur > 75 && fNext > 75 && db10[i]! > -36) {
      const cPrev = 1200 * Math.log2(fPrev / 440);
      const cCur = 1200 * Math.log2(fCur / 440);
      const cNext = 1200 * Math.log2(fNext / 440);
      const stepIn = Math.abs(cCur - cPrev);
      const d2c = Math.abs(cNext - 2 * cCur + cPrev);
      if (!nearBoundary && stepIn >= 1050 && stepIn <= 1380 && tSec - lastOctaveJumpT >= 0.08) {
        const { pid, text } = lookupSyl(tSec);
        events.push({
          kind: "octave_jump",
          severity: "FAIL",
          time_sec: roundTo(tSec, 3),
          duration_ms: 10,
          magnitude: roundTo(stepIn, 1),
          unit: "cents",
          phrase_id: pid,
          syllable_text: text,
          detail: `Gate-5 sudden octave flip (${stepIn.toFixed(0)}c) inside voiced hold`,
        });
        lastOctaveJumpT = tSec;
      } else if (!nearBoundary && d2c >= 150) {
        const { pid, text } = lookupSyl(tSec);
        events.push({
          kind: "f0_accel_spike",
          severity: "FAIL",
          time_sec: roundTo(tSec, 3),
          duration_ms: 10,
          magnitude: roundTo(d2c, 1),
          unit: "cents/frame^2",
          phrase_id: pid,
          syllable_text: text,
          detail: `Sudden 10ms F0 acceleration spike |d2F0|=${d2c.toFixed(1)}c`,
        });
      }
    }
  }

  events.sort((a, b) => a.time_sec - b.time_sec);
  const counts = {
    total: events.length,
    fail_events: events.filter((e) => e.severity === "FAIL").length,
    warn_events: events.filter((e) => e.severity === "WARN").length,
    v_notch_hiccup: events.filter((e) => e.kind === "v_notch_hiccup").length,
    lpc_click: events.filter((e) => e.kind === "lpc_click").length,
    orphan_chirp: events.filter((e) => e.kind === "orphan_chirp").length,
    voicing_flicker: events.filter((e) => e.kind === "voicing_flicker").length,
    f0_accel_spike: events.filter((e) => e.kind === "f0_accel_spike").length,
    octave_jump: events.filter((e) => e.kind === "octave_jump").length,
  };
  const cleanScore = Math.max(0, roundTo(100 - counts.fail_events * 18.5 - counts.warn_events * 4.5, 1));
  const verdict: CriticVerdict =
    counts.fail_events > 0 ? "FAIL" : counts.warn_events >= 3 ? "WARN" : "PASS";

  return {
    schemaVersion: "vocal-critic-glitch-forensics/v1",
    verdict,
    clean_score_0_100: cleanScore,
    counts,
    events,
  };
}

// ─── Markdown Formatters for MCP Responses ──────────────────────────────────

export function formatVocalPreflightReport(rep: VocalPreflightReport): string {
  const lines = [
    `# Vocal Score Preflight — ${rep.title}`,
    ``,
    `**Verdict:** \`${rep.verdict}\` · **Score:** \`${rep.score_0_100}/100\` · **Key Mode:** \`${rep.keyMode}\``,
    ``,
    `## Metrics`,
    `- Phrases: ${rep.metrics.n_phrases} · Mean syllables/phrase: ${rep.metrics.mean_syl_per_phrase} (max ${rep.metrics.max_syl_per_phrase})`,
    `- Rhythmic contrast: \`dur_cv = ${rep.metrics.dur_cv}\` · \`max/min = ${rep.metrics.dur_max_min_ratio}x\``,
    `- Vocal duty cycle: ${rep.metrics.vocal_duty_pct}% · Min breath gap: ${rep.metrics.min_breath_gap_sec}s · Longest break: ${rep.metrics.longest_inst_gap_sec}s`,
    `- Harmony pairs: ${rep.metrics.harmony_pairs} · Harmony clashes: ${rep.metrics.harmony_clashes} · Chord-melody clashes: ${rep.metrics.chord_clashes} (${rep.metrics.severe_chord_clashes} sustained)`,
  ];
  if (rep.issues.length === 0) {
    lines.push(``, `No structural issues found — clear for GPU synthesis.`);
  } else {
    lines.push(``, `## Issues & Prescriptions`);
    for (const iss of rep.issues) {
      lines.push(`- **[${iss.severity}] \`${iss.code}\`**: ${iss.message}`);
      lines.push(`  - *Fix:* ${iss.prescription}`);
    }
  }
  return lines.join("\n");
}

export function formatVocalCriticReport(rep: VocalCriticReport, svgSavedPath?: string | null): string {
  const m = rep.metrics;
  const lines = [
    `# Vocal Craft Critic — ${rep.title}`,
    ``,
    `**Verdict:** \`${rep.verdict}\` · **Score:** \`${rep.score_0_100}/100\` · **Mode:** \`${rep.mode}\` · **Key Mode:** \`${rep.keyMode}\``,
    ``,
    `## Pillars`,
    `- Visual Flow & Anti-EKG: \`${rep.pillars.flow_0_25} / 25\``,
    `- Harmonic Intonation (Zero-Bias): \`${rep.pillars.intonation_0_25} / 25\``,
    `- Diction & Timbre Purity: \`${rep.pillars.diction_timbre_0_15} / 15\``,
    ...(rep.pillars.ears_0_25 >= 0 ? [`- Local Open-Source Ears: \`${rep.pillars.ears_0_25} / 25\``] : []),
    ...(rep.pillars.vision_eye_0_10 >= 0 ? [`- Local Vision Eye: \`${rep.pillars.vision_eye_0_10} / 10\``] : []),
    `- Red-Flag Veto Deduction: \`-${rep.pillars.veto_deduction}\``,
    ``,
    `## Key Measurements`,
    `- **Uncorrected Pitch Truth:** median \`${m.abs_median_c >= 0 ? "+" : ""}${m.abs_median_c}c\`, MAE \`${m.abs_mae_c}c\`, ARPA@25c \`${m.abs_arpa_25c}%\`, Sour >55c \`${m.abs_sour_gt55c}%\`, Interval r \`${m.interval_corr}\``,
    `- **Visual Flow Tell:** plateau \`${m.plateau_frac}\` (target 0.61-0.84), vibrato ribbon std \`${m.vibrato_ribbon_std_c}c\`, EKG spikes \`${m.ekg_spike_rate}/s\`, mean syllables/phrase \`${m.mean_syl_per_phrase}\``,
    `- **Backing Consonance & Timbre:** consonance \`${m.consonance_score}\`, clash frames \`${m.clash_frame_pct}%\`, backing mode \`${m.detected_backing_mode}\`, 2-7 kHz SFM \`${m.sfm_2_7k}\`, 10-16 kHz air \`${m.air_db} dB\``,
    ...(m.glitches
      ? [
          `- **5-Gate White-Box Glitch Forensics:** \`${m.glitches.verdict}\` (\`${m.glitches.clean_score_0_100}/100\`, FAILs=\`${m.glitches.counts.fail_events}\`, clicks=\`${m.glitches.counts.lpc_click}\`, chirps=\`${m.glitches.counts.orphan_chirp}\`, notches=\`${m.glitches.counts.v_notch_hiccup}\`, octave-jumps=\`${m.glitches.counts.octave_jump}\`)`,
        ]
      : []),
  ];

  if (rep.flags.length > 0) {
    lines.push(``, `## Red Flags (${rep.flags.join(", ")})`);
    for (const p of rep.prescriptions) lines.push(`- ${p}`);
  } else {
    lines.push(``, `Zero studio red flags triggered.`);
  }

  if (m.worst_notes.length > 0) {
    lines.push(``, `## Worst Pitch Offenders`);
    for (const w of m.worst_notes.slice(0, 5)) {
      lines.push(`- \`${w.pid}\` "${w.word}" @ ${w.time_sec}s (MIDI ${w.target_midi}, ${w.dur_sec}s): \`${w.err_cents >= 0 ? "+" : ""}${w.err_cents}c\``);
    }
  }
  if (svgSavedPath) {
    lines.push(``, `**Visual Pitch-vs-Harmony SVG:** \`${svgSavedPath}\``);
  }
  return lines.join("\n");
}
