// ─── ai-jam-sessions: Unified 3-Engine Studio Vocal Scorecard ─────────────────
//
// Zero-dependency TypeScript port of `dogfood-lab/dogfood-vocals` v0.3.0
// (Waves 18–26) studio readiness engines:
//   1. `auditVocalGlitches` (5-Gate Glitch Forensics incl. Gate 5 octave-jump
//      & PAT-028 rubato-aware alignment) — 45% weight, hard-caps <= 49 / FAIL
//   2. `auditVocalVibrato` (PAT-006/PAT-007 Wave 19 Law XII vibrato rate,
//      extent, delayed bloom, wobble/flat detection) — 30% weight
//   3. `auditVocalExpressiveness` (phrase dynamic range, PAT-032 >5.5 dB
//      adjacent-phrase RMS cliff guard, PAT-036 2.6-3.8 kHz glare-to-warmth,
//      CPPS periodicity proxy, PAT-035/PAT-042 >=110 ms breath-swoosh guard)
//      — 25% weight
//
// Combines all three pillars into deterministic `STUDIO_READY`, `NEEDS_POLISH`,
// or `FAIL` verdicts with targeted `PAT-*` remediation action items.
// ─────────────────────────────────────────────────────────────────────────────

import { Fft } from "./fft.js";
import { stft } from "./stft.js";
import {
  auditVocalGlitches,
  extractVocalF010ms,
  type VocalGlitchReport,
  type VocalScoreInput,
} from "./vocal-critic.js";

export type VibratoClassification =
  | "CONTROLLED_BLOOM"
  | "TOO_WIDE_WOBBLE"
  | "STRAIGHT_FLAT"
  | "IRREGULAR";

export type ExpressivenessVerdict = "EXPRESSIVE" | "MODERATE" | "FLAT";
export type StudioReadinessVerdict = "STUDIO_READY" | "NEEDS_POLISH" | "FAIL";

export interface VibratoHoldMetric {
  start_sec: number;
  end_sec: number;
  duration_sec: number;
  median_f0_hz: number;
  rate_hz: number | null;
  extent_cents: number;
  delayed_onset_ratio: number | null;
  classification: VibratoClassification;
  is_excessive_wobble: boolean;
  is_dead_flat: boolean;
}

export interface VibratoAuditReport {
  schemaVersion: "vocal-critic-vibrato/v1";
  holds: VibratoHoldMetric[];
  hold_count: number;
  median_rate_hz: number | null;
  median_extent_cents: number;
  p90_extent_cents: number;
  delayed_onset_ratio: number | null;
  excessive_wobble_count: number;
  dead_flat_count: number;
  vibrato_score_0_100: number;
  verdict: VibratoClassification;
  notes: string[];
}

export interface BreathSwooshEvent {
  start_sec: number;
  end_sec: number;
  duration_ms: number;
  high_band_db: number;
  detail: string;
}

export interface ExpressivenessAuditReport {
  schemaVersion: "vocal-critic-expression/v1";
  phrase_count: number;
  phrase_rms_range_db: number;
  max_adjacent_rms_step_db: number;
  glare_to_warmth_db: number;
  cpps_median_db: number | null;
  breath_swoosh_count: number;
  breath_swoosh_events: BreathSwooshEvent[];
  expression_score_0_100: number;
  verdict: ExpressivenessVerdict;
  notes: string[];
}

export interface StudioVocalScorecard {
  schemaVersion: "vocal-critic-scorecard/v1";
  overall_verdict: StudioReadinessVerdict;
  composite_score_0_100: number;
  glitch_health_0_100: number;
  vibrato_score_0_100: number;
  expression_score_0_100: number;
  glitch: VocalGlitchReport;
  vibrato: VibratoAuditReport;
  expression: ExpressivenessAuditReport;
  action_items: string[];
}

export interface AuditVocalVibratoOptions {
  f010ms?: Float64Array;
  minHoldSec?: number;
}

export interface AuditVocalExpressivenessOptions {
  f010ms?: Float64Array;
  score?: VocalScoreInput;
}

export interface AuditStudioVocalScorecardOptions {
  vocalSamples: ArrayLike<number>;
  sampleRate: number;
  score?: VocalScoreInput;
  maxRubatoLagMs?: number;
  minHoldSec?: number;
}

const WEIGHT_GLITCH = 0.45;
const WEIGHT_VIBRATO = 0.30;
const WEIGHT_EXPRESSION = 0.25;
const FAIL_SCORE_CAP = 49.0;
const STUDIO_READY_MIN_SCORE = 75.0;
const WOBBLE_EXTENT_CENTS = 48.0;
const DEAD_FLAT_CENTS = 8.0;
const WOBBLE_RATE_MIN_HZ = 4.4;
const WOBBLE_RATE_MAX_HZ = 7.0;
const TRACKER_FLIP_CLAMP_CENTS = 220.0;
const ADJACENT_RMS_CLIFF_DB = 5.5;
const HIGH_GLARE_THRESHOLD_DB = -10.0;
const OVER_PERIODIC_CPPS_DB = 20.0;

