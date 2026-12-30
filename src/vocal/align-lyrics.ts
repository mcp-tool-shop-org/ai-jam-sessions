// Score-locked lyric alignment.
//
// Vowels sit on the MIDI beat; onset consonants occupy the preceding
// inter-onset gap; leftover note length goes to the nucleus; diphthongs
// split on long notes; leftover notes after the lyric run are melisma
// (repeat the last nucleus). See vocology-knowledge wave-1 (Sundberg 2007,
// Sinsy/NNSVS, Zhang & Wang 2020).

import type {
  AlignOptions,
  AlignResult,
  BorrowReleasePolicy,
  LyricG2P,
  LyricSyllable,
  NoteSyllableMap,
  ScoreNote,
  ScorePhoneme,
} from "./types.js";

export type { LyricG2P };

const DEFAULT_MAX_ONSET = 0.08;
const DEFAULT_MAX_CODA = 0.08;
const DEFAULT_MIN_VOWEL = 0.55;
const DEFAULT_DIPHTHONG_SPLIT = 0.75;
const MIN_PHONEME_SEC = 0.005;

export const DEFAULT_BORROW_RELEASE: Required<BorrowReleasePolicy> = {
  maxFraction: 0.24,
  maxSec: 0.10,
  minRetainedSec: 0.04,
};

/** Resolve an optional borrowRelease flag/policy into concrete clamped bounds, or null when disabled. */
export function resolveBorrowRelease(
  option?: boolean | BorrowReleasePolicy,
): Required<BorrowReleasePolicy> | null {
  if (!option) return null;
  if (option === true) return { ...DEFAULT_BORROW_RELEASE };
  const maxFraction = Math.max(0, Math.min(1, option.maxFraction ?? DEFAULT_BORROW_RELEASE.maxFraction));
  const maxSec = Math.max(0, option.maxSec ?? DEFAULT_BORROW_RELEASE.maxSec);
  const minRetainedSec = Math.max(0, option.minRetainedSec ?? DEFAULT_BORROW_RELEASE.minRetainedSec);
  return { maxFraction, maxSec, minRetainedSec };
}

interface PrevNoteEmission {
  startSec: number;
  durationSec: number;
  minVowel: number;
  vowelStartIdx: number;
  vowelCount: number;
  codaStartIdx: number;
  codaCount: number;
  vowelDur: number;
  codaDur: number;
}

const PLOSIVES = new Set(["P", "T", "K", "B", "D", "G", "Q"]);
const AFFRICATES = new Set(["CH", "JH"]);
const FRICATIVES = new Set(["F", "V", "S", "Z", "SH", "ZH", "TH", "DH", "HH"]);

/** Sinsy-style English diphthong split: on-glide, then off-glide. */
export const DIPHTHONG_SPLIT: Record<string, [string, string]> = {
  AY: ["AA", "AY"],
  AW: ["AA", "AW"],
  EY: ["EH", "EY"],
  OW: ["AO", "OW"],
  OY: ["AO", "OY"],
};

const DEFAULT_TIMBRE: Record<string, string> = {
  AA: "AH", AE: "AH", AH: "AH", AO: "AH", AX: "AH", ER: "AH", AY: "AH",
  EH: "EE", EY: "EE", IH: "EE", IX: "EE", IY: "EE",
  OW: "OO", OY: "OO", UH: "OO", UW: "OO", UX: "OO", AW: "OO",
};

function consonantStrength(symbol: string): number {
  if (PLOSIVES.has(symbol)) return 0.9;
  if (AFFRICATES.has(symbol)) return 0.7;
  if (FRICATIVES.has(symbol)) return 0.5;
  return 0.2;
}

function defaultTimbre(vowel: string): string | undefined {
  return DEFAULT_TIMBRE[vowel];
}

/**
 * Align already-syllabified lyrics to melody notes.
 *
 * Extra notes after the last syllable become melisma (same nucleus, no
 * new onset). Extra syllables after the last note are dropped with a warning.
 */
