import { describe, it, expect } from "vitest";
import {
  resolveSongId,
  sanitizeSongEntryInput,
  songIdentifierShape,
  zDifficulty,
  zGenre,
  zMeasure,
  zMidiNotes,
  zSongEntryDraftObject,
  zSongEntryObject,
  zSongId,
} from "./mcp-schema.js";

function issue(schema: { safeParse: (v: unknown) => { success: boolean; error?: { issues: Array<{ message: string }> } } }, value: unknown): string {
  const r = schema.safeParse(value);
  expect(r.success).toBe(false);
  return r.error!.issues.map((i) => i.message).join(" | ");
}

describe("mcp-schema — P9-001 descriptive Zod messages", () => {
  it("zSongId names the field shape and points at list_songs when missing or the wrong type", () => {
    expect(issue(zSongId(), undefined)).toMatch(/list_songs/);
    expect(issue(zSongId(), 123)).toMatch(/fur-elise/);
    expect(zSongId().safeParse("fur-elise").success).toBe(true);
  });

  it("zGenre lists the allowed values instead of a bare invalid_type", () => {
    expect(issue(zGenre(), 123)).toMatch(/classical/);
    expect(issue(zGenre(), "banana")).toMatch(/jazz/);
    expect(zGenre().safeParse("classical").success).toBe(true);
  });

  it("zDifficulty lists beginner/intermediate/advanced", () => {
    expect(issue(zDifficulty(), "expert")).toMatch(/beginner/);
    expect(zDifficulty().safeParse("intermediate").success).toBe(true);
  });

  it("zMidiNotes asks for an array like [60, 64, 67] when given a string", () => {
    expect(issue(zMidiNotes(), "not-an-array")).toMatch(/\[60, 64, 67\]/);
    expect(zMidiNotes().safeParse([60, 64, 67]).success).toBe(true);
  });

  it("zMeasure rejects a non-number with a 1-based example", () => {
    expect(issue(zMeasure(), "first")).toMatch(/1-based/);
    expect(zMeasure().safeParse(1).success).toBe(true);
  });
});

describe("mcp-schema — songIdentifierShape, resolveSongId, and structured SongEntry (Bug 3)", () => {
  it("songIdentifierShape exposes optional id, songId, and song_id without top-level refine", () => {
    const reqShape = songIdentifierShape("songId", "Library song ID");
    expect(Object.keys(reqShape)).toEqual(["songId", "id", "song_id"]);
    expect(reqShape.songId.safeParse(undefined).success).toBe(true);
    expect(reqShape.id.safeParse("fur-elise").success).toBe(true);
    expect(reqShape.song_id.safeParse("fur-elise").success).toBe(true);

    const optShape = songIdentifierShape("song_id", "Optional song ID", { optional: true });
    expect(Object.keys(optShape)).toEqual(["song_id", "id", "songId"]);
    expect(optShape.id.unwrap().description).toContain("optional");
  });

  it("resolveSongId accepts any alias and prefers canonicalKey when multiple are passed", () => {
    expect(resolveSongId({ id: "a" }, "id")).toBe("a");
    expect(resolveSongId({ songId: "b" }, "id")).toBe("b");
    expect(resolveSongId({ song_id: "c" }, "id")).toBe("c");
    expect(resolveSongId({ id: "a", songId: "b" }, "songId")).toBe("b");
    expect(resolveSongId({ id: "", song_id: "fallback" }, "id")).toBe("fallback");
    expect(resolveSongId({}, "song_id")).toBeUndefined();
  });

  it("zSongEntryObject validates full structured entries and zSongEntryDraftObject accepts partial drafts", () => {
    const valid = {
      id: "structured-demo",
      title: "Structured Demo",
      genre: "classical",
      difficulty: "beginner",
      key: "C major",
      tempo: 100,
      timeSignature: "4/4",
      durationSeconds: 10,
      tags: ["demo"],
      measures: [{ number: 1, rightHand: "C4:w", leftHand: "C3:w" }],
      musicalLanguage: {
        description: "Demo",
        structure: "A",
        keyMoments: ["Bar 1"],
        teachingGoals: ["Steady pulse"],
        styleTips: ["Legato"],
      },
    };
    expect(zSongEntryObject.safeParse(valid).success).toBe(true);
    expect(zSongEntryDraftObject.safeParse({ id: "draft-only", genre: "unknown-genre" }).success).toBe(true);
  });

  it("sanitizeSongEntryInput strips prototype-pollution keys on both JSON strings and objects", () => {
    const fromString = sanitizeSongEntryInput(
      '{"id":"safe","__proto__":{"polluted":true},"nested":{"constructor":"bad","prototype":"bad","ok":1},"arr":[{"__proto__":{"x":1},"val":2}]}',
    ) as unknown as Record<string, unknown>;
    expect(Object.prototype.hasOwnProperty.call(fromString, "__proto__")).toBe(false);
    expect((fromString.nested as Record<string, unknown>)).toEqual({ ok: 1 });
    expect((fromString.arr as Array<Record<string, unknown>>)[0]).toEqual({ val: 2 });

    const objPayload: Record<string, unknown> = {
      id: "safe-obj",
      nested: { ok: true },
      arr: [{ val: 3 }],
    };
    Object.defineProperty(objPayload, "__proto__", { value: { polluted: true }, enumerable: true });
    Object.defineProperty(objPayload.nested as object, "constructor", { value: "bad", enumerable: true });
    Object.defineProperty(objPayload.nested as object, "prototype", { value: "bad", enumerable: true });

    const fromObj = sanitizeSongEntryInput(objPayload) as unknown as Record<string, unknown>;
    expect(Object.prototype.hasOwnProperty.call(fromObj, "__proto__")).toBe(false);
    expect((fromObj.nested as Record<string, unknown>)).toEqual({ ok: true });
    expect((fromObj.arr as Array<Record<string, unknown>>)[0]).toEqual({ val: 3 });
  });
});
