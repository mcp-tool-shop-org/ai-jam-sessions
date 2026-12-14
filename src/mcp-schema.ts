// ─── MCP Zod helpers (P9-001) ────────────────────────────────────────────────
//
// Invalid MCP params stay JSON-RPC -32602 (the SDK is correct). These helpers
// put field names, expected shapes, and one example in the Zod issue message
// so that -32602 is readable. They do not loosen types.
// ─────────────────────────────────────────────────────────────────────────────

import { z } from "zod";
import { DIFFICULTIES, GENRES, type SongEntry } from "./songs/types.js";

export const SONG_ID_KEYS = ["id", "songId", "song_id"] as const;
export type SongIdKey = (typeof SONG_ID_KEYS)[number];

export interface SongIdentifierArgs {
  id?: string;
  songId?: string;
  song_id?: string;
}

export function zSongId(description = "a library song id — try list_songs, e.g. 'fur-elise'") {
  return z
    .string({
      error: "must be a library song id (try list_songs, e.g. 'fur-elise')",
    })
    .describe(description);
}

/**
 * Plain ZodRawShape accepting `id`, `songId`, and `song_id` interchangeably.
 * Keeps all three optional in JSON Schema (no top-level `.refine()` wrapper)
 * so `@modelcontextprotocol/sdk` and pre-flight validators accept any spelling
 * while preserving 100% compatibility with existing tool calls.
 */
export function songIdentifierShape(
  canonicalKey: SongIdKey,
  description: string,
  options?: { optional?: boolean },
): Record<SongIdKey, z.ZodOptional<ReturnType<typeof zSongId>>> {
  const aliases = SONG_ID_KEYS.filter((k) => k !== canonicalKey);
  const qualifier = options?.optional ? "optional" : "accepted interchangeably";
  const shape = {} as Record<SongIdKey, z.ZodOptional<ReturnType<typeof zSongId>>>;
  shape[canonicalKey] = zSongId(`${description} (also accepts ${aliases.join(" / ")})`).optional();
  for (const alias of aliases) {
    shape[alias] = zSongId(`Alias for ${canonicalKey} (${qualifier})`).optional();
  }
  return shape;
}

/**
 * Resolve a song identifier from any of `id`, `songId`, or `song_id`,
 * preferring `canonicalKey` when multiple spellings are supplied.
 */
export function resolveSongId(
  args: SongIdentifierArgs,
  canonicalKey: SongIdKey = "id",
): string | undefined {
  const order: SongIdKey[] = [canonicalKey, ...SONG_ID_KEYS.filter((k) => k !== canonicalKey)];
  for (const key of order) {
    const val = args[key];
    if (typeof val === "string" && val.length > 0) return val;
  }
  return undefined;
}

export function zGenre(description = "Filter by genre") {
  return z
    .enum(GENRES as unknown as [string, ...string[]], {
      error: `must be one of: ${GENRES.join(", ")}`,
    })
    .describe(description);
}

export function zDifficulty(description = "Filter by difficulty") {
  return z
    .enum(DIFFICULTIES as unknown as [string, ...string[]], {
      error: `must be one of: ${DIFFICULTIES.join(", ")}`,
    })
    .describe(description);
}

export function zMidiNotes() {
  return z
    .array(
      z.number({ error: "each note must be a MIDI integer 0–127" }).int().min(0).max(127),
      { error: "notes must be an array of MIDI numbers, e.g. [60, 64, 67] for a C major triad" },
    )
    .min(1)
    .max(64)
    .describe("MIDI note numbers currently sounding, e.g. [60, 64, 67] for a C major triad");
}

export function zMeasure(description = "Measure number (1-based)") {
  return z
    .number({ error: "must be a 1-based measure number, e.g. 1" })
    .int()
    .min(1)
    .describe(description);
}

const zSongMeasureObject = z
  .object({
    number: z.number().int().min(1).describe("1-based measure number"),
    rightHand: z.string().describe("Right-hand note tokens (e.g. 'C4:q E4:q G4:h')"),
    leftHand: z.string().describe("Left-hand note tokens (e.g. 'C3:w')"),
    fingering: z.string().optional().describe("Suggested fingering (e.g. '1-2-3-5')"),
    teachingNote: z.string().optional().describe("Per-measure teaching guidance"),
    dynamics: z.string().optional().describe("Dynamics marking (e.g. 'p', 'mf', 'f', 'crescendo')"),
    tempoOverride: z.number().optional().describe("Optional tempo override for this measure in BPM"),
  })
  .passthrough();

