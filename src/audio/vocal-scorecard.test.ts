import { describe, expect, it } from "vitest";
import { auditVocalGlitches, type VocalScoreInput } from "./vocal-critic.js";
import {
  auditStudioVocalScorecard,
  auditVocalExpressiveness,
  auditVocalVibrato,
  formatStudioVocalScorecard,
} from "./vocal-scorecard.js";

function synthControlledVocal(params: {
  notes: Array<{ start: number; dur: number; midi: number; gain?: number }>;
  totalSec: number;
  sr?: number;
  vibRateHz?: number;
  vibCents?: number;
  delayedBloom?: boolean;
  glareBoost?: number;
  swooshSpan?: [number, number];
}): Float64Array {
  const sr = params.sr ?? 44100;
  const nTot = Math.round(params.totalSec * sr);
  const out = new Float64Array(nTot);
  const vibRate = params.vibRateHz ?? 5.6;
  const vibCents = params.vibCents ?? 28;
  const delayed = params.delayedBloom ?? true;
  const glareBoost = params.glareBoost ?? 0;

  for (const nt of params.notes) {
    const ia = Math.round(nt.start * sr);
    const ib = Math.min(nTot, ia + Math.round(nt.dur * sr));
    if (ib <= ia) continue;
    const len = ib - ia;
    const f0 = 440 * Math.pow(2, (nt.midi - 69) / 12);
    const gain = nt.gain ?? 0.45;
    let ph = 0;

    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const frac = i / Math.max(1, len - 1);
      const vibEnv = delayed ? Math.max(0, Math.min(1, (frac - 0.28) / 0.25)) : 1.0;
      const instF = f0 * Math.pow(2, (vibCents * vibEnv * Math.sin(2 * Math.PI * vibRate * t)) / 1200);
      ph += (2 * Math.PI * instF) / sr;

      let s = 0;
      for (let k = 1; k <= 18; k++) {
        const fk = k * f0;
        if (fk > 6500) break;
        const warmth = fk <= 650 ? 1.5 : 1.0;
        const glare = fk >= 2600 && fk <= 3800 ? 1.0 + glareBoost : 1.0;
        s += (warmth * glare * Math.sin(k * ph)) / Math.pow(k, 1.35);
      }
      const env = Math.min(1, t / 0.03) * Math.min(1, (nt.dur - t) / 0.04);
      out[ia + i]! += s * env * gain * 0.42;
    }
  }

  if (params.swooshSpan) {
    const [sa, sb] = params.swooshSpan;
    const ia = Math.max(0, Math.round(sa * sr));
    const ib = Math.min(nTot, Math.round(sb * sr));
    let seed = 1337;
    let prev = 0;
    for (let i = ia; i < ib; i++) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      const white = seed / 0xffffffff - 0.5;
      // High-pass emphasis into 2-8 kHz breath swoosh band
      const hp = white - 0.85 * prev;
      prev = white;
      const u = (i - ia) / Math.max(1, ib - ia - 1);
      const win = Math.sin(Math.PI * u);
      out[i]! += hp * win * 0.14;
    }
  }

  return out;
}

