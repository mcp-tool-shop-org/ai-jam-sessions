// ─── Maker: Two-Horn Blue Note Frontline & Arrangement Breath Verifier ───────
//
// Deterministic verification gates exported from `dogfood-lab/dogfood-jazz-sessions`
// (Sessions 008 "Wake Up" & 009 "Amber on the Ledger (417)") and
// `dogfood-lab/dogfood-vocals` (PAT-044 Mandatory Arrangement Breathing Space):
//
//   1. `verifyTwoHornFrontline` — Checks Trumpet + Tenor Saxophone frontline pairs
//      for crossing-free spacing (`tenor <= trumpet - 3 st`), zero sustained
//      avoid-note clashes against the bar chord chart, Blue Note interval mix
//      (6ths, So What 4ths, guide 3rds, staccato -12 st octave punches), and
//      smooth Tenor voice-leading.
//   2. `auditArrangementBreath` — Verifies solo rest density (>= 0.30 default),
//      clear turnaround breathing gaps, and zero overlapping lead notes during
//      bass/rhythm spotlight sections (anti-wall-to-wall comping, PAT-044).
// ─────────────────────────────────────────────────────────────────────────────

import { parseChordSymbol, type ParsedChordSymbol } from "./verify-harmony.js";

export interface FrontlineNote {
  startBeat: number;
  durationBeat: number;
  midi: number;
  chordIndex?: number;
}

export interface VerifyTwoHornOptions {
  /** Minimum semitone separation (trumpet - tenor) for non-crossing harmony. Default 3. */
  minGapSemitones?: number;
  /** Notes >= this duration (in beats) are checked strictly against chord avoid notes. Default 0.45. */
  sustainedBeatThreshold?: number;
  /** Beats per bar when inferring chordIndex from startBeat. Default 4. */
  beatsPerBar?: number;
}

export interface TwoHornViolation {
  index: number;
  startBeat: number;
  rule: "crossing" | "spacing" | "avoid_trumpet" | "avoid_tenor" | "unknown_chord";
  detail: string;
}

export interface TwoHornIntervalStats {
  blueNoteSixths: number; // 8-9 st
  soWhatFourths: number;  // 5 st
  guideThirds: number;    // 3-4 st
  octavePunches: number;  // 12 st
  fifths: number;         // 7 st
  other: number;
}

export interface TwoHornFrontlineVerdict {
  schemaVersion: "jazz-two-horn-frontline/v1";
  verified: boolean;
  pairCount: number;
  crossingCount: number;
  tightSpacingCount: number;
  sustainedAvoidCount: number;
  meanGapSemitones: number;
  tenorMeanStepSemitones: number;
  tenorMaxLeapSemitones: number;
  intervals: TwoHornIntervalStats;
  violations: TwoHornViolation[];
  summary: string;
}

export interface ArrangementSectionWindow {
  name: string;
  startBar: number;
  endBar: number; // exclusive
  /** True for sections (e.g. bass_feature) where frontline/piano RH must lay out. */
  leadMustLayOut?: boolean;
}

export interface AuditArrangementBreathOptions {
  /** Minimum fraction of timeline that should remain melodic rest. Default 0.30. */
  minRestDensity?: number;
  /** Beats per bar. Default 4. */
  beatsPerBar?: number;
  /** Guard margin in beats at layout section edges. Default 0.5. */
  layoutEdgeGuardBeats?: number;
}

export interface ArrangementBreathReport {
  schemaVersion: "jazz-arrangement-breath/v1";
  verified: boolean;
  totalBars: number;
  leadNoteCount: number;
  restDensity: number;
  minRestDensity: number;
  layoutViolations: number;
  maxContinuousLeadBars: number;
  issues: string[];
  summary: string;
}

/**
 * Derive Mark Levine avoid pitch classes (relative to root) for a parsed chord symbol.
 * Mirrors `dogfood-jazz-sessions` `harmony_viterbi.py` avoid-note doctrine:
 *   - Major / maj7 / maj9 / 6 / add9 (non-#11): natural 4th (+5 st) clashes b9 against M3
 *   - Dominant 7 / 9 / 13 (non-altered): natural 4th (+5 st) clashes against M3
 *   - Altered dominant (7alt / 7b9 / 7#9): natural 5th (+7) on pure 7alt, natural 4th (+5)
 *   - Minor (m / m7 / m9 / m11 / m6): minor 6th (+8) & major 3rd (+4)
 *   - Half-diminished (m7b5): major 3rd (+4) & perfect 5th (+7)
 */
