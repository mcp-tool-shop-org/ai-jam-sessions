import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";

// Drives the REAL server over an in-memory MCP transport and asserts, from the
// live tools/list response, that every registered tool exposes all four
// behavioural hints — and that the handful of tools that LOOK read-only but
// actually spawn/write/play are not mislabelled (the anti-Caution rule).

const BOOLEAN_HINTS = [
  "readOnlyHint",
  "destructiveHint",
  "idempotentHint",
  "openWorldHint",
] as const;

type Hints = Record<string, unknown>;

describe("MCP tool annotations — every tool declares all four boolean hints", () => {
  let tools: Array<{ name: string; annotations?: Hints }> = [];
  let byName = new Map<string, Hints>();
  let tmpHome = "";
  let prevAiJamHome: string | undefined;
  let close: () => Promise<void> = async () => {};

  beforeAll(async () => {
    tmpHome = mkdtempSync(join(tmpdir(), "ajs-annot-test-"));
    prevAiJamHome = process.env.AI_JAM_HOME;
    process.env.AI_JAM_HOME = join(tmpHome, ".ai-jam-sessions");

    const { prepareMcpServer } = await import("./mcp-server.js");
    const server = await prepareMcpServer();
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const client = new Client({ name: "annotation-check", version: "1.0.0" }, { capabilities: {} });
    await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
    close = async () => {
      await client.close().catch(() => {});
    };

    tools = (await client.listTools()).tools as typeof tools;
    byName = new Map(tools.map((t) => [t.name, (t.annotations ?? {}) as Hints]));
  }, 30000);

  afterAll(async () => {
    await close();
    if (prevAiJamHome === undefined) delete process.env.AI_JAM_HOME;
    else process.env.AI_JAM_HOME = prevAiJamHome;
    if (tmpHome) rmSync(tmpHome, { recursive: true, force: true });
  });

  it("100% of registered tools expose readOnlyHint/destructiveHint/idempotentHint/openWorldHint as booleans", () => {
    expect(tools.length).toBeGreaterThan(0);

    const offenders: string[] = [];
    for (const tool of tools) {
      const ann = (tool.annotations ?? {}) as Hints;
      for (const hint of BOOLEAN_HINTS) {
        if (typeof ann[hint] !== "boolean") {
          offenders.push(`${tool.name}.${hint}=${JSON.stringify(ann[hint])}`);
        }
      }
    }

    // Every tool, every hint, no exceptions — the whole point of the audit.
    expect(offenders).toEqual([]);
  });

  it("read-only tools never claim to make destructive updates (readOnlyHint ⇒ !destructiveHint)", () => {
    const contradictions = tools
      .filter((t) => {
        const a = (t.annotations ?? {}) as Hints;
        return a.readOnlyHint === true && a.destructiveHint === true;
      })
      .map((t) => t.name);
    expect(contradictions).toEqual([]);
  });

  it("classifies the sentinels correctly — mutating/playback/subprocess/network tools are NOT read-only", () => {
    const readOnly = (name: string): boolean | undefined => byName.get(name)?.readOnlyHint as boolean | undefined;

    // Genuinely read-only queries/renders.
    for (const name of ["list_songs", "song_info", "view_piano_roll", "ensemble_now", "verify_harmony", "sing_along"]) {
      expect(readOnly(name), `${name} should be read-only`).toBe(true);
    }

    // The anti-Caution trap: these LOOK like read-only "view/score" tools but
    // write a temp file or mutate shared state, so they must NOT be read-only.
    for (const name of ["view_scored_piano_roll", "view_spectrogram", "view_guitar_tab", "score_audio_take", "score_performance", "score_last_take"]) {
      expect(readOnly(name), `${name} writes/mutates and must not be read-only`).toBe(false);
    }

    // Playback (device), writers (filesystem), and the LLM makers (network).
    for (const name of ["play_song", "stop_playback", "add_song", "save_practice_note", "reset_keyboard", "auto_reharmonize", "compose_panel"]) {
      expect(readOnly(name), `${name} should not be read-only`).toBe(false);
    }

    // Playback and the LLM makers reach outside the process → open world.
    for (const name of ["play_song", "practice_loop", "auto_reharmonize", "compose_panel"]) {
      expect(byName.get(name)?.openWorldHint, `${name} should be open-world`).toBe(true);
    }
    // Pure local tools stay closed-world even when they read/write local files.
    for (const name of ["list_songs", "add_song", "view_spectrogram", "analyze_audio"]) {
      expect(byName.get(name)?.openWorldHint, `${name} should be closed-world`).toBe(false);
    }

    // Only the reset tools clear existing user state → destructive.
    expect(byName.get("reset_keyboard")?.destructiveHint).toBe(true);
    expect(byName.get("reset_guitar")?.destructiveHint).toBe(true);
    expect(byName.get("add_song")?.destructiveHint).toBe(false);
    expect(byName.get("tune_keyboard")?.destructiveHint).toBe(false);

    // Append/accumulate tools are not idempotent; refuse-duplicate writers are.
    expect(byName.get("save_practice_note")?.idempotentHint).toBe(false);
    expect(byName.get("add_section")?.idempotentHint).toBe(false);
    expect(byName.get("add_song")?.idempotentHint).toBe(true);
  });

  it("hintsForTool throws loudly when asked for an unregistered tool name", async () => {
    const { hintsForTool } = await import("./mcp-server.js");
    expect(() => hintsForTool("__unregistered_probe__")).toThrow(/no behavioural hints declared/);
  });
});
