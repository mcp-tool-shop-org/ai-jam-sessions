import { describe, it, expect } from "vitest";
import { TUNINGS, midiToFreq, computeTuningTable, analyzeInterval } from "./synth.js";
import { velocityLowpassHz, PIANO_COMPRESSOR } from "./piano-timbre.js";

describe("Cockpit scientific tuning systems & interval auditing (synth.ts)", () => {
  const ALL_TUNING_IDS = Object.keys(TUNINGS) as Array<keyof typeof TUNINGS>;

  it("defines all 7 tuning systems with 12 chromatic cent offsets anchored at C = 0", () => {
    expect(ALL_TUNING_IDS.length).toBe(7);
    for (const id of ALL_TUNING_IDS) {
      const sys = TUNINGS[id];
      expect(sys.cents).toHaveLength(12);
      expect(sys.cents[0]).toBe(0);
    }
  });

  it("anchors MIDI 69 (A4) exactly to refPitch across A4 = 392..494 Hz in every tuning system", () => {
    for (const refPitch of [392, 415, 432, 440, 442, 466, 494]) {
      for (const id of ALL_TUNING_IDS) {
        const sys = TUNINGS[id];
        expect(midiToFreq(69, sys, refPitch)).toBeCloseTo(refPitch, 6);
        expect(midiToFreq(81, sys, refPitch)).toBeCloseTo(refPitch * 2, 5);
        expect(midiToFreq(57, sys, refPitch)).toBeCloseTo(refPitch / 2, 6);
      }
    }
  });

  it("computes octave-4 tuning tables and beat-frequency interval analyses accurately", () => {
    const equalTable = computeTuningTable(TUNINGS.equal, 440);
    expect(equalTable).toHaveLength(12);
    // A4 (index 9 in C4..B4) is 440 Hz
    expect(equalTable[9].hz).toBeCloseTo(440, 5);
    // Octave ratio doubling holds between C4 (60) and C5 (72)
    expect(midiToFreq(72, TUNINGS.equal, 440) / equalTable[0].hz).toBeCloseTo(2.0, 6);

    // Pure 3:2 fifth in Just/Pythagorean vs tempered fifth in 12-TET
    const equalFifth = analyzeInterval(60, 67, TUNINGS.equal, 440);
    const pythFifth = analyzeInterval(60, 67, TUNINGS.pythagorean, 440);
    expect(equalFifth.intervalCents).toBeCloseTo(700, 4);
    expect(pythFifth.intervalCents).toBeCloseTo(701.955, 1);
    expect(pythFifth.deviationCents).toBeCloseTo(0, 1);
    expect(pythFifth.beatFrequency).toBeCloseTo(0, 2);

    // Exact octave (12 semitones) and 2-octave (24 semitones) folding
    const oneOct = analyzeInterval(60, 72, TUNINGS.equal, 440);
    const twoOct = analyzeInterval(60, 84, TUNINGS.equal, 440);
    expect(oneOct.intervalCents).toBeCloseTo(1200, 4);
    expect(twoOct.intervalName).toBe("2 Octaves");
  });
});

describe("Cockpit piano timbre velocity lowpass curve (piano-timbre.ts)", () => {
  it("scales cutoff monotonically with velocity and clamps within [1400, 7200] Hz", () => {
    expect(PIANO_COMPRESSOR.ratio).toBeGreaterThan(1);
    const softLow = velocityLowpassHz(36, 0.1);
    const mid = velocityLowpassHz(60, 0.5);
    const loudHigh = velocityLowpassHz(84, 1.0);
    expect(softLow).toBeGreaterThanOrEqual(1400);
    expect(mid).toBeGreaterThan(softLow);
    expect(loudHigh).toBeGreaterThan(mid);
    expect(loudHigh).toBeLessThanOrEqual(7200);
    // Out-of-bounds velocity inputs clamp safely
    expect(velocityLowpassHz(60, -5)).toBe(velocityLowpassHz(60, 0));
    expect(velocityLowpassHz(60, 5)).toBe(velocityLowpassHz(60, 1));
  });
});