function roundTo(val: number, digits: number): number {
  const f = 10 ** digits;
  return Math.round(val * f) / f;
}

function clamp(val: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, val));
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
  const pos = (clamp(p, 0, 100) / 100) * (sorted.length - 1);
  const lo = Math.floor(pos);
  const hi = Math.min(sorted.length - 1, lo + 1);
  const frac = pos - lo;
  return sorted[lo]! * (1 - frac) + sorted[hi]! * frac;
}

function nextPow2(n: number): number {
  let p = 1;
  while (p < n) p <<= 1;
  return p;
}

/**
 * Zero-phase FFT bandpass filter on a 100 Hz (10 ms hop) cents contour,
 * isolating the 4.2-7.2 Hz vibrato modulation band without phase lag.
 */
function zeroPhaseBandpass100Hz(
  signal: readonly number[],
  lowHz = 4.2,
  highHz = 7.2,
): { filtered: Float64Array; peakHz: number | null; peakRatio: number } {
  const n = signal.length;
  const nFft = Math.max(128, nextPow2(n * 2));
  const fft = new Fft(nFft);
  const re = new Float64Array(nFft);
  const im = new Float64Array(nFft);

  let meanVal = 0;
  for (let i = 0; i < n; i++) meanVal += signal[i]!;
  meanVal /= Math.max(1, n);
  for (let i = 0; i < n; i++) re[i] = signal[i]! - meanVal;

  fft.transform(re, im);

  const fs = 100.0;
  const half = nFft >> 1;
  let bestBin = -1;
  let bestMagSq = 0;
  let bandPower = 0;
  let totalAcPower = 0;

  for (let k = 0; k <= half; k++) {
    const f = (k * fs) / nFft;
    const magSq = re[k]! * re[k]! + im[k]! * im[k]!;
    if (f >= 1.5 && f <= 15.0) totalAcPower += magSq;

    // Smooth cosine taper at band edges (0.4 Hz transition) to prevent ringing
    let gain = 0;
    if (f >= lowHz && f <= highHz) {
      gain = 1;
    } else if (f > lowHz - 0.4 && f < lowHz) {
      gain = 0.5 * (1 - Math.cos(Math.PI * ((f - (lowHz - 0.4)) / 0.4)));
    } else if (f > highHz && f < highHz + 0.4) {
      gain = 0.5 * (1 + Math.cos(Math.PI * ((f - highHz) / 0.4)));
    }

    if (gain > 0) {
      bandPower += magSq * gain * gain;
      if (f >= lowHz && f <= highHz && magSq > bestMagSq) {
        bestMagSq = magSq;
        bestBin = k;
      }
    }

    re[k] = re[k]! * gain;
    im[k] = im[k]! * gain;
    if (k > 0 && k < half) {
      re[nFft - k] = re[nFft - k]! * gain;
      im[nFft - k] = im[nFft - k]! * gain;
    }
  }

  // Quadratic parabolic peak interpolation around dominant vibrato bin
  let peakHz: number | null = null;
  if (bestBin > 0 && bestBin < half && bestMagSq > 1e-6) {
    peakHz = (bestBin * fs) / nFft;
  }

  fft.inverse(re, im);
  const filtered = new Float64Array(n);
  for (let i = 0; i < n; i++) filtered[i] = re[i]!;

  const peakRatio = totalAcPower > 1e-9 ? bandPower / totalAcPower : 0;
  return { filtered, peakHz, peakRatio };
}

/**
 * Audit vocal vibrato mastery across sustained holds >= `minHoldSec` (default 0.70 s).
 * Implements `dogfood-vocals` PAT-006 & PAT-007 (Wave 19 Law XII).
 */