describe("vocal-scorecard — 3-Engine Studio Vocal Scorecard (dogfood-vocals v0.3.0)", () => {
  it("recognizes controlled delayed-bloom vibrato vs dead-flat and excessive wobble", () => {
    const sr = 44100;
    const bloomAudio = synthControlledVocal({
      notes: [
        { start: 0.2, dur: 1.4, midi: 60 },
        { start: 2.0, dur: 1.4, midi: 62 },
      ],
      totalSec: 3.8,
      sr,
      vibRateHz: 5.5,
      vibCents: 26,
      delayedBloom: true,
    });
    const bloom = auditVocalVibrato(bloomAudio, sr);
    expect(bloom.hold_count).toBe(2);
    expect(bloom.verdict).toBe("CONTROLLED_BLOOM");
    expect(bloom.excessive_wobble_count).toBe(0);
    expect(bloom.dead_flat_count).toBe(0);
    expect(bloom.median_extent_cents).toBeGreaterThanOrEqual(12);
    expect(bloom.median_extent_cents).toBeLessThanOrEqual(45);
    expect(bloom.delayed_onset_ratio!).toBeGreaterThan(1.1);
    expect(bloom.vibrato_score_0_100).toBeGreaterThanOrEqual(80);

    const flatAudio = synthControlledVocal({
      notes: [{ start: 0.2, dur: 1.4, midi: 60 }],
      totalSec: 1.9,
      sr,
      vibCents: 0,
      delayedBloom: false,
    });
    const flat = auditVocalVibrato(flatAudio, sr);
    expect(flat.verdict).toBe("STRAIGHT_FLAT");
    expect(flat.dead_flat_count).toBe(1);

    const wobbleAudio = synthControlledVocal({
      notes: [{ start: 0.2, dur: 1.4, midi: 60 }],
      totalSec: 1.9,
      sr,
      vibRateHz: 5.2,
      vibCents: 82,
      delayedBloom: false,
    });
    const wobble = auditVocalVibrato(wobbleAudio, sr);
    expect(wobble.verdict).toBe("TOO_WIDE_WOBBLE");
    expect(wobble.excessive_wobble_count).toBe(1);

    // Silence yields clean 0-hold fallback
    const silent = auditVocalVibrato(new Float64Array(sr), sr);
    expect(silent.hold_count).toBe(0);
  });

  it("catches PAT-032 adjacent-phrase RMS cliff, PAT-036 glare, and PAT-035/042 breath swooshes", () => {
    const sr = 44100;
    const cliffAndSwoosh = synthControlledVocal({
      notes: [
        { start: 0.15, dur: 1.0, midi: 60, gain: 0.18 },
        { start: 1.85, dur: 1.0, midi: 64, gain: 0.72 },
      ],
      totalSec: 3.1,
      sr,
      glareBoost: 12.0,
      swooshSpan: [1.22, 1.78],
    });
    const exp = auditVocalExpressiveness(cliffAndSwoosh, sr);
    expect(exp.phrase_count).toBe(2);
    expect(exp.max_adjacent_rms_step_db).toBeGreaterThan(5.5);
    expect(exp.glare_to_warmth_db).toBeGreaterThan(-10.0);
    expect(exp.breath_swoosh_count).toBeGreaterThanOrEqual(1);
    expect(exp.notes.some((n) => n.includes("PAT-032"))).toBe(true);
    expect(exp.notes.some((n) => n.includes("PAT-036"))).toBe(true);
    expect(exp.notes.some((n) => n.includes("PAT-042"))).toBe(true);
  });

  it("detects Gate-5 octave jumps and honors PAT-028 maxRubatoLagMs boundary tolerance", () => {
    const sr = 44100;
    const audio = synthControlledVocal({
      notes: [{ start: 0.2, dur: 1.5, midi: 60 }],
      totalSec: 2.0,
      sr,
      vibCents: 18,
    });
    // Inject a synthetic Gate-5 octave flip into a precomputed 10 ms F0 track at t=0.90s
    const f0 = new Float64Array(200);
    for (let i = 20; i < 170; i++) f0[i] = 261.63;
    f0[90] = 523.25; // exact +1200c octave flip!
    f0[91] = 523.25;

    const rep = auditVocalGlitches(audio, sr, undefined, f0);
    expect(rep.verdict).toBe("FAIL");
    expect(rep.counts.octave_jump).toBeGreaterThanOrEqual(1);

    // With a score boundary at t=0.80s and PAT-028 maxRubatoLagMs=150, a transition at 0.90s is within rubato tolerance
    const rubatoScore: VocalScoreInput = {
      title: "Rubato Ballad",
      phrases: [
        {
          pid: "P1",
          start_sec: 0.2,
          end_sec: 1.7,
          notes: [
            { text: "hold", pitch: 60, duration: 0.6 },
            { text: "lift", pitch: 72, duration: 0.9 },
          ],
        },
      ],
    };
    const rubatoRep = auditVocalGlitches(audio, sr, rubatoScore, f0, { maxRubatoLagMs: 150 });
    expect(rubatoRep.counts.octave_jump).toBe(0);
  });

  it("computes STUDIO_READY composite for clean singing and hard-caps <= 49 FAIL on glitches", () => {
    const sr = 44100;
    const cleanAudio = synthControlledVocal({
      notes: [
        { start: 0.2, dur: 1.2, midi: 60, gain: 0.36 },
        { start: 1.9, dur: 1.3, midi: 64, gain: 0.52 },
      ],
      totalSec: 3.5,
      sr,
      vibRateHz: 5.5,
      vibCents: 26,
      delayedBloom: true,
    });
    const cleanCard = auditStudioVocalScorecard({ vocalSamples: cleanAudio, sampleRate: sr });
    expect(cleanCard.glitch.verdict).toBe("PASS");
    expect(cleanCard.overall_verdict).toBe("STUDIO_READY");
    expect(cleanCard.composite_score_0_100).toBeGreaterThanOrEqual(75);
    const md = formatStudioVocalScorecard(cleanCard);
    expect(md).toContain("STUDIO_READY");
    expect(md).toContain("5-Gate Glitch Forensics");

    // Inject a sharp hard click impulse -> Gate 2 FAIL must hard-cap scorecard <= 49.0 / FAIL
    const clicked = new Float64Array(cleanAudio);
    const clickIdx = Math.round(0.8 * sr);
    clicked[clickIdx] = 0.95;
    clicked[clickIdx + 1] = -0.95;
    const failCard = auditStudioVocalScorecard({ vocalSamples: clicked, sampleRate: sr });
    expect(failCard.glitch.verdict).toBe("FAIL");
    expect(failCard.overall_verdict).toBe("FAIL");
    expect(failCard.composite_score_0_100).toBeLessThanOrEqual(49.0);
    expect(failCard.action_items.length).toBeGreaterThan(0);
  });
});
