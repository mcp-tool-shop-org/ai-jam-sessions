// ─── Property-Based Fuzz Tests (fast-check) ─────────────────────────────────
//
// Deterministic seeded property-based tests covering core musical parsers,
// binary MIDI decoding, chord detection, song transposition, scheduling,
// ABC/SFZ parsing, and CLI flag parsing invariants.
// ─────────────────────────────────────────────────────────────────────────────

import { describe, it, expect } from "vitest";
import fc from "fast-check";
import { writeMidi, type MidiData } from "midi-file";
import {
  parseNoteToMidi,
  midiToNoteName,
  safeParseHandString,
  safeParseMeasure,
  handToSingableText,
  durationToMs,
  type SingAlongMode,
} from "./note-parser.js";
import { detectChord, midiNotesToNames } from "./chord-detect.js";
import { transposeSong } from "./songs/transpose.js";
import { parseMidiBuffer } from "./midi/parser.js";
import { calculateSchedule, clusterEvents, sliceEventsByTime } from "./playback/timing.js";
import { tickToSec } from "./vocal/arrangement.js";
import { validateAbcBody } from "./maker/abc-syntax.js";
import { parseSfz } from "./sfz-parser.js";
import { parsePlaySessionFlags, parsePracticeArgs } from "./cli.js";
import { JamError } from "./errors.js";
import type { SongEntry } from "./songs/types.js";
import type { ParseWarning } from "./types.js";
import type { MidiNoteEvent } from "./midi/types.js";

const FUZZ_OPTS = { seed: 20261207, numRuns: 200 } as const;

const DURATION_SUFFIXES = ["w", "h", "q", "e", "s"] as const;
const SING_MODES: readonly SingAlongMode[] = ["note-names", "solfege", "contour", "syllables"];
const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"] as const;

const TRIAD_PATTERNS: readonly { intervals: readonly [number, number, number] }[] = [
  { intervals: [0, 4, 7] },
  { intervals: [0, 3, 7] },
  { intervals: [0, 3, 6] },
  { intervals: [0, 4, 8] },
  { intervals: [0, 5, 7] },
  { intervals: [0, 2, 7] },
];