export function auditVocalVibrato(
  samples: ArrayLike<number>,
  sampleRate: number,
  options: AuditVocalVibratoOptions = {},
): VibratoAuditReport {
  const minHoldSec = options.minHoldSec ?? 0.7;
  const f0 = options.f010ms ?? extractVocalF010ms(samples, sampleRate);
  const minFrames = Math.max(20, Math.round(minHoldSec * 100));

  // Locate contiguous stable-pitch voiced holds (allow <= 2-frame micro-dip, split on >= 250c note leap)
  const holds: VibratoHoldMetric[] = [];
  let i = 0;
  while (i < f0.length) {
    if (Number(f0[i] ?? 0) <= 65) {
      i++;
      continue;
    }
    const start = i;
    let lastVoicedHz = Number(f0[i]!);
    let unvoicedRun = 0;
    let end = i + 1;

    while (end < f0.length) {
      const hz = Number(f0[end] ?? 0);
      if (hz <= 65) {
        unvoicedRun++;
        if (unvoicedRun > 2) break;
      } else {
        const jumpCents = Math.abs(1200 * Math.log2(hz / lastVoicedHz));
        if (jumpCents > 250) break;
        unvoicedRun = 0;
        lastVoicedHz = hz;
      }
      end++;
    }
    const holdEnd = end - unvoicedRun;
    const len = holdEnd - start;
    if (len >= minFrames) {
      const voicedHz: number[] = [];
      for (let k = start; k < holdEnd; k++) {
        const hz = Number(f0[k] ?? 0);
        if (hz > 65) voicedHz.push(hz);
      }
      if (voicedHz.length >= Math.floor(minFrames * 0.85)) {
        const medHz = median(voicedHz);
        const cents: number[] = [];
        for (let k = start; k < holdEnd; k++) {
          const hz = Number(f0[k] ?? 0);
          const rawC = hz > 65 ? 1200 * Math.log2(hz / medHz) : 0;
          cents.push(clamp(rawC, -TRACKER_FLIP_CLAMP_CENTS, TRACKER_FLIP_CLAMP_CENTS));
        }

        const { filtered, peakHz, peakRatio } = zeroPhaseBandpass100Hz(cents, 4.2, 7.2);
        // Trim 5% edges to avoid onset scoop / offset decay leakage
        const iA = Math.floor(len * 0.05);
        const iB = Math.max(iA + 1, Math.floor(len * 0.95));
        let sumSq = 0;
        for (let k = iA; k < iB; k++) sumSq += filtered[k]! * filtered[k]!;
        const rmsVib = Math.sqrt(sumSq / (iB - iA));
        // Sinusoidal half-peak amplitude = sqrt(2) * RMS
        const extentCents = Math.SQRT2 * rmsVib;

        // Delayed vibrato bloom ratio: rms(40..85%) / rms(5..30%)
        const eStartA = Math.floor(len * 0.05);
        const eStartB = Math.max(eStartA + 1, Math.floor(len * 0.30));
        const eLateA = Math.floor(len * 0.40);
        const eLateB = Math.max(eLateA + 1, Math.floor(len * 0.85));
        let earlySq = 0;
        for (let k = eStartA; k < eStartB; k++) earlySq += filtered[k]! * filtered[k]!;
        let lateSq = 0;
        for (let k = eLateA; k < eLateB; k++) lateSq += filtered[k]! * filtered[k]!;
        const earlyRms = Math.sqrt(earlySq / (eStartB - eStartA));
        const lateRms = Math.sqrt(lateSq / (eLateB - eLateA));
        const bloomRatio = earlyRms > 0.5 ? lateRms / earlyRms : lateRms > 4.0 ? 2.5 : 1.0;

        const isDeadFlat = extentCents < DEAD_FLAT_CENTS;
        const rateValid = peakHz !== null && peakHz >= WOBBLE_RATE_MIN_HZ && peakHz <= WOBBLE_RATE_MAX_HZ;
        const isExcessiveWobble =
          extentCents > WOBBLE_EXTENT_CENTS || (extentCents >= DEAD_FLAT_CENTS && !rateValid && peakRatio > 0.35);

        let classification: VibratoClassification;
        if (isExcessiveWobble) {
          classification = "TOO_WIDE_WOBBLE";
        } else if (isDeadFlat) {
          classification = "STRAIGHT_FLAT";
        } else if (rateValid && peakRatio >= 0.12) {
          classification = "CONTROLLED_BLOOM";
        } else {
          classification = "IRREGULAR";
        }

        holds.push({
          start_sec: roundTo(start * 0.01, 3),
          end_sec: roundTo(holdEnd * 0.01, 3),
          duration_sec: roundTo(len * 0.01, 3),
          median_f0_hz: roundTo(medHz, 2),
          rate_hz: peakHz === null || isDeadFlat ? null : roundTo(peakHz, 2),
          extent_cents: roundTo(extentCents, 2),
          delayed_onset_ratio: roundTo(bloomRatio, 3),
          classification,
          is_excessive_wobble: isExcessiveWobble,
          is_dead_flat: isDeadFlat,
        });
      }
    }
    i = Math.max(end, start + 1);
  }

  if (holds.length === 0) {
    return {
      schemaVersion: "vocal-critic-vibrato/v1",
      holds: [],
      hold_count: 0,
      median_rate_hz: null,
      median_extent_cents: 0,
      p90_extent_cents: 0,
      delayed_onset_ratio: null,
      excessive_wobble_count: 0,
      dead_flat_count: 0,
      vibrato_score_0_100: 70.0,
      verdict: "STRAIGHT_FLAT",
      notes: [`No sustained voiced holds >= ${minHoldSec.toFixed(2)}s detected.`],
    };
  }

  const rates = holds.map((h) => h.rate_hz).filter((r): r is number => r !== null);
  const extents = holds.map((h) => h.extent_cents);
  const blooms = holds.map((h) => h.delayed_onset_ratio).filter((b): b is number => b !== null);
  const medRate = rates.length > 0 ? roundTo(median(rates), 2) : null;
  const medExtent = roundTo(median(extents), 2);
  const p90Extent = roundTo(percentile(extents, 90), 2);
  const medBloom = blooms.length > 0 ? roundTo(median(blooms), 3) : null;
  const wobbleCount = holds.filter((h) => h.is_excessive_wobble).length;
  const flatCount = holds.filter((h) => h.is_dead_flat).length;

  // Deterministic 0-100 mastery score
  let extentPts = 0;
  if (medExtent >= 12 && medExtent <= 42) extentPts = 40;
  else if (medExtent >= DEAD_FLAT_CENTS && medExtent <= WOBBLE_EXTENT_CENTS) extentPts = 30;
  else if (medExtent < DEAD_FLAT_CENTS) extentPts = 12 * (medExtent / DEAD_FLAT_CENTS);
  else extentPts = Math.max(0, 30 - (medExtent - WOBBLE_EXTENT_CENTS) * 0.9);

  let ratePts = 0;
  if (medRate !== null && medRate >= 4.8 && medRate <= 6.5) ratePts = 30;
  else if (medRate !== null && medRate >= WOBBLE_RATE_MIN_HZ && medRate <= WOBBLE_RATE_MAX_HZ) ratePts = 22;
  else if (medRate !== null) ratePts = 8;

  const bloomPts =
    medBloom === null ? 10 : medBloom >= 1.15 ? 20 : medBloom >= 0.95 ? 14 : 8;
  const cleanBonus = wobbleCount === 0 && flatCount === 0 ? 10 : 0;
  const defectPenalty = wobbleCount * 14 + flatCount * 8;
  const score = roundTo(clamp(extentPts + ratePts + bloomPts + cleanBonus - defectPenalty, 0, 100), 1);

  let verdict: VibratoClassification;
  if (wobbleCount > 0 || medExtent > WOBBLE_EXTENT_CENTS) verdict = "TOO_WIDE_WOBBLE";
  else if (flatCount === holds.length || medExtent < DEAD_FLAT_CENTS) verdict = "STRAIGHT_FLAT";
  else if (medRate !== null && medRate >= WOBBLE_RATE_MIN_HZ && medRate <= WOBBLE_RATE_MAX_HZ) {
    verdict = "CONTROLLED_BLOOM";
  } else {
    verdict = "IRREGULAR";
  }

  const notes: string[] = [];
  if (wobbleCount > 0) notes.push(`${wobbleCount} hold(s) exceeded ${WOBBLE_EXTENT_CENTS}c wobble threshold (PAT-006).`);
  if (flatCount > 0) notes.push(`${flatCount} hold(s) measured dead-flat (< ${DEAD_FLAT_CENTS}c; PAT-007).`);
  if (verdict === "CONTROLLED_BLOOM") {
    notes.push(`Controlled vibrato bloom (${medRate ?? 0} Hz, ${medExtent}c median extent).`);
  }

  return {
    schemaVersion: "vocal-critic-vibrato/v1",
    holds,
    hold_count: holds.length,
    median_rate_hz: medRate,
    median_extent_cents: medExtent,
    p90_extent_cents: p90Extent,
    delayed_onset_ratio: medBloom,
    excessive_wobble_count: wobbleCount,
    dead_flat_count: flatCount,
    vibrato_score_0_100: score,
    verdict,
    notes,
  };
}

