import { describe, it, expect } from "vitest";
import {
  alignLyricsToNotes,
  alignSyllablesToNotes,
  tokenizeLyricUnits,
  DIPHTHONG_SPLIT,
  DEFAULT_BORROW_RELEASE,
  resolveBorrowRelease,
} from "./align-lyrics.js";
import type { LyricG2P, LyricSyllable, ScoreNote, ScorePhoneme } from "./types.js";

function notes(specs: Array<[number, number, number]>): ScoreNote[] {
  return specs.map(([start, dur, midi], i) => ({
    id: `n${i}`,
    startSec: start,
    durationSec: dur,
    midi,
  }));
}

function assertMonotonicPositive(events: ScorePhoneme[]): void {
  for (let i = 0; i < events.length; i++) {
    const ev = events[i]!;
    expect(ev.durSec).toBeGreaterThan(0);
    if (i > 0) {
      const prev = events[i - 1]!;
      expect(prev.tSec + prev.durSec).toBeLessThanOrEqual(ev.tSec + 1e-12);
    }
  }
}

const HEL: LyricSyllable = { onset: ["HH"], nucleus: "EH", coda: ["L"] };
const LO: LyricSyllable = { onset: ["L"], nucleus: "UW", coda: [] };
const BUY: LyricSyllable = { onset: ["B"], nucleus: "AY", coda: [] };

describe("tokenizeLyricUnits", () => {
  it("splits on whitespace", () => {
    expect(tokenizeLyricUnits("amazing grace")).toEqual(["amazing", "grace"]);
  });

  it("treats hyphens as explicit syllables", () => {
    expect(tokenizeLyricUnits("A-ma-zing grace")).toEqual(["A", "ma", "zing", "grace"]);
  });

  it("strips punctuation", () => {
    expect(tokenizeLyricUnits("sound!")).toEqual(["sound"]);
  });
});

describe("alignSyllablesToNotes — vowel on the beat", () => {
  it("puts the vowel nucleus at note.startSec when there is pre-roll room", () => {
    // note 1 starts at 1.0s so the HH of "hel" can live in [0.92, 1.0)
    const result = alignSyllablesToNotes([HEL, LO], notes([[1.0, 0.8, 60], [1.8, 0.8, 62]]));
    const vowels = result.events.filter((e) => e.kind === "vowel");
    expect(vowels).toHaveLength(2);
    expect(vowels[0].tSec).toBeCloseTo(1.0, 6);
    expect(vowels[0].phoneme).toBe("EH");
    expect(vowels[1].tSec).toBeCloseTo(1.8, 6);
    expect(vowels[1].phoneme).toBe("UW");
  });

  it("parks onset consonants before the vowel", () => {
    const result = alignSyllablesToNotes([HEL], notes([[1.0, 1.0, 60]]));
    const hh = result.events.find((e) => e.phoneme === "HH");
    const eh = result.events.find((e) => e.phoneme === "EH");
    expect(hh).toBeDefined();
    expect(eh).toBeDefined();
    expect(hh!.tSec).toBeLessThan(eh!.tSec);
    expect(hh!.tSec + hh!.durSec).toBeCloseTo(eh!.tSec, 5);
    expect(hh!.durSec).toBeLessThanOrEqual(0.08 + 1e-9);
  });

  it("dumps leftover note length onto the vowel, not the consonants", () => {
    const result = alignSyllablesToNotes([HEL], notes([[1.0, 2.0, 60]]));
    const eh = result.events.find((e) => e.phoneme === "EH")!;
    const cons = result.events.filter((e) => e.kind === "consonant");
    const consDur = cons.reduce((s, e) => s + e.durSec, 0);
    expect(eh.durSec).toBeGreaterThan(consDur);
    expect(eh.durSec).toBeGreaterThanOrEqual(2.0 * 0.55);
  });

  it("truncates onset on a note that starts at t=0 (no pre-roll)", () => {
    const result = alignSyllablesToNotes([HEL], notes([[0, 1.0, 60]]));
    const eh = result.events.find((e) => e.kind === "vowel")!;
    expect(eh.tSec).toBeCloseTo(0, 6);
    expect(result.warnings.some((w) => /truncated/i.test(w))).toBe(true);
  });

  it("repeats the last nucleus on leftover notes (melisma)", () => {
    const result = alignSyllablesToNotes(
      [LO],
      notes([[1.0, 0.5, 60], [1.5, 0.5, 62], [2.0, 0.5, 64]]),
    );
    const vowels = result.events.filter((e) => e.kind === "vowel");
    expect(vowels).toHaveLength(3);
    expect(vowels.every((v) => v.phoneme === "UW")).toBe(true);
    expect(result.mapping.filter((m) => m.melisma)).toHaveLength(2);
  });

  it("drops extra syllables when there are more lyrics than notes", () => {
    const result = alignSyllablesToNotes([HEL, LO, BUY], notes([[1.0, 0.5, 60]]));
    expect(result.warnings.some((w) => /dropped/i.test(w))).toBe(true);
    expect(result.mapping).toHaveLength(1);
  });

  it("splits English diphthongs on long notes", () => {
    expect(DIPHTHONG_SPLIT.AY).toEqual(["AA", "AY"]);
    const result = alignSyllablesToNotes([BUY], notes([[1.0, 1.0, 60]]));
    const vowels = result.events.filter((e) => e.kind === "vowel");
    expect(vowels).toHaveLength(2);
    expect(vowels[0].phoneme).toBe("AA");
    expect(vowels[1].phoneme).toBe("AY");
    expect(vowels[0].tSec).toBeCloseTo(1.0, 6);
    expect(vowels[0].durSec + vowels[1].durSec).toBeCloseTo(1.0, 5);
  });

  it("does not split diphthongs on short notes", () => {
    const result = alignSyllablesToNotes([BUY], notes([[1.0, 0.2, 60]]));
    const vowels = result.events.filter((e) => e.kind === "vowel");
    expect(vowels).toHaveLength(1);
    expect(vowels[0].phoneme).toBe("AY");
  });
});

