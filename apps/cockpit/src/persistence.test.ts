import { describe, expect, it } from "vitest";
import {
  CURRENT_SCHEMA_VERSION,
  STORAGE_KEY,
  deserializeCockpitState,
  serializeCockpitState,
} from "./persistence.js";

describe("cockpit persistence (v1/v2/v3 serialize & migrate)", () => {
  it("exposes the canonical storage key and v3 schema constant", () => {
    expect(STORAGE_KEY).toBe("ai-jam-cockpit:state");
    expect(CURRENT_SCHEMA_VERSION).toBe(3);
  });

  it("round-trips a v3 beat-based score with optional vocal, raw capture timing, and customCents", () => {
    const customCents = [0, 12, -4, 16, -14, -2, 8, 2, 14, -16, 18, -12];
    const json = serializeCockpitState({
      score: [
        {
          midi: 60,
          startBeat: 0,
          durationBeats: 1,
          velocity: 96,
          vowel: "a",
          breathiness: 0.25,
          lyric: "la",
          rawStartBeat: 0.03,
          rawDurationBeats: 0.94,
        },
        {
          midi: 64,
          startBeat: 1,
          durationBeats: 2,
          velocity: 80,
        },
      ],
      bpm: 92,
      engine: "grand",
      voice: "kokoro-af-heart",
      tuning: "custom",
      refPitch: 442,
      mode: "vocal",
      customCents,
    });

    const restored = deserializeCockpitState(json);
    expect(restored).toEqual({
      v: 3,
      score: [
        {
          midi: 60,
          startBeat: 0,
          durationBeats: 1,
          velocity: 96,
          vowel: "a",
          breathiness: 0.25,
          lyric: "la",
          rawStartBeat: 0.03,
          rawDurationBeats: 0.94,
        },
        {
          midi: 64,
          startBeat: 1,
          durationBeats: 2,
          velocity: 80,
        },
      ],
      bpm: 92,
      engine: "grand",
      voice: "kokoro-af-heart",
      tuning: "custom",
      refPitch: 442,
      mode: "vocal",
      customCents,
    });
  });

  it("migrates legacy v1/v2/unversioned seconds-shaped blobs to beats using the saved clamped BPM", () => {
    // At 120 BPM, 0.5 s = 1 beat and 1.5 s = 3 beats.
    const v1 = JSON.stringify({
      v: 1,
      bpm: 120,
      engine: "upright",
      voice: "kokoro-am-eric",
      tuning: "just-major",
      refPitch: 440,
      mode: "instrument",
      score: [
        { midi: 67, startSec: 0.5, durationSec: 1.5, velocity: 100, vowel: "o", breathiness: 0.4, lyric: "oh" },
      ],
    });
    const migrated = deserializeCockpitState(v1);
    expect(migrated).not.toBeNull();
    expect(migrated!.v).toBe(3);
    expect(migrated!.bpm).toBe(120);
    expect(migrated!.score).toEqual([
      { midi: 67, startBeat: 1, durationBeats: 3, velocity: 100, vowel: "o", breathiness: 0.4, lyric: "oh" },
    ]);

    // Re-serializing and re-deserializing is idempotent (no double seconds->beats conversion).
    const roundTripped = deserializeCockpitState(serializeCockpitState(migrated!));
    expect(roundTripped).toEqual(migrated);
  });

  it("clamps an out-of-range legacy bpm (e.g. bpm: 0) once before converting seconds to beats", () => {
    // BPM_MIN is 20: at 20 BPM, 3 seconds = 1 beat.
    const zeroBpmV2 = JSON.stringify({
      v: 2,
      bpm: 0,
      score: [{ midi: 60, startSec: 3, durationSec: 6, velocity: 90 }],
    });
    const restored = deserializeCockpitState(zeroBpmV2);
    expect(restored).not.toBeNull();
    expect(restored!.bpm).toBe(20);
    expect(restored!.score[0]).toMatchObject({ startBeat: 1, durationBeats: 2 });
  });

  it("drops half-present or invalid raw capture fields and malformed notes without losing valid notes", () => {
    const partial = JSON.stringify({
      v: 3,
      bpm: NaN,
      refPitch: "bad",
      mode: "unknown",
      customCents: [0, 1, 2], // wrong length -> dropped
      score: [
        { midi: 60, startBeat: 0, durationBeats: 1, velocity: 80, rawStartBeat: 0.1 }, // missing rawDurationBeats
        { midi: 200, startBeat: 0, durationBeats: 1, velocity: 80 }, // invalid midi -> dropped
        { midi: 62, startBeat: -1, durationBeats: 1, velocity: 80 }, // negative beat -> dropped
        null,
      ],
    });
    const restored = deserializeCockpitState(partial);
    expect(restored).not.toBeNull();
    expect(restored!.customCents).toBeUndefined();
    expect(restored!.mode).toBe("instrument");
    expect(restored!.refPitch).toBe(440);
    expect(restored!.score).toEqual([{ midi: 60, startBeat: 0, durationBeats: 1, velocity: 80 }]);
  });

  it("returns null on corrupt JSON, non-object payloads, non-array scores, or unknown schema versions", () => {
    expect(deserializeCockpitState("{not-json")).toBeNull();
    expect(deserializeCockpitState("null")).toBeNull();
    expect(deserializeCockpitState(JSON.stringify({ v: 99, score: [] }))).toBeNull();
    expect(deserializeCockpitState(JSON.stringify({ v: 3, score: "not-an-array" }))).toBeNull();
  });
});