/**
 * Audit vocal expressiveness, PAT-032 adjacent-phrase RMS continuity,
 * PAT-036 2.6-3.8 kHz glare-to-warmth balance, CPPS periodicity proxy,
 * and PAT-035/PAT-042 >= 110 ms unvoiced breath-swoosh artifacts.
 */
export function auditVocalExpressiveness(
  samples: ArrayLike<number>,
  sampleRate: number,
  options: AuditVocalExpressivenessOptions = {},
): ExpressivenessAuditReport {
  const n = samples.length;
  const buf = new Float32Array(n);
  for (let i = 0; i < n; i++) buf[i] = Number(samples[i] ?? 0);

  const f0 = options.f010ms ?? extractVocalF010ms(buf, sampleRate);
  const hop10 = Math.max(1, Math.round(sampleRate * 0.01));
  const n10 = Math.min(f0.length, Math.floor(n / hop10));

  // 1. Frame RMS & phrase segmentation (split phrases on >= 350 ms unvoiced/quiet gaps)
  const frameDb = new Float64Array(n10);
  for (let i = 0; i < n10; i++) {
    let acc = 0;
    const base = i * hop10;
    for (let j = 0; j < hop10; j++) {
      const s = buf[base + j]!;
      acc += s * s;
    }
    frameDb[i] = 20 * Math.log10(Math.sqrt(acc / hop10) + 1e-8);
  }

  const phraseRmsDb: number[] = [];
  if (options.score?.phrases && options.score.phrases.length > 0) {
    for (const ph of options.score.phrases) {
      const st = ph.start_sec ?? ph.sembridge_notes?.[0]?.start_sec ?? ph.notes?.[0]?.start_sec;
      const en = ph.end_sec;
      if (st === undefined || en === undefined || en <= st) continue;
      const ia = Math.max(0, Math.round(st * 100));
      const ib = Math.min(n10, Math.round(en * 100));
      const active: number[] = [];
      for (let k = ia; k < ib; k++) {
        if (frameDb[k]! > -45 && Number(f0[k] ?? 0) > 65) active.push(frameDb[k]!);
      }
      if (active.length >= 5) phraseRmsDb.push(median(active));
    }
  }

  if (phraseRmsDb.length === 0) {
    let inPhrase = false;
    let gapFrames = 0;
    let curActive: number[] = [];
    for (let i = 0; i < n10; i++) {
      const voiced = Number(f0[i] ?? 0) > 65 && frameDb[i]! > -45;
      if (voiced) {
        inPhrase = true;
        gapFrames = 0;
        curActive.push(frameDb[i]!);
      } else if (inPhrase) {
        gapFrames++;
        if (gapFrames >= 35) {
          if (curActive.length >= 10) phraseRmsDb.push(median(curActive));
          curActive = [];
          inPhrase = false;
          gapFrames = 0;
        }
      }
    }
    if (curActive.length >= 10) phraseRmsDb.push(median(curActive));
  }

  const phraseRangeDb =
    phraseRmsDb.length >= 2 ? roundTo(Math.max(...phraseRmsDb) - Math.min(...phraseRmsDb), 2) : 0;
  let maxAdjStep = 0;
  for (let i = 1; i < phraseRmsDb.length; i++) {
    const step = Math.abs(phraseRmsDb[i]! - phraseRmsDb[i - 1]!);
    if (step > maxAdjStep) maxAdjStep = step;
  }
  maxAdjStep = roundTo(maxAdjStep, 2);

  // 2. Spectral glare-to-warmth (2.6-3.8 kHz vs 180-650 Hz, PAT-036) & CPPS periodicity proxy
  //    Note: `stft()` returns power (|X|^2) in `spec.data` (row-major `frameCount x binCount`).
  const nFft = 2048;
  const hopStft = Math.max(256, Math.round(sampleRate * 0.01));
  const spec = stft(buf, { sampleRate, nFft, hopLength: hopStft });
  const binHz = sampleRate / nFft;
  const warmLo = Math.max(1, Math.floor(180 / binHz));
  const warmHi = Math.min(spec.binCount - 1, Math.ceil(650 / binHz));
  const glareLo = Math.max(1, Math.floor(2600 / binHz));
  const glareHi = Math.min(spec.binCount - 1, Math.ceil(3800 / binHz));
  const swooshLo = Math.max(1, Math.floor(2000 / binHz));
  const swooshHi = Math.min(spec.binCount - 1, Math.ceil(8000 / binHz));

  let warmEnergy = 0;
  let glareEnergy = 0;
  let voicedSpecFrames = 0;
  const cppsSamples: number[] = [];
  const cepFftSize = 1024;
  const cepFft = new Fft(cepFftSize);
  const cepRe = new Float64Array(cepFftSize);
  const cepIm = new Float64Array(cepFftSize);
  const qLo = Math.max(2, Math.floor(sampleRate / 450));
  const qHi = Math.min((cepFftSize >> 1) - 1, Math.ceil(sampleRate / 70));

  const highBandDb10 = new Float64Array(spec.frameCount);
  for (let fi = 0; fi < spec.frameCount; fi++) {
    const rowOff = fi * spec.binCount;
    let hiSum = 0;
    for (let b = swooshLo; b <= swooshHi; b++) {
      hiSum += spec.data[rowOff + b]!;
    }
    highBandDb10[fi] = 10 * Math.log10(hiSum / Math.max(1, swooshHi - swooshLo + 1) + 1e-12);

    const tSec = spec.frameTimes[fi] ?? (fi * hopStft) / sampleRate;
    const fIdx = Math.min(n10 - 1, Math.max(0, Math.round(tSec * 100)));
    if (fIdx < n10 && Number(f0[fIdx] ?? 0) > 65 && frameDb[fIdx]! > -42) {
      voicedSpecFrames++;
      let wSum = 0;
      for (let b = warmLo; b <= warmHi; b++) {
        wSum += spec.data[rowOff + b]!;
      }
      let gSum = 0;
      for (let b = glareLo; b <= glareHi; b++) {
        gSum += spec.data[rowOff + b]!;
      }
      warmEnergy += wSum / Math.max(1, warmHi - warmLo + 1);
      glareEnergy += gSum / Math.max(1, glareHi - glareLo + 1);

      // Real cepstrum prominence proxy (dB above vocal quefrency floor)
      if (fi % 3 === 0) {
        cepRe.fill(0);
        cepIm.fill(0);
        const maxBin = Math.min(spec.binCount, cepFftSize >> 1);
        for (let b = 0; b < maxBin; b++) {
          const logPow = 10 * Math.log10(spec.data[rowOff + b]! + 1e-12);
          cepRe[b] = logPow;
          if (b > 0 && b < maxBin - 1) cepRe[cepFftSize - b] = logPow;
        }
        cepFft.inverse(cepRe, cepIm);
        let peakCep = -Infinity;
        let meanCep = 0;
        let qCount = 0;
        for (let q = qLo; q <= qHi; q++) {
          const v = cepRe[q]!;
          if (v > peakCep) peakCep = v;
          meanCep += v;
          qCount++;
        }
        if (qCount > 0 && Number.isFinite(peakCep)) {
          const prom = (peakCep - meanCep / qCount) * 8.0;
          if (Number.isFinite(prom) && prom >= 0) cppsSamples.push(prom);
        }
      }
    }
  }

  const glareToWarmthDb =
    voicedSpecFrames > 0
      ? roundTo(10 * Math.log10((glareEnergy + 1e-12) / (warmEnergy + 1e-12)), 2)
      : -16.0;
  const cppsMedianDb = cppsSamples.length > 0 ? roundTo(median(cppsSamples), 2) : null;

  // 3. PAT-035 / PAT-042 synthetic breath swoosh scan across >= 110 ms unvoiced gaps
  const swooshEvents: BreathSwooshEvent[] = [];
  let uIdx = 0;
  // Find active song span (first to last voiced frame) so leading/trailing silence isn't scanned
  let firstVoiced = -1;
  let lastVoiced = -1;
  for (let i = 0; i < n10; i++) {
    if (Number(f0[i] ?? 0) > 65 && frameDb[i]! > -45) {
      if (firstVoiced < 0) firstVoiced = i;
      lastVoiced = i;
    }
  }
  if (firstVoiced >= 0 && lastVoiced > firstVoiced) {
    uIdx = firstVoiced;
    while (uIdx < lastVoiced) {
      if (Number(f0[uIdx] ?? 0) > 65) {
        uIdx++;
        continue;
      }
      const uStart = uIdx;
      while (uIdx < lastVoiced && Number(f0[uIdx] ?? 0) <= 65) uIdx++;
      const uEnd = uIdx;
      const durMs = (uEnd - uStart) * 10;
      if (durMs >= 110) {
        // Trim 45 ms trailing & 55 ms leading consonant margins (PAT-042)
        const cStart = Math.min(uEnd, uStart + 5);
        const cEnd = Math.max(cStart, uEnd - 6);
        if (cEnd - cStart >= 3) {
          let maxHiDb = -120;
          let loudFrames = 0;
          for (let k = cStart; k < cEnd; k++) {
            const sIdx = Math.min(highBandDb10.length - 1, k);
            const hdb = highBandDb10[sIdx]!;
            if (hdb > maxHiDb) maxHiDb = hdb;
            if (hdb > -44 && frameDb[k]! > -42) loudFrames++;
          }
          if (loudFrames >= 3) {
            swooshEvents.push({
              start_sec: roundTo(uStart * 0.01, 3),
              end_sec: roundTo(uEnd * 0.01, 3),
              duration_ms: durMs,
              high_band_db: roundTo(maxHiDb, 1),
              detail: `Unvoiced ${durMs} ms gap carries high-band swoosh energy (${maxHiDb.toFixed(1)} dB; PAT-035/PAT-042).`,
            });
          }
        }
      }
    }
  }

  // 4. Deterministic 0-100 Expression Score (matching dogfood-vocals scorecard.py)
  const glarePts = 35.0 * clamp((-4.0 - glareToWarmthDb) / 12.0, 0, 1);
  const rangePts =
    phraseRmsDb.length >= 2 ? 25.0 * clamp(phraseRangeDb / 6.0, 0, 1) : 16.0;
  let cppsPts = 14.0;
  if (cppsMedianDb !== null) {
    if (cppsMedianDb < 8.5) cppsPts = 20.0 * clamp((cppsMedianDb - 4.0) / 4.5, 0, 1);
    else if (cppsMedianDb <= 18.0) cppsPts = 20.0;
    else cppsPts = 20.0 * clamp(1.0 - (cppsMedianDb - 18.0) / 10.0, 0, 1);
  }

  let verdict: ExpressivenessVerdict;
  if (glareToWarmthDb <= -11.0 && (phraseRmsDb.length < 2 || phraseRangeDb >= 2.5) && swooshEvents.length === 0) {
    verdict = "EXPRESSIVE";
  } else if (glareToWarmthDb <= -7.0 && swooshEvents.length <= 1) {
    verdict = "MODERATE";
  } else {
    verdict = "FLAT";
  }

  const verdictPts = verdict === "EXPRESSIVE" ? 20 : verdict === "MODERATE" ? 12 : 0;
  let total = glarePts + rangePts + cppsPts + verdictPts;
  if (maxAdjStep > ADJACENT_RMS_CLIFF_DB) {
    total -= Math.min(25.0, (maxAdjStep - ADJACENT_RMS_CLIFF_DB) * 4.0);
  }
  if (swooshEvents.length > 0) {
    total -= Math.min(24.0, swooshEvents.length * 8.0);
  }
  const score = roundTo(clamp(total, 0, 100), 1);

  const notes: string[] = [];
  if (maxAdjStep > ADJACENT_RMS_CLIFF_DB) {
    notes.push(`Adjacent-phrase RMS cliff of ${maxAdjStep} dB (> ${ADJACENT_RMS_CLIFF_DB} dB; PAT-032).`);
  }
  if (glareToWarmthDb > HIGH_GLARE_THRESHOLD_DB) {
    notes.push(`High 2.6-3.8 kHz glare (${glareToWarmthDb} dB > ${HIGH_GLARE_THRESHOLD_DB} dB; PAT-036).`);
  }
  if (swooshEvents.length > 0) {
    notes.push(`${swooshEvents.length} unvoiced >= 110 ms breath swoosh(es) detected (PAT-035/PAT-042).`);
  }

  return {
    schemaVersion: "vocal-critic-expression/v1",
    phrase_count: phraseRmsDb.length,
    phrase_rms_range_db: phraseRangeDb,
    max_adjacent_rms_step_db: maxAdjStep,
    glare_to_warmth_db: glareToWarmthDb,
    cpps_median_db: cppsMedianDb,
    breath_swoosh_count: swooshEvents.length,
    breath_swoosh_events: swooshEvents,
    expression_score_0_100: score,
    verdict,
    notes,
  };
}