describe("alignLyricsToNotes", () => {
  const g2p: LyricG2P = {
    wordToSyllables(word: string): LyricSyllable[] {
      const w = word.toLowerCase();
      if (w === "hello") return [HEL, LO];
      if (w === "a") return [{ onset: [], nucleus: "AH", coda: [] }];
      if (w === "ma") return [{ onset: ["M"], nucleus: "AH", coda: [] }];
      if (w === "zing") return [{ onset: ["Z"], nucleus: "IH", coda: ["NG"] }];
      return [{ onset: [], nucleus: "AH", coda: [] }];
    },
  };

  it("maps hyphenated lyrics 1:1 onto notes", () => {
    const result = alignLyricsToNotes(
      "A-ma-zing",
      notes([[1, 0.5, 60], [1.5, 0.5, 62], [2.0, 0.5, 64]]),
      g2p,
    );
    const vowels = result.events.filter((e) => e.kind === "vowel");
    expect(vowels.map((v) => v.phoneme)).toEqual(["AH", "AH", "IH"]);
    expect(vowels.map((v) => v.tSec)).toEqual([1, 1.5, 2.0]);
  });

  it("forwards borrowRelease policy through alignLyricsToNotes", () => {
    const input = notes([[0.5, 0.5, 60], [1.0, 0.5, 62], [1.5, 0.5, 64]]);
    const off = alignLyricsToNotes("A-ma-zing", input, g2p);
    const on = alignLyricsToNotes("A-ma-zing", input, g2p, { borrowRelease: true });
    expect(off.warnings.some((w) => /truncated/i.test(w))).toBe(true);
    expect(on.warnings).toEqual([]);
    assertMonotonicPositive(on.events);
  });
});

