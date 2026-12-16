import { describe, expect, it } from "vitest";
import {
  auditVocalPerformance,
  auditVocalScorePreflight,
  detectKeyModeFromText,
  formatVocalCriticReport,
  formatVocalPreflightReport,
  parseChordPitchClasses,
  scoreFivePillars,
  type VocalScoreInput,
} from "./vocal-critic.js";

function synthSungVocal(
  notes: Array<[number, number, number]>,
  totalSec: number,
  sampleRate = 44100,
  detuneCents = 0,
  vibCents = 34,
): Float64Array {
  const nTot = Math.round(totalSec * sampleRate);
  const out = new Float64Array(nTot);
  // Deterministic LCG PRNG for high-passed >10 kHz breath air
  let seed = 424242;
  const nextRand = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 0xffffffff - 0.5;
  };

  for (const [st, dur, midi] of notes) {
    const ia = Math.round(st * sampleRate);
    const ib = Math.min(nTot, ia + Math.round(dur * sampleRate));
    if (ib <= ia) continue;
    const len = ib - ia;
    const f0 = 440 * Math.pow(2, ((midi - 69) * 100 + detuneCents) / 1200);
    const phases = new Float64Array(len);
    let ph = 0;
    for (let i = 0; i < len; i++) {
      const t = i / sampleRate;
      const scoop = dur >= 0.5 ? -140 * Math.exp(-t / 0.055) : 0;
      const vibEnv = Math.max(0, Math.min(1, (t - 0.14) / 0.16));
      const instF = f0 * Math.pow(2, (scoop + vibCents * vibEnv * Math.sin(2 * Math.PI * 5.4 * t)) / 1200);
      ph += (2 * Math.PI * instF) / sampleRate;
      phases[i] = ph;
    }

    const sig = new Float64Array(len);
    let maxAbs = 1e-6;
    for (let k = 1; k <= 24; k++) {
      const fk = k * f0;
      if (fk > 7500) break;
      const amp = (1 / Math.pow(k, 1.15)) * (1 + 0.8 * Math.exp(-Math.pow((fk - 2700) / 650, 2)));
      for (let i = 0; i < len; i++) {
        sig[i]! += amp * Math.sin(k * phases[i]!);
      }
    }
    for (let i = 0; i < len; i++) {
      const a = Math.abs(sig[i]!);
      if (a > maxAbs) maxAbs = a;
    }

    let prev1 = 0;
    let prev2 = 0;
    for (let i = 0; i < len; i++) {
      const t = i / sampleRate;
      const tRem = (len - 1 - i) / sampleRate;
      const env = Math.min(1, t / 0.025) * Math.min(1, (tRem + 1e-6) / 0.035);
      const r = nextRand();
      const hiAir = (r - 2 * prev1 + prev2) * 0.035;
      prev2 = prev1;
      prev1 = r;
      out[ia + i]! += (sig[i]! / maxAbs + hiAir) * env * 0.48;
    }
  }
  return out;
}

function synthChordBacking(
  chords: Array<[number, number, number[]]>,
  totalSec: number,
  sampleRate = 44100,
): Float64Array {
  const nTot = Math.round(totalSec * sampleRate);
  const out = new Float64Array(nTot);
  for (const [st, dur, midis] of chords) {
    const ia = Math.round(st * sampleRate);
    const ib = Math.min(nTot, ia + Math.round(dur * sampleRate));
    if (ib <= ia) continue;
    for (let i = ia; i < ib; i++) {
      const t = (i - ia) / sampleRate;
      const env = Math.min(1, t / 0.02) * Math.exp(-t / Math.max(0.8, dur * 0.9));
      let s = 0;
      for (const m of midis) {
        const f = 440 * Math.pow(2, (m - 69) / 12);
        s += 0.22 * Math.sin(2 * Math.PI * f * t) + 0.08 * Math.sin(4 * Math.PI * f * t);
      }
      out[i]! += s * env;
    }
  }
  return out;
}