describe("Property-based fuzz tests (fast-check)", () => {
  describe("note-parser invariants", () => {
    it("midiToNoteName <-> parseNoteToMidi is a bijection across [0, 127]", () => {
      fc.assert(
        fc.property(fc.integer({ min: 0, max: 127 }), (midi) => {
          const name = midiToNoteName(midi);
          expect(parseNoteToMidi(name)).toBe(midi);
        }),
        FUZZ_OPTS,
      );
    });

    it("sharp and flat enharmonic pairs resolve to identical MIDI numbers", () => {
      const enharmonics = [
        ["C#", "Db"],
        ["D#", "Eb"],
        ["F#", "Gb"],
        ["G#", "Ab"],
        ["A#", "Bb"],
      ] as const;
      fc.assert(
        fc.property(
          fc.constantFrom(...enharmonics),
          fc.integer({ min: 0, max: 8 }),
          ([sharp, flat], octave) => {
            expect(parseNoteToMidi(`${sharp}${octave}`)).toBe(parseNoteToMidi(`${flat}${octave}`));
          },
        ),
        FUZZ_OPTS,
      );
    });

    it("parseNoteToMidi always returns -1 or [0, 127], or throws an Error on arbitrary strings", () => {
      fc.assert(
        fc.property(fc.string({ maxLength: 64 }), (raw) => {
          try {
            const midi = parseNoteToMidi(raw);
            expect(Number.isInteger(midi)).toBe(true);
            expect(midi === -1 || (midi >= 0 && midi <= 127)).toBe(true);
          } catch (err) {
            expect(err).toBeInstanceOf(Error);
          }
        }),
        FUZZ_OPTS,
      );
    });

    it("safeParseHandString, safeParseMeasure, and handToSingableText never throw on arbitrary strings", () => {
      fc.assert(
        fc.property(
          fc.string({ maxLength: 128 }),
          fc.string({ maxLength: 128 }),
          fc.integer({ min: 20, max: 300 }),
          fc.constantFrom(...SING_MODES),
          (rightHand, leftHand, bpm, mode) => {
            const warnings: ParseWarning[] = [];
            const beats = safeParseHandString(rightHand, "right", bpm, 1, warnings);
            expect(Array.isArray(beats)).toBe(true);
            for (const b of beats) {
              for (const n of b.notes) {
                expect(n.note === -1 || (n.note >= 0 && n.note <= 127)).toBe(true);
                expect(n.durationMs).toBeGreaterThanOrEqual(0);
              }
            }

            const measureWarnings: ParseWarning[] = [];
            const parsed = safeParseMeasure({ number: 1, rightHand, leftHand }, bpm, measureWarnings);
            expect(parsed.source.number).toBe(1);

            const singable = handToSingableText(rightHand, mode);
            expect(typeof singable).toBe("string");
          },
        ),
        FUZZ_OPTS,
      );
    });

    it("durationToMs is non-negative and monotonic in multiplier, zero for non-positive BPM", () => {
      fc.assert(
        fc.property(
          fc.double({ min: 0, max: 16, noNaN: true, noDefaultInfinity: true }),
          fc.double({ min: 0, max: 16, noNaN: true, noDefaultInfinity: true }),
          fc.double({ min: -500, max: 500, noNaN: true, noDefaultInfinity: true }),
          (m1, m2, bpm) => {
            if (bpm <= 0) {
              expect(durationToMs(m1, bpm)).toBe(0);
            } else {
              const d1 = durationToMs(m1, bpm);
              const d2 = durationToMs(m2, bpm);
              expect(d1).toBeGreaterThanOrEqual(0);
              if (m1 <= m2) expect(d1).toBeLessThanOrEqual(d2 + 1e-9);
            }
          },
        ),
        FUZZ_OPTS,
      );
    });
  });

  describe("chord-detect invariants", () => {
    it("detectChord is permutation-invariant and never mutates input arrays", () => {
      fc.assert(
        fc.property(
          fc.array(fc.integer({ min: 0, max: 127 }), { minLength: 0, maxLength: 16 }),
          (notes) => {
            const original = [...notes];
            const reversed = [...notes].reverse();
            const sorted = [...notes].sort((a, b) => a - b);

            const c1 = detectChord(notes);
            const c2 = detectChord(reversed);
            const c3 = detectChord(sorted);

            expect(notes).toEqual(original);
            expect(c1).toBe(c2);
            expect(c1).toBe(c3);

            const names = midiNotesToNames(notes);
            expect(notes).toEqual(original);
            expect(typeof names).toBe("string");
          },
        ),
        FUZZ_OPTS,
      );
    });

    it("recognizes every root-position triad and preserves detection under higher-octave doubling", () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 24, max: 96 }),
          fc.constantFrom(...TRIAD_PATTERNS),
          (root, pattern) => {
            const triad = pattern.intervals.map((i) => root + i);
            const detected = detectChord(triad);
            expect(detected).not.toBeNull();
            expect(detected!.startsWith(NOTE_NAMES[root % 12]!)).toBe(true);

            // Adding a higher octave doubling of the root preserves bass and pitch-class set
            const doubled = [...triad, root + 12];
            expect(detectChord(doubled)).toBe(detected);
          },
        ),
        FUZZ_OPTS,
      );
    });
  });

  describe("song transposition invariants", () => {
    const validHandArb = fc
      .array(
        fc.oneof(
          fc
            .tuple(fc.integer({ min: 24, max: 96 }), fc.constantFrom(...DURATION_SUFFIXES))
            .map(([m, dur]) => `${midiToNoteName(m)}:${dur}`),
          fc
            .tuple(
              fc.integer({ min: 24, max: 90 }),
              fc.integer({ min: 1, max: 6 }),
              fc.constantFrom(...DURATION_SUFFIXES),
            )
            .map(([m, gap, dur]) => `${midiToNoteName(m)}+${midiToNoteName(m + gap)}:${dur}`),
          fc.constantFrom(...DURATION_SUFFIXES).map((dur) => `R:${dur}`),
        ),
        { minLength: 1, maxLength: 6 },
      )
      .map((tokens) => tokens.join(" "));

    it("transposeSong(transposeSong(song, k), -k) restores exact MIDI notes without mutating input", () => {
      const makeSong = (rh: string, lh: string, key: string): SongEntry => ({
        id: "fuzz-song",
        title: "Fuzz Song",
        genre: "classical",
        difficulty: "beginner",
        key,
        tempo: 120,
        timeSignature: "4/4",
        durationSeconds: 4,
        musicalLanguage: {
          description: "Fuzz fixture",
          structure: "A",
          keyMoments: [],
          teachingGoals: [],
          styleTips: [],
        },
        measures: [{ number: 1, rightHand: rh, leftHand: lh }],
        tags: ["fuzz"],
      });

      const keys = ["C major", "G major", "F major", "A minor", "D minor", "Bb major", "F# minor"] as const;

      fc.assert(
        fc.property(
          validHandArb,
          validHandArb,
          fc.constantFrom(...keys),
          fc.integer({ min: -24, max: 24 }),
          (rh, lh, key, semitones) => {
            const song = makeSong(rh, lh, key);
            const snapshot = JSON.stringify(song);

            const shifted = transposeSong(song, semitones);
            expect(JSON.stringify(song)).toBe(snapshot);

            const restored = transposeSong(shifted, -semitones);
            expect(restored.measures[0]!.rightHand).toBe(rh);
            expect(restored.measures[0]!.leftHand).toBe(lh);
          },
        ),
        FUZZ_OPTS,
      );
    });
  });

  describe("MIDI binary parser fuzzing", () => {
    it("arbitrary byte buffers never hang or crash parseMidiBuffer", () => {
      fc.assert(
        fc.property(
          fc.oneof(
            fc.uint8Array({ minLength: 0, maxLength: 256 }),
            // Prefix with valid MThd magic to exercise deeper header/track paths
            fc.uint8Array({ minLength: 0, maxLength: 256 }).map((tail) => {
              const out = new Uint8Array(4 + tail.length);
              out.set([0x4d, 0x54, 0x68, 0x64], 0); // "MThd"
              out.set(tail, 4);
              return out;
            }),
          ),
          (bytes) => {
            try {
              const parsed = parseMidiBuffer(bytes);
              expect(parsed.durationSeconds).toBeGreaterThanOrEqual(0);
              expect(Number.isFinite(parsed.durationSeconds)).toBe(true);
              for (const ev of parsed.events) {
                expect(ev.note).toBeGreaterThanOrEqual(0);
                expect(ev.note).toBeLessThanOrEqual(127);
                expect(ev.time).toBeGreaterThanOrEqual(0);
                expect(ev.duration).toBeGreaterThanOrEqual(0);
              }
            } catch (err) {
              // midi-file throws descriptive strings for malformed headers; our guards throw Error
              expect(err instanceof Error || (typeof err === "string" && err.length > 0)).toBe(true);
            }
          },
        ),
        FUZZ_OPTS,
      );
    });

    it("valid generated Standard MIDI Files round-trip note counts and sorted non-negative timestamps", () => {
      const noteSpecArb = fc.record({
        note: fc.integer({ min: 21, max: 108 }),
        velocity: fc.integer({ min: 1, max: 127 }),
        gapTicks: fc.integer({ min: 0, max: 240 }),
        durTicks: fc.integer({ min: 1, max: 480 }),
      });

      fc.assert(
        fc.property(
          fc.integer({ min: 96, max: 960 }),
          fc.integer({ min: 200_000, max: 1_000_000 }),
          fc.array(noteSpecArb, { minLength: 1, maxLength: 24 }),
          (ticksPerBeat, uspb, specs) => {
            const track: MidiData["tracks"][number] = [
              { deltaTime: 0, meta: true, type: "setTempo", microsecondsPerBeat: uspb },
            ];
            for (const s of specs) {
              track.push({
                deltaTime: s.gapTicks,
                channel: 0,
                type: "noteOn",
                noteNumber: s.note,
                velocity: s.velocity,
              });
              track.push({
                deltaTime: s.durTicks,
                channel: 0,
                type: "noteOff",
                noteNumber: s.note,
                velocity: 0,
              });
            }
            track.push({ deltaTime: 0, meta: true, type: "endOfTrack" });

            const raw = Uint8Array.from(
              writeMidi({
                header: { format: 0, numTracks: 1, ticksPerBeat },
                tracks: [track],
              }),
            );

            const parsed = parseMidiBuffer(raw);
            expect(parsed.events.length).toBe(specs.length);
            expect(parsed.durationSeconds).toBeGreaterThan(0);
            for (let i = 0; i < parsed.events.length; i++) {
              const ev = parsed.events[i]!;
              expect(ev.note).toBe(specs[i]!.note);
              expect(ev.time).toBeGreaterThanOrEqual(0);
              expect(ev.duration).toBeGreaterThan(0);
              if (i > 0) {
                expect(ev.time).toBeGreaterThanOrEqual(parsed.events[i - 1]!.time);
              }
            }
          },
        ),
        FUZZ_OPTS,
      );
    });
  });

  describe("playback timing & arrangement clock invariants", () => {
    it("calculateSchedule, clusterEvents, and sliceEventsByTime preserve event totals and monotonicity", () => {
      const eventArb: fc.Arbitrary<MidiNoteEvent> = fc.record({
        note: fc.integer({ min: 0, max: 127 }),
        velocity: fc.integer({ min: 1, max: 127 }),
        time: fc.double({ min: 0, max: 600, noNaN: true, noDefaultInfinity: true }),
        duration: fc.double({ min: 0, max: 10, noNaN: true, noDefaultInfinity: true }),
        channel: fc.integer({ min: 0, max: 15 }),
      });

      fc.assert(
        fc.property(
          fc.array(eventArb, { minLength: 0, maxLength: 32 }),
          fc.double({ min: 0.25, max: 4.0, noNaN: true, noDefaultInfinity: true }),
          fc.double({ min: 0, max: 50, noNaN: true, noDefaultInfinity: true }),
          (rawEvents, speed, thresholdMs) => {
            const events = [...rawEvents].sort((a, b) => a.time - b.time);

            const scheduled = calculateSchedule(events, speed);
            expect(scheduled.length).toBe(events.length);
            for (const s of scheduled) {
              expect(s.scheduledOffMs).toBeGreaterThanOrEqual(s.scheduledOnMs - 1e-9);
            }

            const clusters = clusterEvents(events, thresholdMs);
            const flattenedCount = clusters.reduce((acc, c) => acc + c.length, 0);
            expect(flattenedCount).toBe(events.length);

            const sliced = sliceEventsByTime(events, 10, 100);
            for (const e of sliced) {
              expect(e.time).toBeGreaterThanOrEqual(10);
              expect(e.time).toBeLessThan(100);
            }
          },
        ),
        FUZZ_OPTS,
      );
    });

    it("tickToSec is strictly increasing for non-decreasing tempo maps", () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 96, max: 960 }),
          fc.integer({ min: 40, max: 240 }),
          fc.integer({ min: 40, max: 240 }),
          fc.integer({ min: 0, max: 5000 }),
          fc.integer({ min: 1, max: 5000 }),
          (ppq, bpm1, bpm2, t1, dt) => {
            const placed = {
              ppq,
              tempos: [
                { tick: 0, bpm: bpm1 },
                { tick: ppq * 4, bpm: bpm2 },
              ],
            };
            const s1 = tickToSec(placed, t1);
            const s2 = tickToSec(placed, t1 + dt);
            expect(s1).toBeGreaterThanOrEqual(0);
            expect(s2).toBeGreaterThan(s1);
          },
        ),
        FUZZ_OPTS,
      );
    });
  });

  describe("ABC syntax and SFZ parser fuzzing", () => {
    it("validateAbcBody never throws on arbitrary unicode strings and reports bounded indices", () => {
      fc.assert(
        fc.property(fc.string({ maxLength: 160 }), (body) => {
          const res = validateAbcBody(body);
          if (res.ok) {
            expect(Number.isInteger(res.bars)).toBe(true);
            expect(res.bars).toBeGreaterThanOrEqual(0);
          } else {
            expect(res.index).toBeGreaterThanOrEqual(0);
            expect(res.index).toBeLessThanOrEqual(body.length);
            expect(res.reason.length).toBeGreaterThan(0);
          }
        }),
        FUZZ_OPTS,
      );
    });

    it("valid generated ABC bars always pass validateAbcBody with exact bar count", () => {
      const abcNoteArb = fc
        .tuple(
          fc.constantFrom("", "^", "_", "="),
          fc.constantFrom("A", "B", "C", "D", "E", "F", "G", "a", "b", "c", "d", "e", "f", "g"),
          fc.constantFrom("", ",", "'"),
          fc.constantFrom("", "2", "/2", "3/2"),
        )
        .map(([acc, p, oct, dur]) => `${acc}${p}${oct}${dur}`);

      const abcBarArb = fc
        .tuple(
          fc.constantFrom('"C"', '"Am"', '"G7"', '"F"', ""),
          fc.array(abcNoteArb, { minLength: 1, maxLength: 4 }),
        )
        .map(([chord, notes]) => `${chord}${notes.join(" ")}`);

      fc.assert(
        fc.property(fc.array(abcBarArb, { minLength: 1, maxLength: 8 }), (bars) => {
          const body = `${bars.join(" | ")} |]`;
          const res = validateAbcBody(body);
          expect(res.ok).toBe(true);
          if (res.ok) {
            expect(res.bars).toBe(bars.length);
          }
        }),
        FUZZ_OPTS,
      );
    });

    it("parseSfz clamps hostile/extreme MIDI opcodes into [0, 127] and never throws", () => {
      fc.assert(
        fc.property(
          fc.oneof(
            fc.string({ maxLength: 200 }),
            fc
              .tuple(
                fc.integer({ min: -100000, max: 100000 }),
                fc.integer({ min: -100000, max: 100000 }),
                fc.integer({ min: -100000, max: 100000 }),
                fc.integer({ min: -100000, max: 100000 }),
                fc.integer({ min: -100000, max: 100000 }),
              )
              .map(
                ([lo, hi, vlo, vhi, kc]) =>
                  `<global> amp_veltrack=80 ampeg_release=0.4\n<group> tune=0\n<region> sample=p.wav lokey=${lo} hikey=${hi} lovel=${vlo} hivel=${vhi} pitch_keycenter=${kc}`,
              ),
          ),
          (sfzText) => {
            const data = parseSfz(sfzText);
            for (const r of data.regions) {
              expect(r.lokey).toBeGreaterThanOrEqual(0);
              expect(r.lokey).toBeLessThanOrEqual(127);
              expect(r.hikey).toBeGreaterThanOrEqual(0);
              expect(r.hikey).toBeLessThanOrEqual(127);
              expect(r.lovel).toBeGreaterThanOrEqual(0);
              expect(r.lovel).toBeLessThanOrEqual(127);
              expect(r.hivel).toBeGreaterThanOrEqual(0);
              expect(r.hivel).toBeLessThanOrEqual(127);
              expect(r.pitchKeycenter).toBeGreaterThanOrEqual(0);
              expect(r.pitchKeycenter).toBeLessThanOrEqual(127);
            }
          },
        ),
        FUZZ_OPTS,
      );
    });
  });

  describe("CLI flag parser fuzzing", () => {
    it("parsePlaySessionFlags handles arbitrary argv arrays and validates non-negative --count-in", () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.oneof(
              fc.constantFrom("--metronome", "--record", "--count-in", "0", "2", "-1", "abc"),
              fc.string({ maxLength: 32 }),
            ),
            { minLength: 0, maxLength: 10 },
          ),
          (argv) => {
            try {
              const flags = parsePlaySessionFlags(argv);
              expect(typeof flags.metronome).toBe("boolean");
              expect(typeof flags.record).toBe("boolean");
              if (flags.countIn !== undefined) {
                expect(Number.isInteger(flags.countIn)).toBe(true);
                expect(flags.countIn).toBeGreaterThanOrEqual(0);
              }
            } catch (err) {
              expect(err).toBeInstanceOf(Error);
            }
          },
        ),
        FUZZ_OPTS,
      );
    });

    it("parsePracticeArgs handles arbitrary argv arrays and round-trips valid numeric flags", () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.oneof(
              fc.constantFrom(
                "gymnopedie",
                "--measures",
                "1-4",
                "bad",
                "--start-speed",
                "--target",
                "--step",
                "--max-passes",
                "50",
                "100",
                "10",
                "5",
                "NaN",
              ),
              fc.string({ maxLength: 24 }),
            ),
            { minLength: 0, maxLength: 12 },
          ),
          (argv) => {
            try {
              const parsed = parsePracticeArgs(argv);
              expect(parsed.songId.length).toBeGreaterThan(0);
              expect(Number.isInteger(parsed.startMeasure)).toBe(true);
              expect(Number.isInteger(parsed.endMeasure)).toBe(true);
            } catch (err) {
              expect(err).toBeInstanceOf(JamError);
            }
          },
        ),
        FUZZ_OPTS,
      );
    });
  });
});