describe("alignSyllablesToNotes — borrowRelease opt-in policy", () => {
  it("resolveBorrowRelease returns null when off and clamps custom policies", () => {
    expect(resolveBorrowRelease(undefined)).toBeNull();
    expect(resolveBorrowRelease(false)).toBeNull();
    expect(resolveBorrowRelease(true)).toEqual(DEFAULT_BORROW_RELEASE);
    expect(resolveBorrowRelease({ maxFraction: 2.5, maxSec: -1, minRetainedSec: -0.2 })).toEqual({
      maxFraction: 1,
      maxSec: 0,
      minRetainedSec: 0,
    });
    expect(resolveBorrowRelease({ maxSec: 0.05 })).toEqual({
      maxFraction: DEFAULT_BORROW_RELEASE.maxFraction,
      maxSec: 0.05,
      minRetainedSec: DEFAULT_BORROW_RELEASE.minRetainedSec,
    });
  });

  it("16-bar 48-note adjacent-phrase melody: drops truncation warnings to only t=0 without mutating inputs", () => {
    // 8 phrases x 6 notes = 48 notes at 104 BPM (matches Omni's 16-bar bossa structure):
    // notes within each phrase are rhythmically adjacent; 1.5-beat breath gap between phrases.
    const secPerBeat = 60 / 104;
    const phraseBeats = [0.5, 1.5, 2.0, 0.5, 0.5, 1.5]; // sums to 6.5 beats inside an 8-beat window
    const melody: ScoreNote[] = [];
    const syls: LyricSyllable[] = [];
    const pattern: LyricSyllable[] = [
      { onset: ["L"], nucleus: "AE", coda: ["M", "P"] },
      { onset: ["L"], nucleus: "AY", coda: ["T"] },
      { onset: ["L"], nucleus: "OW", coda: [] },
      { onset: ["R"], nucleus: "EY", coda: ["N"] },
      { onset: ["T"], nucleus: "ER", coda: ["N", "Z"] },
      { onset: ["B", "L"], nucleus: "UW", coda: [] },
    ];
    for (let p = 0; p < 8; p++) {
      let beat = p * 8;
      for (let j = 0; j < 6; j++) {
        const durBeats = phraseBeats[j]!;
        melody.push({
          id: `p${p + 1}-n${j}`,
          startSec: beat * secPerBeat,
          durationSec: durBeats * secPerBeat,
          midi: 57 + ((p + j) % 7),
        });
        syls.push({
          onset: [...pattern[j]!.onset],
          nucleus: pattern[j]!.nucleus,
          coda: [...pattern[j]!.coda],
        });
        beat += durBeats;
      }
    }

    const notesSnapshot = structuredClone(melody);
    const sylsSnapshot = structuredClone(syls);

    const baseline = alignSyllablesToNotes(syls, melody, { maxOnsetSec: 0.04, diphthongSplitSec: 99 });
    const borrowed = alignSyllablesToNotes(syls, melody, {
      maxOnsetSec: 0.04,
      diphthongSplitSec: 99,
      borrowRelease: true,
    });

    // Inputs are never mutated
    expect(melody).toEqual(notesSnapshot);
    expect(syls).toEqual(sylsSnapshot);

    // Baseline drops every adjacent onset inside all 8 phrases + t=0 (41 warnings)
    const baseTruncs = baseline.warnings.filter((w) => /onset consonants truncated/i.test(w));
    expect(baseTruncs.length).toBeGreaterThanOrEqual(40);

    // Opt-in borrowRelease reduces truncation warnings to only note 0 at t=0
    const borrowTruncs = borrowed.warnings.filter((w) => /onset consonants truncated/i.test(w));
    expect(borrowTruncs).toHaveLength(1);
    expect(borrowTruncs[0]).toContain("Note 0");

    // Every note's vowel nucleus stays locked to its exact original startSec
    const borrowedVowels = borrowed.events.filter((e) => e.kind === "vowel");
    expect(borrowedVowels).toHaveLength(48);
    for (let i = 0; i < 48; i++) {
      expect(borrowedVowels[i]!.tSec).toBeCloseTo(melody[i]!.startSec, 10);
      expect(borrowed.mapping[i]!.vowelStartSec).toBeCloseTo(melody[i]!.startSec, 10);
    }

    // Strict non-overlapping monotonic positive-duration events
    assertMonotonicPositive(borrowed.events);
  });

  it("shrinks previous coda first and drops coda cleanly when fully consumed", () => {
    // Partial coda trim: HEL (dur 0.5, coda L = 0.08) followed by LO with maxOnsetSec = 0.04
    const partial = alignSyllablesToNotes(
      [HEL, LO],
      notes([[0.5, 0.5, 60], [1.0, 0.5, 62]]),
      { maxOnsetSec: 0.04, borrowRelease: true },
    );
    expect(partial.warnings).toEqual([]);
    assertMonotonicPositive(partial.events);
    // HEL keeps its EH vowel (0.42s) and trimmed L coda (0.04s), then LO gets 0.04s onset L at 0.96s
    const eh = partial.events.find((e) => e.phoneme === "EH")!;
    const onsetL = partial.events.filter((e) => e.phoneme === "L");
    expect(eh.durSec).toBeCloseTo(0.42, 6);
    expect(onsetL).toHaveLength(2);
    expect(onsetL[0]!.tSec).toBeCloseTo(0.92, 6);
    expect(onsetL[0]!.durSec).toBeCloseTo(0.04, 6);
    expect(onsetL[1]!.tSec).toBeCloseTo(0.96, 6);
    expect(onsetL[1]!.durSec).toBeCloseTo(0.04, 6);

    // Full coda consumption: HEL (coda L = 0.08) followed by LO with maxOnsetSec = 0.08
    const consumed = alignSyllablesToNotes(
      [HEL, LO],
      notes([[0.5, 0.5, 60], [1.0, 0.5, 62]]),
      { maxOnsetSec: 0.08, borrowRelease: true },
    );
    expect(consumed.warnings).toEqual([]);
    assertMonotonicPositive(consumed.events);
    // Coda L is removed cleanly (no 0-duration event); onset L of LO sits at [0.92, 1.00]
    const ls = consumed.events.filter((e) => e.phoneme === "L");
    expect(ls).toHaveLength(1);
    expect(ls[0]!.tSec).toBeCloseTo(0.92, 6);
    expect(ls[0]!.durSec).toBeCloseTo(0.08, 6);
  });

  it("respects maxFraction, maxSec, minRetainedSec, and minVowelFraction caps", () => {
    // Cap by maxFraction (0.10 of 0.5s = 0.05s, below maxOnsetSec=0.08 and maxSec=0.10)
    const fracCapped = alignSyllablesToNotes(
      [LO, HEL],
      notes([[0.5, 0.5, 60], [1.0, 0.5, 62]]),
      { maxOnsetSec: 0.08, borrowRelease: { maxFraction: 0.10, maxSec: 0.10 } },
    );
    const hhFrac = fracCapped.events.find((e) => e.phoneme === "HH")!;
    expect(hhFrac.durSec).toBeCloseTo(0.05, 6);
    assertMonotonicPositive(fracCapped.events);

    // Cap by maxSec (0.03s < 0.24 * 1.0s)
    const secCapped = alignSyllablesToNotes(
      [LO, HEL],
      notes([[0.5, 1.0, 60], [1.5, 0.5, 62]]),
      { maxOnsetSec: 0.08, borrowRelease: { maxFraction: 0.24, maxSec: 0.03 } },
    );
    const hhSec = secCapped.events.find((e) => e.phoneme === "HH")!;
    expect(hhSec.durSec).toBeCloseTo(0.03, 6);
    assertMonotonicPositive(secCapped.events);

    // Cap by minRetainedSec: prev note is 0.042s with minRetainedSec=0.04 -> only 0.002s available (<0.005s),
    // so nothing is borrowed and prev note is left untouched
    const tinyPrev = alignSyllablesToNotes(
      [LO, HEL],
      notes([[0.5, 0.042, 60], [0.542, 0.5, 62]]),
      { maxOnsetSec: 0.08, borrowRelease: { maxFraction: 0.5, maxSec: 0.10, minRetainedSec: 0.04 } },
    );
    expect(tinyPrev.warnings.some((w) => /truncated/i.test(w))).toBe(true);
    const uwTiny = tinyPrev.events.find((e) => e.phoneme === "UW")!;
    expect(uwTiny.durSec).toBeCloseTo(0.042, 6);
    assertMonotonicPositive(tinyPrev.events);

    // Cap by minVowelFraction (0.90 leaves at most 10% = 0.05s on a 0.5s note)
    const vowelCapped = alignSyllablesToNotes(
      [LO, HEL],
      notes([[0.5, 0.5, 60], [1.0, 0.5, 62]]),
      { maxOnsetSec: 0.08, minVowelFraction: 0.90, borrowRelease: { maxFraction: 0.40, maxSec: 0.10 } },
    );
    const hhVowel = vowelCapped.events.find((e) => e.phoneme === "HH")!;
    expect(hhVowel.durSec).toBeCloseTo(0.05, 6);
    assertMonotonicPositive(vowelCapped.events);
  });

  it("handles diphthong-split previous note and partial existing gap cleanly", () => {
    // BUY on 1.0s splits into AA + AY; next note has 0.02s gap and wants 0.08s onset -> borrows only 0.06s
    const result = alignSyllablesToNotes(
      [BUY, HEL],
      notes([[0.5, 1.0, 60], [1.52, 0.5, 62]]),
      { maxOnsetSec: 0.08, borrowRelease: true },
    );
    expect(result.warnings).toEqual([]);
    assertMonotonicPositive(result.events);
    const aa = result.events.find((e) => e.phoneme === "AA")!;
    const ay = result.events.find((e) => e.phoneme === "AY")!;
    const hh = result.events.find((e) => e.phoneme === "HH")!;
    expect(aa.tSec).toBeCloseTo(0.5, 6);
    expect(aa.durSec + ay.durSec).toBeCloseTo(0.94, 6);
    expect(ay.tSec + ay.durSec).toBeCloseTo(1.44, 6);
    expect(hh.tSec).toBeCloseTo(1.44, 6);
    expect(hh.durSec).toBeCloseTo(0.08, 6);
  });
});