export function alignSyllablesToNotes(
  syllables: LyricSyllable[],
  notes: ScoreNote[],
  options: AlignOptions = {},
): AlignResult {
  const maxOnset = options.maxOnsetSec ?? DEFAULT_MAX_ONSET;
  const maxCoda = options.maxCodaSec ?? DEFAULT_MAX_CODA;
  const minVowelFrac = options.minVowelFraction ?? DEFAULT_MIN_VOWEL;
  const diphthongSplitSec = options.diphthongSplitSec ?? DEFAULT_DIPHTHONG_SPLIT;
  const timbreFor = options.timbreFor ?? defaultTimbre;
  const borrowPolicy = resolveBorrowRelease(options.borrowRelease);

  const warnings: string[] = [];
  const events: ScorePhoneme[] = [];
  const mapping: NoteSyllableMap[] = [];

  if (notes.length === 0) {
    if (syllables.length > 0) {
      warnings.push(`No melody notes; dropped ${syllables.length} syllable(s)`);
    }
    return { events, warnings, mapping };
  }

  if (syllables.length > notes.length) {
    warnings.push(
      `More syllables (${syllables.length}) than notes (${notes.length}); ${syllables.length - notes.length} syllable(s) dropped`,
    );
  }

  let prevOccupiedEnd = 0;
  let prevEmission: PrevNoteEmission | null = null;

  for (let i = 0; i < notes.length; i++) {
    const note = notes[i];
    const syl = i < syllables.length ? syllables[i] : syllables[syllables.length - 1];
    const melisma = i >= syllables.length;
    if (melisma && syllables.length === 0) {
      warnings.push(`Note ${i} (${note.id}) has no lyric nucleus — skipped`);
      continue;
    }
    if (melisma) {
      warnings.push(`Note ${i} (${note.id}) is melisma on "${syl.nucleus}"`);
    }

    const onsetSyms = melisma ? [] : syl.onset;
    const codaSyms = melisma ? [] : syl.coda;
    const onsetDurEach = onsetSyms.length > 0 ? maxOnset : 0;
    const codaDurEach = codaSyms.length > 0 ? maxCoda : 0;
    let totalOnset = onsetDurEach * onsetSyms.length;
    let totalCoda = codaDurEach * codaSyms.length;

    const minVowel = note.durationSec * minVowelFrac;
    if (totalCoda > note.durationSec - minVowel) {
      totalCoda = Math.max(0, note.durationSec - minVowel);
    }

    const vowelStart = note.startSec;

    // Opt-in release borrowing: when consecutive notes are rhythmically
    // adjacent (no pre-roll gap), trim only the release tail of the previous
    // note's emitted coda/nucleus — never mutating caller notes and keeping
    // every vowel locked to its original note.startSec.
    if (
      borrowPolicy !== null &&
      prevEmission !== null &&
      totalOnset > 0 &&
      prevOccupiedEnd <= vowelStart + 1e-6
    ) {
      const prevEnd = Math.min(prevOccupiedEnd, vowelStart);
      const existingGap = Math.max(0, vowelStart - prevEnd);
      const shortfall = totalOnset - existingGap;
      if (shortfall > 1e-9) {
        const minRetained = Math.max(
          borrowPolicy.minRetainedSec,
          prevEmission.minVowel,
          1e-3,
        );
        const prevSpan = Math.max(0, prevEnd - prevEmission.startSec);
        const maxByRetained = Math.max(0, prevSpan - minRetained);
        const maxByFraction = prevEmission.durationSec * borrowPolicy.maxFraction;
        const borrow = Math.min(
          shortfall,
          borrowPolicy.maxSec,
          maxByFraction,
          maxByRetained,
        );
        if (borrow > 1e-9 && existingGap + borrow >= MIN_PHONEME_SEC) {
          const newPrevEnd = prevEnd - borrow;
          const retainedDur = newPrevEnd - prevEmission.startSec;
          const cut = Math.max(0, (prevEmission.vowelDur + prevEmission.codaDur) - retainedDur);
          let newCodaDur = Math.max(0, prevEmission.codaDur - cut);
          let newVowelDur = retainedDur - newCodaDur;

          if (prevEmission.codaCount > 0 && newCodaDur < MIN_PHONEME_SEC) {
            events.splice(prevEmission.codaStartIdx, prevEmission.codaCount);
            prevEmission.codaCount = 0;
            newCodaDur = 0;
            newVowelDur = retainedDur;
          }

          if (prevEmission.vowelCount === 2) {
            const firstDur = newVowelDur * 0.4;
            const secondDur = newVowelDur - firstDur;
            events[prevEmission.vowelStartIdx]!.durSec = firstDur;
            events[prevEmission.vowelStartIdx + 1]!.tSec = prevEmission.startSec + firstDur;
            events[prevEmission.vowelStartIdx + 1]!.durSec = secondDur;
          } else {
            events[prevEmission.vowelStartIdx]!.durSec = newVowelDur;
          }

          if (prevEmission.codaCount > 0 && newCodaDur > 0) {
            const codaEachPrev = newCodaDur / prevEmission.codaCount;
            let ct = prevEmission.startSec + newVowelDur;
            for (let c = 0; c < prevEmission.codaCount; c++) {
              const ev = events[prevEmission.codaStartIdx + c]!;
              ev.tSec = ct;
              ev.durSec = c === prevEmission.codaCount - 1
                ? Math.max(1e-6, newPrevEnd - ct)
                : codaEachPrev;
              ct += ev.durSec;
            }
          }

          const lastPrevEv = events[events.length - 1]!;
          prevOccupiedEnd = Math.max(newPrevEnd, lastPrevEv.tSec + lastPrevEv.durSec);
        }
      }
    }

    let onsetStart = vowelStart - totalOnset;
    if (onsetStart < prevOccupiedEnd) onsetStart = prevOccupiedEnd;
    if (onsetStart < 0) onsetStart = 0;

    let onsetWindow = vowelStart - onsetStart;
    if (onsetWindow < totalOnset - 1e-9) {
      if (onsetWindow < MIN_PHONEME_SEC) {
        if (onsetSyms.length > 0) {
          warnings.push(
            `Note ${i} (${note.id}): onset consonants truncated (no pre-roll before the beat)`,
          );
        }
        totalOnset = 0;
        onsetWindow = 0;
      } else {
        totalOnset = onsetWindow;
      }
    }

    const vowelDur = Math.max(minVowel, note.durationSec - totalCoda);
    const codaDur = Math.max(0, Math.min(totalCoda, note.durationSec - vowelDur));

    const onsetEach = onsetSyms.length > 0 && totalOnset > 0
      ? totalOnset / onsetSyms.length
      : 0;
    const codaEach = codaSyms.length > 0 && codaDur > 0
      ? codaDur / codaSyms.length
      : 0;

    let t = onsetStart;
    if (totalOnset > 0) {
      for (const p of onsetSyms) {
        events.push({
          tSec: t,
          durSec: onsetEach,
          phoneme: p,
          kind: "consonant",
          strength: consonantStrength(p),
        });
        t += onsetEach;
      }
    }

    const vowelStartIdx = events.length;
    const split = DIPHTHONG_SPLIT[syl.nucleus];
    let vowelCount = 1;
    if (split && vowelDur >= diphthongSplitSec) {
      vowelCount = 2;
      const firstDur = vowelDur * 0.4;
      const secondDur = vowelDur - firstDur;
      events.push({
        tSec: vowelStart,
        durSec: firstDur,
        phoneme: split[0],
        kind: "vowel",
        timbreHint: timbreFor(split[0]),
      });
      events.push({
        tSec: vowelStart + firstDur,
        durSec: secondDur,
        phoneme: split[1],
        kind: "vowel",
        timbreHint: timbreFor(split[1]),
      });
    } else {
      events.push({
        tSec: vowelStart,
        durSec: vowelDur,
        phoneme: syl.nucleus,
        kind: "vowel",
        timbreHint: timbreFor(syl.nucleus),
      });
    }

    t = vowelStart + vowelDur;
    const codaStartIdx = events.length;
    let codaCount = 0;
    if (codaEach > 0) {
      for (const p of codaSyms) {
        events.push({
          tSec: t,
          durSec: codaEach,
          phoneme: p,
          kind: "consonant",
          strength: consonantStrength(p),
        });
        t += codaEach;
        codaCount++;
      }
    }

    mapping.push({
      noteIndex: i,
      syllableIndex: melisma ? syllables.length - 1 : i,
      vowelStartSec: vowelStart,
      melisma,
    });

    prevOccupiedEnd = Math.max(t, note.startSec + note.durationSec);
    prevEmission = {
      startSec: note.startSec,
      durationSec: note.durationSec,
      minVowel,
      vowelStartIdx,
      vowelCount,
      codaStartIdx,
      codaCount,
      vowelDur,
      codaDur: codaCount > 0 ? codaDur : 0,
    };
  }

  return { events, warnings, mapping };
}