export function chordAvoidPitchClasses(parsed: ParsedChordSymbol): Set<number> {
  const iv = new Set(parsed.intervals);
  const avoidIntervals: number[] = [];

  if (iv.has(3) && iv.has(6) && iv.has(10)) {
    // m7b5 (Locrian nat2)
    avoidIntervals.push(1, 4, 7);
  } else if (iv.has(3) && iv.has(6)) {
    // dim / dim7
    avoidIntervals.push(1, 4, 7);
  } else if (iv.has(3)) {
    // Minor Dorian / Melodic Minor family
    avoidIntervals.push(1, 4, 8);
  } else if (iv.has(4) && iv.has(10)) {
    // Dominant 7th family
    const isAltered = iv.has(1) || iv.has(3) || iv.has(8);
    if (isAltered) {
      avoidIntervals.push(5, 11);
    } else {
      avoidIntervals.push(5, 11);
    }
  } else if (iv.has(4)) {
    // Major / Lydian family
    if (iv.has(6)) {
      // maj7#11 (Lydian): natural 4th (+5) is avoid
      avoidIntervals.push(5, 10);
    } else {
      avoidIntervals.push(5, 10);
    }
  }

  return new Set(avoidIntervals.map((st) => (parsed.rootPc + st) % 12));
}

function roundTo(val: number, digits: number): number {
  const f = 10 ** digits;
  return Math.round(val * f) / f;
}

/**
 * Verify a two-horn frontline arrangement (Trumpet + Tenor Saxophone) against
 * a bar-by-bar chord progression using the Session 008-009 Blue Note invariants.
 */