const zSongSectionObject = z
  .object({
    name: z.string().describe("Section label (e.g. 'Intro', 'Verse 1', 'Chorus')"),
    startMeasure: z.number().int().min(1).describe("First measure of this section (1-based, inclusive)"),
    endMeasure: z.number().int().min(1).describe("Last measure of this section (1-based, inclusive)"),
    description: z.string().optional().describe("Optional description for teaching context"),
  })
  .passthrough();

const zMusicalLanguageObject = z
  .object({
    description: z.string().describe("1-3 sentence overview of the piece"),
    structure: z.string().describe("Musical structure/form (e.g. 'ABA', 'AABA 32-bar')"),
    keyMoments: z.array(z.string()).describe("Notable musical moments for teaching"),
    teachingGoals: z.array(z.string()).describe("Pedagogical goals for the student"),
    styleTips: z.array(z.string()).describe("Performance and style hints"),
  })
  .passthrough();

/** Structured SongEntry schema documenting all library song fields. */
export const zSongEntryObject = z
  .object({
    id: z.string().describe("Unique kebab-case song slug (e.g. 'amazing-grace')"),
    title: z.string().describe("Human-readable song title"),
    genre: zGenre("Canonical song genre"),
    difficulty: zDifficulty("Difficulty level"),
    key: z.string().describe("Key signature (e.g. 'C major', 'A minor')"),
    tempo: z.number().describe("Default tempo in BPM"),
    timeSignature: z.string().describe("Time signature (e.g. '4/4', '3/4', '6/8')"),
    durationSeconds: z.number().describe("Approximate duration in seconds at default tempo"),
    composer: z.string().optional().describe("Composer or artist"),
    arranger: z.string().optional().describe("Arranger name"),
    tags: z.array(z.string()).describe("Search/filter tags"),
    source: z.string().optional().describe("Source or attribution"),
    status: z.enum(["raw", "annotated", "ready"]).optional().describe("Library readiness status"),
    measures: z.array(zSongMeasureObject).describe("Ordered array of playable measures"),
    sections: z.array(zSongSectionObject).optional().describe("Optional structural section markers"),
    musicalLanguage: zMusicalLanguageObject.describe("Human-readable musical context for teaching"),
  })
  .passthrough();

/** Relaxed structured SongEntry schema for pre-add validation (`validate_song_entry`). */
export const zSongEntryDraftObject = z
  .object({
    id: z.string().optional().describe("Unique kebab-case song slug (e.g. 'amazing-grace')"),
    title: z.string().optional().describe("Human-readable song title"),
    genre: z.string().optional().describe(`Canonical song genre (${GENRES.join(", ")})`),
    difficulty: z.string().optional().describe(`Difficulty level (${DIFFICULTIES.join(", ")})`),
    key: z.string().optional().describe("Key signature (e.g. 'C major', 'A minor')"),
    tempo: z.number().optional().describe("Default tempo in BPM"),
    timeSignature: z.string().optional().describe("Time signature (e.g. '4/4', '3/4', '6/8')"),
    durationSeconds: z.number().optional().describe("Approximate duration in seconds at default tempo"),
    composer: z.string().optional().describe("Composer or artist"),
    arranger: z.string().optional().describe("Arranger name"),
    tags: z.array(z.string()).optional().describe("Search/filter tags"),
    source: z.string().optional().describe("Source or attribution"),
    status: z.string().optional().describe("Library readiness status (raw, annotated, ready)"),
    measures: z.array(zSongMeasureObject.partial()).optional().describe("Ordered array of playable measures"),
    sections: z.array(zSongSectionObject.partial()).optional().describe("Optional structural section markers"),
    musicalLanguage: zMusicalLanguageObject.partial().optional().describe("Human-readable musical context for teaching"),
  })
  .passthrough();

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function stripForbiddenKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => stripForbiddenKeys(item));
  }
  if (value !== null && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (FORBIDDEN_KEYS.has(k)) continue;
      out[k] = stripForbiddenKeys(v);
    }
    return out;
  }
  return value;
}

/**
 * Parse (when stringified) and recursively strip prototype-pollution keys
 * (`__proto__`, `constructor`, `prototype`) from a SongEntry payload.
 */
export function sanitizeSongEntryInput(raw: string | Record<string, unknown>): SongEntry {
  if (typeof raw === "string") {
    return JSON.parse(raw, (key, value) => (FORBIDDEN_KEYS.has(key) ? undefined : value)) as SongEntry;
  }
  return stripForbiddenKeys(raw) as SongEntry;
}
