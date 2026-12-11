import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  stateHome,
  ensureWritableDir,
  resetStateHomeWarnings,
  journalDir,
  userSongsDir,
  serverStatePath,
  guitarVoicesDir,
  pianoVoicesDir,
  fetchedLibraryDir,
  cacheDir,
  soulxCacheDir,
} from "./state-home.js";
import { appendJournalEntry, getJournalDir } from "./journal.js";
import { saveSong } from "./songs/loader.js";
import type { SongEntry } from "./songs/types.js";

describe("stateHome", () => {
  const ORIGINAL_HOME = process.env.HOME;
  const ORIGINAL_USERPROFILE = process.env.USERPROFILE;
  const ORIGINAL_AI_JAM_HOME = process.env.AI_JAM_HOME;
  let tmp: string;

  beforeEach(() => {
    tmp = mkdtempSync(join(tmpdir(), "ajs-state-home-"));
    delete process.env.AI_JAM_HOME;
    resetStateHomeWarnings();
  });

  afterEach(() => {
    if (ORIGINAL_HOME === undefined) delete process.env.HOME;
    else process.env.HOME = ORIGINAL_HOME;
    if (ORIGINAL_USERPROFILE === undefined) delete process.env.USERPROFILE;
    else process.env.USERPROFILE = ORIGINAL_USERPROFILE;
    if (ORIGINAL_AI_JAM_HOME === undefined) delete process.env.AI_JAM_HOME;
    else process.env.AI_JAM_HOME = ORIGINAL_AI_JAM_HOME;
    rmSync(tmp, { recursive: true, force: true });
  });

  it("defaults to ~/.ai-jam-sessions when AI_JAM_HOME is unset", () => {
    process.env.HOME = tmp;
    process.env.USERPROFILE = tmp;
    expect(stateHome()).toBe(join(tmp, ".ai-jam-sessions"));
    expect(getJournalDir()).toBe(join(tmp, ".ai-jam-sessions", "journal"));
  });

  it("rejects a relative AI_JAM_HOME", () => {
    process.env.AI_JAM_HOME = "not-absolute";
    expect(() => stateHome()).toThrow(/absolute path/);
  });

  it("puts journal, server state, voices, caches and user songs under AI_JAM_HOME", () => {
    const home = join(tmp, "volume");
    process.env.AI_JAM_HOME = home;

    expect(stateHome()).toBe(home);
    expect(journalDir()).toBe(join(home, "journal"));
    expect(userSongsDir()).toBe(join(home, "songs"));
    expect(serverStatePath()).toBe(join(home, "server-state.json"));
    expect(guitarVoicesDir()).toBe(join(home, "guitars"));
    expect(pianoVoicesDir()).toBe(join(home, "voices"));
    expect(fetchedLibraryDir()).toBe(join(home, "songs", "library"));
    expect(cacheDir()).toBe(join(home, "cache"));
    expect(soulxCacheDir()).toBe(join(home, "cache", "soulx"));

    const written = appendJournalEntry("state-home journal proof\n");
    expect(written.startsWith(join(home, "journal"))).toBe(true);
    expect(readFileSync(written, "utf8")).toContain("state-home journal proof");

    mkdirSync(join(home), { recursive: true });
    writeFileSync(serverStatePath(), JSON.stringify({ schemaVersion: 1 }), "utf8");
    expect(existsSync(join(home, "server-state.json"))).toBe(true);

    const song: SongEntry = {
      id: "state-home-song",
      title: "State Home Song",
      genre: "classical",
      difficulty: "beginner",
      key: "C major",
      tempo: 120,
      timeSignature: "4/4",
      durationSeconds: 1,
      musicalLanguage: {
        description: "A fixture.",
        structure: "A",
        keyMoments: ["Start"],
        teachingGoals: ["Paths"],
        styleTips: ["None"],
      },
      measures: [{ number: 1, rightHand: "C4:w", leftHand: "C3:w" }],
      tags: ["test"],
    };
    const saved = saveSong(song, userSongsDir());
    expect(saved).toBe(join(home, "songs", "state-home-song.json"));
    expect(existsSync(saved)).toBe(true);
  });

  it("degrades gracefully to an ephemeral tmpdir fallback when AI_JAM_HOME is unwritable or blocked", () => {
    const blockingFile = join(tmp, "not-a-directory");
    writeFileSync(blockingFile, "file", "utf8");
    process.env.AI_JAM_HOME = blockingFile;

    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const expectedFallback = join(tmpdir(), "ai-jam-sessions");
      expect(stateHome()).toBe(expectedFallback);
      // Repeated calls for the same unwritable target emit the stderr warning once.
      expect(stateHome()).toBe(expectedFallback);
      expect(errSpy).toHaveBeenCalledTimes(1);
      expect(String(errSpy.mock.calls[0]?.[0])).toContain("not writable");
      expect(existsSync(expectedFallback)).toBe(true);
    } finally {
      errSpy.mockRestore();
    }
  });

  it("ensureWritableDir returns false when write access check throws EACCES/EROFS and ignores mocked-mkdir ENOENT", () => {
    const dir = join(tmp, "ro-mount");
    mkdirSync(dir, { recursive: true });
    expect(
      ensureWritableDir(dir, {
        checkWrite: () => {
          throw Object.assign(new Error("EROFS: read-only file system"), { code: "EROFS" });
        },
      }),
    ).toBe(false);
    expect(
      ensureWritableDir(join(tmp, "mocked-dir"), {
        exists: () => false,
        mkdir: () => {},
        checkWrite: () => {
          throw Object.assign(new Error("ENOENT"), { code: "ENOENT" });
        },
      }),
    ).toBe(true);
    expect(
      ensureWritableDir(join(tmp, "mkdir-fails"), {
        exists: () => false,
        mkdir: () => {
          throw Object.assign(new Error("EACCES"), { code: "EACCES" });
        },
      }),
    ).toBe(false);
  });
});