/**
 * Tokenize lyric text into syllable-sized units.
 *
 * Hyphens split a word into explicit syllables (`A-ma-zing` → 3 units).
 * Otherwise each whitespace-separated word is one unit for the G2P layer
 * to syllabify.
 */
export function tokenizeLyricUnits(text: string): string[] {
  return text
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0)
    .flatMap((word) => {
      const cleaned = word.replace(/[^\p{L}\p{N}'-]+/gu, "");
      if (!cleaned) return [];
      if (cleaned.includes("-")) {
        return cleaned.split("-").filter((p) => p.length > 0);
      }
      return [cleaned];
    });
}

/**
 * Expand lyric text through a G2P into a flat syllable list, then align.
 */
export function alignLyricsToNotes(
  lyricsText: string,
  notes: ScoreNote[],
  g2p: LyricG2P,
  options: AlignOptions = {},
): AlignResult {
  const units = tokenizeLyricUnits(lyricsText);
  const warnings: string[] = [];
  const syllables: LyricSyllable[] = [];
  if (lyricsText.trim().length > 0 && units.length === 0) {
    warnings.push("lyrics produced 0 tokens after tokenization");
  }
  for (const unit of units) {
    const syls = g2p.wordToSyllables(unit);
    if (syls.length === 0) {
      warnings.push(`"${unit}" produced 0 syllables`);
      continue;
    }
    syllables.push(...syls);
  }
  const aligned = alignSyllablesToNotes(syllables, notes, options);
  return {
    events: aligned.events,
    warnings: [...warnings, ...aligned.warnings],
    mapping: aligned.mapping,
  };
}