describe("vocal-critic — 5-pillar Eyes + Ears Vocal Craft Critic", () => {
  it("detects Major vs Minor/Blues harmonic center accurately", () => {
    expect(detectKeyModeFromText("F Major / D minor")).toBe("major");
    expect(detectKeyModeFromText("Dm9 -> Gm9 -> C13 -> Fmaj9")).toBe("minor_blues");
    expect(detectKeyModeFromText("Fm9 -> Bbm7 -> Eb13 -> Abmaj9")).toBe("minor_blues");
    expect(detectKeyModeFromText("Bbmaj9 Gospel Ballad")).toBe("major");
  });

  it("passes breathing bimodal score preflight and fails cramped clashing duet", () => {
    const goodScore: VocalScoreInput = {
      title: "Breathing Soul Standard",
      key: "Dm9 -> Gm9 -> C13 -> Fmaj9",
      total_sec: 14,
      phrases: [
        {
          pid: "V1",
          singer: "solomon",
          role: "solo",
          start_sec: 1.0,
          end_sec: 5.5,
          sembridge_notes: [
            { text: "stay", pitch: 60, duration: 1.25, note_type: 2 },
            { text: "where", pitch: 58, duration: 0.275, note_type: 2 },
            { text: "the", pitch: 55, duration: 0.25, note_type: 2 },
            { text: "warm", pitch: 62, duration: 0.95, note_type: 2 },
            { text: "light", pitch: 60, duration: 0.425, note_type: 2 },
            { text: "falls", pitch: 55, duration: 1.35, note_type: 2 },
          ],
        },
        {
          pid: "V2",
          singer: "celeste",
          role: "solo",
          start_sec: 7.0,
          end_sec: 11.4,
          sembridge_notes: [
            { text: "hold", pitch: 60, duration: 0.95, note_type: 2 },
            { text: "on", pitch: 63, duration: 1.05, note_type: 2 },
            { text: "through", pitch: 61, duration: 0.275, note_type: 2 },
            { text: "the", pitch: 63, duration: 0.25, note_type: 2 },
            { text: "night", pitch: 65, duration: 1.45, note_type: 2 },
          ],
        },
      ],
    };

    const goodRep = auditVocalScorePreflight(goodScore);
    expect(goodRep.verdict).toBe("PASS");
    expect(goodRep.keyMode).toBe("minor_blues");
    expect(goodRep.score_0_100).toBeGreaterThanOrEqual(95);
    expect(formatVocalPreflightReport(goodRep)).toContain("PASS");

    const crampedNotes = Array.from({ length: 11 }, (_, i) => ({
      text: `w${i}`,
      pitch: 60 + (i % 3),
      duration: 0.35,
      note_type: 2,
    }));
    const clashHarm = Array.from({ length: 11 }, (_, i) => ({
      text: `w${i}`,
      pitch: 61 + (i % 3),
      duration: 0.35,
      note_type: 2,
    }));
    const badRep = auditVocalScorePreflight({
      title: "Cramped Clashing Duet",
      key: "F Major",
      total_sec: 10,
      phrases: [
        { pid: "P1", singer: "celeste", role: "harmony_lead", start_sec: 0.5, end_sec: 4.35, sembridge_notes: crampedNotes },
        { pid: "P1_h", singer: "solomon", role: "harmony_support", harmony_of: "P1", start_sec: 0.5, end_sec: 4.35, sembridge_notes: clashHarm },
      ],
    });
    const codes = new Set(badRep.issues.map((i) => i.code));
    expect(badRep.verdict).toBe("FAIL");
    expect(badRep.keyMode).toBe("major");
    expect(codes.has("CRAMPED_SYLLABLE_DENSITY")).toBe(true);
    expect(codes.has("MONOTONE_RHYTHM")).toBe(true);
    expect(codes.has("HARMONY_INTERVAL_CLASH")).toBe(true);
  });

  it("never hides -75c flat Major singing behind bias-subtracted NARPA and emits SVG", () => {
    const notes: Array<[number, number, number]> = [
      [0.5, 0.2, 57],
      [0.72, 1.1, 60],
      [1.86, 0.19, 62],
      [2.08, 0.19, 60],
      [2.3, 1.15, 62],
      [3.5, 0.19, 64],
      [3.72, 1.35, 65],
    ];
    const score: VocalScoreInput = {
      title: "F Major Intonation Test",
      key: "F Major",
      total_sec: 6.0,
      phrases: [
        {
          pid: "P1",
          singer: "solomon",
          role: "solo",
          start_sec: 0.5,
          end_sec: 5.07,
          sembridge_notes: [
            { text: "oh", pitch: 57, duration: 0.2, note_type: 2 },
            { text: "warm", pitch: 60, duration: 1.1, note_type: 2 },
            { text: "the", pitch: 62, duration: 0.19, note_type: 2 },
            { text: "bright", pitch: 60, duration: 0.19, note_type: 2 },
            { text: "sun", pitch: 62, duration: 1.15, note_type: 2 },
            { text: "shines", pitch: 64, duration: 0.19, note_type: 2 },
            { text: "now", pitch: 65, duration: 1.35, note_type: 2 },
          ],
        },
      ],
    };

    const sr = 44100;
    const backing = synthChordBacking([[0, 6.0, [41, 45, 48, 53, 57, 60]]], 6.0, sr);
    const vocGood = synthSungVocal(notes, 6.0, sr, 0, 34);
    const vocFlat = synthSungVocal(notes, 6.0, sr, -75, 34);

    const repGood = auditVocalPerformance({
      vocalSamples: vocGood,
      sampleRate: sr,
      backingSamples: backing,
      score,
      includeSvg: true,
    });
    const repFlat = auditVocalPerformance({
      vocalSamples: vocFlat,
      sampleRate: sr,
      backingSamples: backing,
      score,
      includeSvg: false,
    });

    expect(Math.abs(repGood.metrics.abs_median_c)).toBeLessThan(15);
    expect(repGood.metrics.abs_arpa_25c).toBeGreaterThanOrEqual(85);
    expect(repGood.verdict).toBe("PASS");
    expect(repGood.svg).toContain("<polyline");
    expect(formatVocalCriticReport(repGood, "/tmp/test.svg")).toContain("PASS");

    expect(repFlat.metrics.abs_median_c).toBeLessThan(-55);
    expect(repFlat.flags).toContain("MAJOR_OUT_OF_TUNE");
    expect(repFlat.verdict).toBe("FAIL");
    expect(repFlat.score_0_100).toBeLessThan(repGood.score_0_100 - 20);
  });

  it("integrates optional local Apache-2.0 Ear + CLAP + Vision Eye pillars and veto flags", () => {
    const cleanPhysics = {
      plateau_frac: 0.72,
      vibrato_ribbon_std_c: 24.0,
      ekg_spike_rate: 1.1,
      mean_syl_per_phrase: 7.2,
      abs_median_c: -12.0,
      abs_mae_c: 22.0,
      abs_sour_gt55c: 5.0,
      interval_corr: 0.96,
      air_db: -19.0,
      sfm_2_7k: 0.03,
      crest_db: 9.0,
    };

    const ok = scoreFivePillars({
      physics: cleanPhysics,
      keyMode: "minor_blues",
      assembledPerPct: 1.0,
      ear: { available: true, pair_logodds: 0.08, q_natural: 1.25, q_clean: -0.9 },
      clap: { available: true, zs_voc: -0.22 },
      eye: { available: true, parsed: true, overall: 5.5 },
    });
    expect(ok.verdict).toBe("PASS");
    expect(ok.score_0_100).toBeGreaterThanOrEqual(80);
    expect(ok.flags).toEqual([]);

    const met = scoreFivePillars({
      physics: cleanPhysics,
      keyMode: "minor_blues",
      assembledPerPct: 1.0,
      ear: { available: true, pair_logodds: -0.06, q_natural: -0.1, q_clean: -1.94 },
      clap: { available: true, zs_voc: -0.45 },
      eye: { available: true, parsed: true, overall: 3.0 },
    });
    expect(met.verdict).toBe("FAIL");
    expect(met.flags).toContain("METALLIC_ARTIFACT");
    expect(met.flags).toContain("EAR_ROBOTIC_OR_WEAK");
    expect(met.score_0_100).toBeLessThan(55);
  });

  it("catches sustained chord-melody minor-2nd clashes in preflight and passes clean Dm9", () => {
    const clashing: VocalScoreInput = {
      title: "Chord Clash Regression",
      key: "F Major",
      total_sec: 8,
      chords: [
        { start_sec: 0, end_sec: 4, name: "Bbm6" },
        { start_sec: 4, end_sec: 8, name: "Fmaj9" },
      ],
      phrases: [
        {
          pid: "BR_2",
          singer: "celeste",
          role: "solo",
          start_sec: 4.0,
          end_sec: 7.6,
          sembridge_notes: [
            { text: "through", pitch: 58, duration: 0.28, note_type: 2 },
            { text: "rain", pitch: 61, duration: 1.15, note_type: 2 },
            { text: "and", pitch: 60, duration: 0.25, note_type: 2 },
            { text: "heavy", pitch: 61, duration: 0.5, note_type: 2 },
            { text: "stone", pitch: 57, duration: 1.42, note_type: 2 },
          ],
        },
      ],
    };
    const bad = auditVocalScorePreflight(clashing);
    expect(bad.verdict).toBe("FAIL");
    expect(bad.metrics.severe_chord_clashes).toBeGreaterThanOrEqual(2);
    expect(bad.issues.some((i) => i.code === "CHORD_MELODY_CLASH" && i.severity === "FAIL")).toBe(true);

    const clean: VocalScoreInput = {
      title: "Clean Dm9 Soul",
      key: "Dm9 -> Gm9 -> C13 -> Fmaj9",
      total_sec: 8,
      chords: [
        { start_sec: 0, end_sec: 4, name: "Dm9" },
        { start_sec: 4, end_sec: 8, name: "Gm9" },
      ],
      phrases: [
        {
          pid: "V1",
          singer: "solomon",
          role: "solo",
          start_sec: 0.9,
          end_sec: 5.28,
          sembridge_notes: [
            { text: "fog", pitch: 53, duration: 0.95, note_type: 2 },
            { text: "rolls", pitch: 55, duration: 0.28, note_type: 2 },
            { text: "on", pitch: 57, duration: 0.25, note_type: 2 },
            { text: "the", pitch: 60, duration: 0.25, note_type: 2 },
            { text: "wharf", pitch: 57, duration: 1.4, note_type: 2 },
            { text: "tonight", pitch: 58, duration: 1.25, note_type: 2 },
          ],
        },
      ],
    };
    const ok = auditVocalScorePreflight(clean);
    expect(ok.verdict).toBe("PASS");
    expect(ok.metrics.chord_clashes).toBe(0);
    expect(ok.metrics.severe_chord_clashes).toBe(0);
  });

  it("catches cancelled Major MAE, derailed melody, siren vibrato, chord clash, and pairwise loss", () => {
    const base = {
      plateau_frac: 0.72,
      vibrato_ribbon_std_c: 24.0,
      ekg_spike_rate: 1.1,
      mean_syl_per_phrase: 6.0,
      abs_median_c: -2.0,
      abs_mae_c: 18.0,
      abs_sour_gt55c: 4.0,
      interval_corr: 0.97,
      air_db: -19.0,
      sfm_2_7k: 0.03,
      crest_db: 9.0,
      broken_phrase_count: 0,
    };

    const majMae = scoreFivePillars({ physics: { ...base, abs_mae_c: 41.0 }, keyMode: "major" });
    expect(majMae.verdict).toBe("FAIL");
    expect(majMae.flags).toContain("MAJOR_OUT_OF_TUNE");
    expect(majMae.score_0_100).toBeLessThanOrEqual(59.9);

    const derailed = scoreFivePillars({ physics: { ...base, interval_corr: 0.37 }, keyMode: "minor_blues" });
    expect(derailed.verdict).toBe("FAIL");
    expect(derailed.flags).toContain("MELODY_DERAILED");
    expect(derailed.score_0_100).toBeLessThanOrEqual(59.9);

    const siren = scoreFivePillars({ physics: { ...base, vibrato_ribbon_std_c: 45.5 }, keyMode: "minor_blues" });
    expect(siren.verdict).toBe("FAIL");
    expect(siren.flags).toContain("SIREN_VIBRATO");
    expect(siren.score_0_100).toBeLessThanOrEqual(59.9);

    const clash = scoreFivePillars({ physics: base, keyMode: "major", severeChordClashes: 2 });
    expect(clash.verdict).toBe("FAIL");
    expect(clash.flags).toContain("HARMONIC_CLASH");
    expect(clash.score_0_100).toBeLessThanOrEqual(59.9);

    const pairLoss = scoreFivePillars({
      physics: base,
      keyMode: "minor_blues",
      ear: { available: true, pair_logodds: -0.094, q_natural: 1.25, q_clean: -0.56 },
    });
    expect(pairLoss.flags).toContain("EAR_ROBOTIC_OR_WEAK");
  });

  it("parses all jazz chord qualities, alterations, slash basses, explicit pitches, and passing rubs", () => {
    expect([...parseChordPitchClasses("Bdim7").pcs].sort((a, b) => a - b)).toEqual([2, 5, 8, 11]);
    expect([...parseChordPitchClasses("Em7b5").pcs].sort((a, b) => a - b)).toEqual([2, 4, 7, 10]);
    expect([...parseChordPitchClasses("C13sus4").pcs].sort((a, b) => a - b)).toEqual([0, 2, 5, 7, 9, 10]);
    expect([...parseChordPitchClasses("C13b9").pcs].sort((a, b) => a - b)).toEqual([0, 1, 4, 7, 9, 10]);
    expect([...parseChordPitchClasses("D7#9").pcs].sort((a, b) => a - b)).toEqual([0, 2, 5, 6, 9]);
    expect([...parseChordPitchClasses("Fmaj9#11").pcs].sort((a, b) => a - b)).toEqual([0, 4, 5, 7, 9, 11]);
    expect([...parseChordPitchClasses("G7b13").pcs].sort((a, b) => a - b)).toEqual([2, 3, 5, 7, 11]);
    expect([...parseChordPitchClasses("C7b5").pcs].sort((a, b) => a - b)).toEqual([0, 4, 6, 10]);
    expect([...parseChordPitchClasses("Am11").pcs].sort((a, b) => a - b)).toEqual([0, 2, 4, 7, 9, 11]);
    expect([...parseChordPitchClasses("Dm9/F").pcs].sort((a, b) => a - b)).toEqual([0, 2, 4, 5, 9]);
    expect([...parseChordPitchClasses("Bbm6").pcs].sort((a, b) => a - b)).toEqual([1, 5, 7, 10]);
    expect([...parseChordPitchClasses("C6").pcs].sort((a, b) => a - b)).toEqual([0, 4, 7, 9]);
    expect([...parseChordPitchClasses("Bdim").pcs].sort((a, b) => a - b)).toEqual([2, 5, 11]);
    expect([...parseChordPitchClasses({ start_sec: 0, pitches: [48, 52, 55] }).pcs].sort((a, b) => a - b)).toEqual([0, 4, 7]);
    expect(parseChordPitchClasses("not-a-chord").pcs.size).toBe(0);

    // Brief (<0.45s) single passing chord rub produces WARN (not FAIL)
    const passingRub: VocalScoreInput = {
      title: "Passing Rub Test",
      key: "Dm9",
      total_sec: 7,
      chords: [{ start_sec: 0, end_sec: 7, name: "Dm9" }],
      phrases: [
        {
          pid: "P1",
          singer: "solomon",
          role: "solo",
          start_sec: 0.5,
          end_sec: 4.5,
          sembridge_notes: [
            { text: "soft", pitch: 53, duration: 1.0, note_type: 2 },
            { text: "step", pitch: 58, duration: 0.25, note_type: 2 }, // brief Bb3 rub against A in Dm9
            { text: "home", pitch: 57, duration: 1.35, note_type: 2 },
            { text: "now", pitch: 53, duration: 1.4, note_type: 2 },
          ],
        },
      ],
    };
    const repWarn = auditVocalScorePreflight(passingRub);
    expect(repWarn.verdict).toBe("WARN");
    expect(repWarn.issues.some((i) => i.code === "CHORD_MELODY_CLASH" && i.severity === "WARN")).toBe(true);
    expect(formatVocalPreflightReport(repWarn)).toContain("Chord-melody clashes: 1 (0 sustained)");
  });
});
