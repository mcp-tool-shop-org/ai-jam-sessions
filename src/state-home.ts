// One directory for everything the process writes: journal, server state,
// user songs, guitar/piano voice tunings, and fetched library MIDI.
//
// Default: ~/.ai-jam-sessions (same as before).
// Override: AI_JAM_HOME must be an absolute path; created on first use.
// Resilience: if the configured directory cannot be created or is mounted
// read-only / root-owned (e.g. an unwritable /data bind-mount in Docker),
// degrades gracefully to an ephemeral directory under os.tmpdir() with a
// one-time stderr warning (never stdout, preserving MCP stdio framing).

import { accessSync, constants, existsSync, mkdirSync, statSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { isAbsolute, join } from "node:path";

export interface DirWriteOps {
  exists?: (p: string) => boolean;
  isDir?: (p: string) => boolean;
  mkdir?: (p: string) => void;
  checkWrite?: (p: string) => void;
}

let lastFallbackWarnedFor: string | null = null;

/** Reset warning deduplication state (used by unit tests). */
export function resetStateHomeWarnings(): void {
  lastFallbackWarnedFor = null;
}

export function ensureWritableDir(dir: string, ops: DirWriteOps & { verifyIsDir?: boolean } = {}): boolean {
  const exists = ops.exists ?? existsSync;
  const isDir = ops.isDir ?? ((p: string) => statSync(p).isDirectory());
  const mkdir = ops.mkdir ?? ((p: string) => {
    mkdirSync(p, { recursive: true });
  });
  const checkWrite = ops.checkWrite ?? ((p: string) => {
    accessSync(p, constants.W_OK);
  });

  try {
    if (!exists(dir)) {
      mkdir(dir);
    } else if (ops.verifyIsDir !== false && !isDir(dir)) {
      return false;
    }
  } catch {
    return false;
  }

  try {
    checkWrite(dir);
    return true;
  } catch (err) {
    // Ignore ENOENT when unit tests mock `mkdirSync` without creating `dir` on disk.
    if ((err as NodeJS.ErrnoException | undefined)?.code === "ENOENT") {
      return true;
    }
    return false;
  }
}

export function stateHome(ops?: DirWriteOps): string {
  const env = process.env.AI_JAM_HOME;
  const hasExplicitEnv = env !== undefined && env !== "";
  let dir: string;
  if (hasExplicitEnv) {
    if (!isAbsolute(env)) {
      throw new Error(`AI_JAM_HOME must be an absolute path (got ${JSON.stringify(env)})`);
    }
    dir = env;
  } else {
    const home = homedir() || process.env.HOME || process.env.USERPROFILE || ".";
    dir = join(home, ".ai-jam-sessions");
  }
  if (ensureWritableDir(dir, { ...ops, verifyIsDir: hasExplicitEnv })) {
    return dir;
  }
  const fallback = join(tmpdir(), "ai-jam-sessions");
  mkdirSync(fallback, { recursive: true });
  if (lastFallbackWarnedFor !== dir) {
    lastFallbackWarnedFor = dir;
    console.error(
      `[ai-jam-sessions] Warning: state directory "${dir}" is not writable; falling back to ephemeral directory "${fallback}".`,
    );
  }
  return fallback;
}

export function journalDir(): string {
  return join(stateHome(), "journal");
}

export function userSongsDir(): string {
  return join(stateHome(), "songs");
}

export function serverStatePath(): string {
  return join(stateHome(), "server-state.json");
}

export function guitarVoicesDir(): string {
  return join(stateHome(), "guitars");
}

export function pianoVoicesDir(): string {
  return join(stateHome(), "voices");
}

export function fetchedLibraryDir(): string {
  return join(stateHome(), "songs", "library");
}

export function cacheDir(): string {
  return join(stateHome(), "cache");
}

export function soulxCacheDir(): string {
  return join(cacheDir(), "soulx");
}