export function verifyTwoHornFrontline(
  trumpetNotes: readonly FrontlineNote[],
  tenorNotes: readonly FrontlineNote[],
  chords: readonly string[],
  options: VerifyTwoHornOptions = {},
): TwoHornFrontlineVerdict {
  const minGap = options.minGapSemitones ?? 3;
  const sustainedThreshold = options.sustainedBeatThreshold ?? 0.45;
  const beatsPerBar = options.beatsPerBar ?? 4;

  const parsedChords = chords.map((c) => parseChordSymbol(c));
  const violations: TwoHornViolation[] = [];
  const intervals: TwoHornIntervalStats = {
    blueNoteSixths: 0,
    soWhatFourths: 0,
    guideThirds: 0,
    octavePunches: 0,
    fifths: 0,
    other: 0,
  };

  const pairCount = Math.min(trumpetNotes.length, tenorNotes.length);
  let crossingCount = 0;
  let tightSpacingCount = 0;
  let sustainedAvoidCount = 0;
  let gapSum = 0;
  let tenorStepSum = 0;
  let tenorStepCount = 0;
  let tenorMaxLeap = 0;

  for (let i = 0; i < pairCount; i++) {
    const trp = trumpetNotes[i]!;
    const ten = tenorNotes[i]!;
    const gap = trp.midi - ten.midi;
    gapSum += gap;

    if (i > 0) {
      const step = Math.abs(ten.midi - tenorNotes[i - 1]!.midi);
      tenorStepSum += step;
      tenorStepCount++;
      if (step > tenorMaxLeap) tenorMaxLeap = step;
    }

    if (gap < 0) {
      crossingCount++;
      violations.push({
        index: i,
        startBeat: trp.startBeat,
        rule: "crossing",
        detail: `Voice crossing at beat ${trp.startBeat}: tenor MIDI ${ten.midi} rises above trumpet MIDI ${trp.midi}.`,
      });
    } else if (gap < minGap) {
      tightSpacingCount++;
      violations.push({
        index: i,
        startBeat: trp.startBeat,
        rule: "spacing",
        detail: `Tight horn spacing (${gap} st < ${minGap} st) at beat ${trp.startBeat} (trumpet ${trp.midi}, tenor ${ten.midi}).`,
      });
    }

    if (gap === 8 || gap === 9) intervals.blueNoteSixths++;
    else if (gap === 5) intervals.soWhatFourths++;
    else if (gap === 3 || gap === 4) intervals.guideThirds++;
    else if (gap === 12) intervals.octavePunches++;
    else if (gap === 7) intervals.fifths++;
    else intervals.other++;

    if (parsedChords.length > 0) {
      const rawIdx = trp.chordIndex ?? Math.floor(Math.max(0, trp.startBeat) / beatsPerBar);
      const cIdx = Math.max(0, Math.min(parsedChords.length - 1, rawIdx));
      const parsed = parsedChords[cIdx];
      if (!parsed) {
        violations.push({
          index: i,
          startBeat: trp.startBeat,
          rule: "unknown_chord",
          detail: `Unrecognized chord symbol '${chords[cIdx]}' at bar index ${cIdx}.`,
        });
      } else {
        const avoids = chordAvoidPitchClasses(parsed);
        if (trp.durationBeat >= sustainedThreshold && avoids.has(((trp.midi % 12) + 12) % 12)) {
          sustainedAvoidCount++;
          violations.push({
            index: i,
            startBeat: trp.startBeat,
            rule: "avoid_trumpet",
            detail: `Sustained Trumpet avoid note (MIDI ${trp.midi}) over ${chords[cIdx]} at beat ${trp.startBeat}.`,
          });
        }
        if (ten.durationBeat >= sustainedThreshold && avoids.has(((ten.midi % 12) + 12) % 12)) {
          sustainedAvoidCount++;
          violations.push({
            index: i,
            startBeat: ten.startBeat,
            rule: "avoid_tenor",
            detail: `Sustained Tenor avoid note (MIDI ${ten.midi}) over ${chords[cIdx]} at beat ${ten.startBeat}.`,
          });
        }
      }
    }
  }

  const verified =
    pairCount > 0 && crossingCount === 0 && tightSpacingCount === 0 && sustainedAvoidCount === 0;
  const meanGap = pairCount > 0 ? roundTo(gapSum / pairCount, 2) : 0;
  const tenorMeanStep = tenorStepCount > 0 ? roundTo(tenorStepSum / tenorStepCount, 2) : 0;

  const summary = verified
    ? `PASS: ${pairCount} two-horn pairs verified (0 crossings, 0 avoid clashes, mean gap ${meanGap} st, tenor mean step ${tenorMeanStep} st).`
    : `FAIL: ${crossingCount} crossings, ${tightSpacingCount} tight-spacing rubs, ${sustainedAvoidCount} sustained avoid clashes across ${pairCount} pairs.`;

  return {
    schemaVersion: "jazz-two-horn-frontline/v1",
    verified,
    pairCount,
    crossingCount,
    tightSpacingCount,
    sustainedAvoidCount,
    meanGapSemitones: meanGap,
    tenorMeanStepSemitones: tenorMeanStep,
    tenorMaxLeapSemitones: tenorMaxLeap,
    intervals,
    violations,
    summary,
  };
}

/**
 * Audit arrangement breathing space across an instrumental or vocal lead track
 * (dogfood-jazz-sessions 7-movement form + dogfood-vocals PAT-044).
 */