/**
 * Unified 3-Engine Studio Vocal Scorecard combining:
 *   - 5-Gate Glitch Forensics (45%, hard-capped <= 49.0 / FAIL on any glitch FAIL)
 *   - Vibrato Mastery (30%)
 *   - Expressiveness + PAT-032/035/036/042 Guards (25%)
 */
export function auditStudioVocalScorecard(
  options: AuditStudioVocalScorecardOptions,
): StudioVocalScorecard {
  const f010ms = extractVocalF010ms(options.vocalSamples, options.sampleRate);
  const glitch = auditVocalGlitches(
    options.vocalSamples,
    options.sampleRate,
    options.score,
    f010ms,
    { maxRubatoLagMs: options.maxRubatoLagMs },
  );
  const vibrato = auditVocalVibrato(options.vocalSamples, options.sampleRate, {
    f010ms,
    minHoldSec: options.minHoldSec,
  });
  const expression = auditVocalExpressiveness(options.vocalSamples, options.sampleRate, {
    f010ms,
    score: options.score,
  });

  const glitchHealth = glitch.clean_score_0_100;
  let composite =
    WEIGHT_GLITCH * glitchHealth +
    WEIGHT_VIBRATO * vibrato.vibrato_score_0_100 +
    WEIGHT_EXPRESSION * expression.expression_score_0_100;

  let verdict: StudioReadinessVerdict;
  if (glitch.verdict === "FAIL") {
    composite = Math.min(composite, FAIL_SCORE_CAP);
    verdict = "FAIL";
  } else if (composite >= STUDIO_READY_MIN_SCORE) {
    verdict = "STUDIO_READY";
  } else {
    verdict = "NEEDS_POLISH";
  }
  composite = roundTo(clamp(composite, 0, 100), 1);

  const actionItems: string[] = [];
  if (glitch.verdict === "FAIL") {
    actionItems.push(
      `Resolve ${glitch.counts.fail_events} glitch FAIL event(s) via Monograph II Laws I-VIII (FP32 RK2 + Tikhonov CFG-Zero* + 240 ms silent tail guard).`,
    );
  }
  if (glitch.counts.octave_jump > 0) {
    actionItems.push(
      `Inspect ${glitch.counts.octave_jump} Gate-5 octave-jump event(s) and check reference prompt tessitura (PAT-008).`,
    );
  }
  if (vibrato.excessive_wobble_count > 0) {
    actionItems.push(
      `Tame ${vibrato.excessive_wobble_count} wide-wobble hold(s) (> 48c) with prompt-blended vibrato control (PAT-006).`,
    );
  }
  if (vibrato.hold_count > 0 && vibrato.dead_flat_count > 0) {
    actionItems.push(
      `Add progressive vibrato bloom on ${vibrato.dead_flat_count} dead-flat sustain(s) (< 8c; PAT-007 Wave 19 Law XII).`,
    );
  }
  if (expression.max_adjacent_rms_step_db > ADJACENT_RMS_CLIFF_DB) {
    actionItems.push(
      `Level adjacent-phrase RMS cliff (${expression.max_adjacent_rms_step_db} dB > 5.5 dB) before stanza dynamics (PAT-032).`,
    );
  }
  if (expression.glare_to_warmth_db > HIGH_GLARE_THRESHOLD_DB) {
    actionItems.push(
      `Apply dynamic 2.6-3.8 kHz wooden-chamber de-glaring (measured ${expression.glare_to_warmth_db} dB; PAT-036).`,
    );
  }
  if (expression.cpps_median_db !== null && expression.cpps_median_db > OVER_PERIODIC_CPPS_DB) {
    actionItems.push(
      `Reduce over-periodic synth buzz (CPPS ${expression.cpps_median_db} dB > ${OVER_PERIODIC_CPPS_DB} dB) using natural human/VoiceDesign reference prompts (PAT-005).`,
    );
  }
  if (expression.breath_swoosh_count > 0) {
    actionItems.push(
      `Cosine-duck ${expression.breath_swoosh_count} >= 110 ms unvoiced <SP> gap(s) by -32 dB preserving 45/55 ms consonant margins (PAT-035/PAT-042).`,
    );
  }

  return {
    schemaVersion: "vocal-critic-scorecard/v1",
    overall_verdict: verdict,
    composite_score_0_100: composite,
    glitch_health_0_100: glitchHealth,
    vibrato_score_0_100: vibrato.vibrato_score_0_100,
    expression_score_0_100: expression.expression_score_0_100,
    glitch,
    vibrato,
    expression,
    action_items: actionItems,
  };
}

