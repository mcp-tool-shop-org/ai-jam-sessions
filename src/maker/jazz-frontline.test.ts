import { describe, expect, it } from "vitest";
import {
  auditArrangementBreath,
  chordAvoidPitchClasses,
  formatTwoHornVerdict,
  verifyTwoHornFrontline,
  type FrontlineNote,
} from "./jazz-frontline.js";
import { parseChordSymbol } from "./verify-harmony.js";

describe("jazz-frontline — Session 008-009 Blue Note two-horn & PAT-044 breathing verifier", () => {
  it("passes Session 009 'Amber on the Ledger (417)' 4-1-7 opening two-horn pairs", () => {
    const chords = ["Cm9", "Fm9", "Bb13", "Ebmaj9"];
    const trumpet: FrontlineNote[] = [
      { startBeat: 0.0, durationBeat: 0.92, midi: 70 }, // Bb4 on Cm9
      { startBeat: 1.0, durationBeat: 0.48, midi: 72 }, // C5
      { startBeat: 1.5, durationBeat: 1.42, midi: 74 }, // D5
      { startBeat: 3.0, durationBeat: 0.92, midi: 75 }, // Eb5
      { startBeat: 4.0, durationBeat: 1.42, midi: 77 }, // F5 on Fm9
      { startBeat: 8.0, durationBeat: 2.42, midi: 74 }, // D5 (3rd of Bb13)
      { startBeat: 12.0, durationBeat: 1.45, midi: 70 }, // Bb4 (5th of Ebmaj9)
    ];
    const tenor: FrontlineNote[] = [
      { startBeat: 0.0, durationBeat: 0.92, midi: 62 }, // D4 (8 st Blue Note 6th below Bb4)
      { startBeat: 1.0, durationBeat: 0.48, midi: 63 }, // Eb4 (9 st)
      { startBeat: 1.5, durationBeat: 1.42, midi: 65 }, // F4 (9 st)
      { startBeat: 3.0, durationBeat: 0.92, midi: 67 }, // G4 (8 st)
      { startBeat: 4.0, durationBeat: 1.42, midi: 68 }, // Ab4 (9 st on Fm9)
      { startBeat: 8.0, durationBeat: 2.42, midi: 65 }, // F4 (9 st on Bb13 — 5th)
      { startBeat: 12.0, durationBeat: 1.45, midi: 62 }, // D4 (8 st on Ebmaj9 — M7)
    ];

    const verdict = verifyTwoHornFrontline(trumpet, tenor, chords);
    expect(verdict.verified).toBe(true);
    expect(verdict.crossingCount).toBe(0);
    expect(verdict.tightSpacingCount).toBe(0);
    expect(verdict.sustainedAvoidCount).toBe(0);
    expect(verdict.intervals.blueNoteSixths).toBe(7);
    expect(verdict.tenorMeanStepSemitones).toBeLessThanOrEqual(3);

    const md = formatTwoHornVerdict(verdict);
    expect(md).toContain("PASS");
    expect(md).toContain("7 6ths");
  });

  it("flags voice crossings, tight spacing rubs, and sustained avoid-note clashes", () => {
    const chords = ["Fmaj7", "C13", "Dm7b5", "G7alt"];
    const trumpet: FrontlineNote[] = [
      { startBeat: 0.0, durationBeat: 1.0, midi: 70 }, // Bb4 = natural 4th avoid on Fmaj7!
      { startBeat: 4.0, durationBeat: 1.0, midi: 64 }, // E4 on C13
      { startBeat: 8.0, durationBeat: 1.0, midi: 69 }, // A4 = natural 5th avoid on Dm7b5!
      { startBeat: 12.0, durationBeat: 0.34, midi: 71 }, // B4 staccato on G7alt
    ];
    const tenor: FrontlineNote[] = [
      { startBeat: 0.0, durationBeat: 1.0, midi: 72 }, // Crossing above trumpet!
      { startBeat: 4.0, durationBeat: 1.0, midi: 62 }, // Only 2 st below trumpet (tight spacing)
      { startBeat: 8.0, durationBeat: 1.0, midi: 60 }, // C4 valid on Dm7b5
      { startBeat: 12.0, durationBeat: 0.34, midi: 59 }, // -12 st octave punch
    ];

    const verdict = verifyTwoHornFrontline(trumpet, tenor, chords);
    expect(verdict.verified).toBe(false);
    expect(verdict.crossingCount).toBe(1);
    expect(verdict.tightSpacingCount).toBe(1);
    expect(verdict.sustainedAvoidCount).toBe(2);
    expect(verdict.intervals.octavePunches).toBe(1);
    expect(formatTwoHornVerdict(verdict)).toContain("## Violations");

    // Also verify avoid-PC derivation for major/dominant/half-dim
    expect(chordAvoidPitchClasses(parseChordSymbol("Fmaj7")!).has(10)).toBe(true); // Bb
    expect(chordAvoidPitchClasses(parseChordSymbol("C13")!).has(5)).toBe(true); // F
  });

  it("enforces PAT-044 breathing space and bass-feature lay-out sections", () => {
    const breathingLead: FrontlineNote[] = [
      { startBeat: 0, durationBeat: 2.0, midi: 70 },
      { startBeat: 4, durationBeat: 2.0, midi: 72 },
      { startBeat: 16, durationBeat: 2.0, midi: 74 },
    ];
    const sections = [
      { name: "head_in", startBar: 0, endBar: 2 },
      { name: "bass_feature", startBar: 2, endBar: 4, leadMustLayOut: true },
      { name: "head_out", startBar: 4, endBar: 6 },
    ];

    const ok = auditArrangementBreath(breathingLead, 6, sections);
    expect(ok.verified).toBe(true);
    expect(ok.layoutViolations).toBe(0);
    expect(ok.restDensity).toBeGreaterThanOrEqual(0.3);

    // Wall-to-wall playing + intruding into bass feature fails both rules
    const wallToWall: FrontlineNote[] = Array.from({ length: 6 }, (_, b) => ({
      startBeat: b * 4,
      durationBeat: 3.9,
      midi: 70,
    }));
    const fail = auditArrangementBreath(wallToWall, 6, sections);
    expect(fail.verified).toBe(false);
    expect(fail.layoutViolations).toBeGreaterThan(0);
    expect(fail.restDensity).toBeLessThan(0.3);
    expect(fail.issues.length).toBe(2);
  });
});