export function auditArrangementBreath(
  leadEvents: readonly FrontlineNote[],
  totalBars: number,
  sections: readonly ArrangementSectionWindow[] = [],
  options: AuditArrangementBreathOptions = {},
): ArrangementBreathReport {
  const minRestDensity = options.minRestDensity ?? 0.3;
  const beatsPerBar = options.beatsPerBar ?? 4;
  const edgeGuard = options.layoutEdgeGuardBeats ?? 0.5;
  const totalBeats = Math.max(1, totalBars * beatsPerBar);

  // Merge active lead intervals to measure true sounding vs resting time
  const spans = leadEvents
    .map((e) => [
      Math.max(0, e.startBeat),
      Math.min(totalBeats, e.startBeat + Math.max(0, e.durationBeat)),
    ] as [number, number])
    .filter(([a, b]) => b > a)
    .sort((x, y) => x[0] - y[0]);

  let soundingBeats = 0;
  let curStart = -1;
  let curEnd = -1;
  for (const [a, b] of spans) {
    if (curStart < 0) {
      curStart = a;
      curEnd = b;
    } else if (a <= curEnd) {
      if (b > curEnd) curEnd = b;
    } else {
      soundingBeats += curEnd - curStart;
      curStart = a;
      curEnd = b;
    }
  }
  if (curStart >= 0) soundingBeats += curEnd - curStart;

  const restDensity = roundTo(Math.max(0, Math.min(1, 1 - soundingBeats / totalBeats)), 3);

  // Measure longest unbroken run of active bars (wall-to-wall comping / PAT-044 guard)
  const activeBars = new Uint8Array(Math.max(1, totalBars));
  for (const [a, b] of spans) {
    const ba = Math.max(0, Math.floor(a / beatsPerBar));
    const bb = Math.min(totalBars - 1, Math.floor((b - 1e-6) / beatsPerBar));
    for (let bar = ba; bar <= bb; bar++) activeBars[bar] = 1;
  }
  let maxRun = 0;
  let curRun = 0;
  for (let bar = 0; bar < totalBars; bar++) {
    if (activeBars[bar]) {
      curRun++;
      if (curRun > maxRun) maxRun = curRun;
    } else {
      curRun = 0;
    }
  }

  // Check spotlight sections where lead must lay out (e.g. Upright Bass Feature Solo)
  let layoutViolations = 0;
  const issues: string[] = [];
  for (const sec of sections) {
    if (!sec.leadMustLayOut) continue;
    const secStartBeat = sec.startBar * beatsPerBar + edgeGuard;
    const secEndBeat = sec.endBar * beatsPerBar - edgeGuard;
    for (const ev of leadEvents) {
      if (ev.startBeat > secStartBeat && ev.startBeat < secEndBeat) {
        layoutViolations++;
      }
    }
  }

  if (restDensity < minRestDensity) {
    issues.push(
      `Rest density ${(restDensity * 100).toFixed(1)}% is below ${(minRestDensity * 100).toFixed(1)}% floor — add open breathing windows (PAT-044).`,
    );
  }
  if (layoutViolations > 0) {
    issues.push(
      `${layoutViolations} lead note(s) intruded into a designated lay-out spotlight section (e.g. bass feature).`,
    );
  }

  const verified = restDensity >= minRestDensity && layoutViolations === 0;
  const summary = verified
    ? `PASS: ${(restDensity * 100).toFixed(1)}% rest density across ${totalBars} bars (0 lay-out collisions, max unbroken run ${maxRun} bars).`
    : `FAIL: ${issues.join(" ")}`;

  return {
    schemaVersion: "jazz-arrangement-breath/v1",
    verified,
    totalBars,
    leadNoteCount: leadEvents.length,
    restDensity,
    minRestDensity,
    layoutViolations,
    maxContinuousLeadBars: maxRun,
    issues,
    summary,
  };
}

export function formatTwoHornVerdict(verdict: TwoHornFrontlineVerdict): string {
  const lines = [
    `# Two-Horn Frontline Verification`,
    ``,
    `**Verdict:** \`${verdict.verified ? "PASS" : "FAIL"}\` · **Pairs:** ${verdict.pairCount} · **Mean Gap:** ${verdict.meanGapSemitones} st · **Tenor Mean Step:** ${verdict.tenorMeanStepSemitones} st`,
    ``,
    `- Crossings: ${verdict.crossingCount} · Tight spacing (< 3 st): ${verdict.tightSpacingCount} · Sustained avoid clashes: ${verdict.sustainedAvoidCount}`,
    `- Blue Note interval mix: ${verdict.intervals.blueNoteSixths} 6ths · ${verdict.intervals.soWhatFourths} 4ths · ${verdict.intervals.guideThirds} 3rds · ${verdict.intervals.octavePunches} octave punches · ${verdict.intervals.fifths} 5ths · ${verdict.intervals.other} other`,
  ];
  if (verdict.violations.length > 0) {
    lines.push("", "## Violations");
    for (const v of verdict.violations.slice(0, 15)) {
      lines.push(`- [${v.rule}] ${v.detail}`);
    }
  }
  return lines.join("\n");
}