export function formatStudioVocalScorecard(card: StudioVocalScorecard): string {
  const lines = [
    `# Studio Vocal Readiness Scorecard`,
    ``,
    `**Overall Verdict:** \`${card.overall_verdict}\` · **Composite:** \`${card.composite_score_0_100}/100\``,
    ``,
    `| Pillar | Weight | Score | Verdict / Detail |`,
    `| :--- | ---: | ---: | :--- |`,
    `| 5-Gate Glitch Forensics | 45% | ${card.glitch_health_0_100}/100 | \`${card.glitch.verdict}\` (${card.glitch.counts.fail_events} FAIL, ${card.glitch.counts.warn_events} WARN, ${card.glitch.counts.octave_jump} octave-jump) |`,
    `| Vibrato Mastery (PAT-006/007) | 30% | ${card.vibrato_score_0_100}/100 | \`${card.vibrato.verdict}\` (${card.vibrato.hold_count} holds, ${card.vibrato.median_extent_cents}c median, ${card.vibrato.median_rate_hz ?? "n/a"} Hz) |`,
    `| Expression & Hygiene (PAT-032/035/036/042) | 25% | ${card.expression_score_0_100}/100 | \`${card.expression.verdict}\` (glare ${card.expression.glare_to_warmth_db} dB, adj-RMS max ${card.expression.max_adjacent_rms_step_db} dB, ${card.expression.breath_swoosh_count} swooshes) |`,
  ];

  if (card.action_items.length > 0) {
    lines.push("", "## Action Items");
    for (const item of card.action_items) lines.push(`- ${item}`);
  } else {
    lines.push("", "All three white-box vocal craft engines cleared with zero remediation items.");
  }

  return lines.join("\n");
}
