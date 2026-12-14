import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { PLAYBACK_ENGINE_IDS, ENGINE_IDS, ENGINE_LABELS, type PlaybackEngineId, type VmpkConnector } from "./types.js";
import { rosterFor, soloInstrument } from "./audio/roster.js";

const created = vi.hoisted(() => ({
  calls: [] as Array<{ factory: string; args: unknown[] }>,
}));

function stubEngine(tag: string): VmpkConnector {
  return {
    async connect() {},
    async disconnect() {},
    status: () => "connected",
    listPorts: () => [tag],
    noteOn() {},
    noteOff() {},
    allNotesOff() {},
    async playNote() {},
    createTapOutput: () => ({ tag }),
  };
}

vi.mock("./audio-engine.js", () => ({
  createAudioEngine: (...args: unknown[]) => {
    created.calls.push({ factory: "piano", args });
    return stubEngine("piano");
  },
}));
vi.mock("./sample-engine.js", () => ({
  createSampleEngine: (...args: unknown[]) => {
    created.calls.push({ factory: "sample", args });
    return stubEngine("sample");
  },
}));
vi.mock("./vocal-engine.js", () => ({
  createVocalEngine: (...args: unknown[]) => {
    created.calls.push({ factory: "vocal", args });
    return stubEngine("vocal");
  },
}));
vi.mock("./vocal-tract-engine.js", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./vocal-tract-engine.js")>();
  return {
    ...actual,
    createTractEngine: (...args: unknown[]) => {
      created.calls.push({ factory: "tract", args });
      return stubEngine("tract");
    },
  };
});
vi.mock("./guitar-engine.js", () => ({
  createGuitarEngine: (...args: unknown[]) => {
    created.calls.push({ factory: "guitar", args });
    return stubEngine("guitar");
  },
}));
vi.mock("./vocal-synth-adapter.js", () => ({
  createVocalSynthEngine: (...args: unknown[]) => {
    created.calls.push({ factory: "synth", args });
    return stubEngine("synth");
  },
}));

import { createPlaybackEngine, SamplePackMissingError } from "./playback-engines.js";

describe("playback-engines unified 9-engine factory", () => {
  let savedSamplesDir: string | undefined;
  let tmpSamplesRoot: string | null = null;

  beforeEach(() => {
    created.calls.length = 0;
    savedSamplesDir = process.env.AI_JAM_SAMPLES_DIR;
    delete process.env.AI_JAM_SAMPLES_DIR;
  });

  afterEach(() => {
    if (savedSamplesDir === undefined) delete process.env.AI_JAM_SAMPLES_DIR;
    else process.env.AI_JAM_SAMPLES_DIR = savedSamplesDir;
    if (tmpSamplesRoot) {
      rmSync(tmpSamplesRoot, { recursive: true, force: true });
      tmpSamplesRoot = null;
    }
  });

  function installFakeSamplePack(): string {
    tmpSamplesRoot = mkdtempSync(join(tmpdir(), "ai-jam-samples-"));
    mkdirSync(join(tmpSamplesRoot, "sfz_minimum"), { recursive: true });
    writeFileSync(join(tmpSamplesRoot, "sfz_minimum", "Accurate-SalamanderGrandPiano_flat.Recommended.sfz"), "");
    process.env.AI_JAM_SAMPLES_DIR = tmpSamplesRoot;
    return tmpSamplesRoot;
  }

  it("canonical PLAYBACK_ENGINE_IDS and ENGINE_IDS list all 9 engines with labels", () => {
    expect([...PLAYBACK_ENGINE_IDS]).toEqual([
      "piano",
      "sample",
      "vocal",
      "tract",
      "synth",
      "piano+synth",
      "vocal+synth",
      "guitar",
      "guitar+synth",
    ]);
    expect(ENGINE_IDS).toBe(PLAYBACK_ENGINE_IDS);
    for (const id of PLAYBACK_ENGINE_IDS) {
      expect(ENGINE_LABELS[id]).toBeTruthy();
      expect(soloInstrument(id)).toEqual({ id, label: ENGINE_LABELS[id] });
    }
  });

  it("instantiates all 6 solo engines with single-row rosters", () => {
    installFakeSamplePack();
    const soloIds: PlaybackEngineId[] = ["piano", "sample", "vocal", "tract", "synth", "guitar"];
    for (const id of soloIds) {
      const conn = createPlaybackEngine({
        engine: id,
        keyboard: "upright",
        guitarVoice: "electric-jazz",
        tractVoice: "alto",
      });
      const roster = rosterFor(conn, soloInstrument(id));
      expect(roster).toHaveLength(1);
      expect(roster[0].id).toBe(id);
      expect(roster[0].label).toBe(ENGINE_LABELS[id]);
      expect(typeof roster[0].createTapOutput).toBe("function");
    }
    expect(created.calls.map((c) => c.factory)).toEqual(["piano", "sample", "vocal", "tract", "synth", "guitar"]);
  });

  it("throws SamplePackMissingError when sample is requested without an installed pack", () => {
    expect(() => createPlaybackEngine({ engine: "sample" })).toThrow(SamplePackMissingError);
  });

  it("layered engines expose two distinct roster children with independent taps", () => {
    // 1. piano+synth without sample pack -> oscillator piano + vocal-synth
    const pianoSynthOsc = createPlaybackEngine({ engine: "piano+synth" });
    const psOscRoster = rosterFor(pianoSynthOsc, soloInstrument("piano+synth"));
    expect(psOscRoster.map((r) => ({ id: r.id, label: r.label }))).toEqual([
      { id: "piano", label: ENGINE_LABELS.piano },
      { id: "synth", label: "vocal-synth" },
    ]);
    expect(typeof psOscRoster[0].createTapOutput).toBe("function");
    expect(typeof psOscRoster[1].createTapOutput).toBe("function");

    // 2. piano+synth with explicit keyboard override
    const pianoSynthHonky = createPlaybackEngine({ engine: "piano+synth", keyboard: "honkytonk" });
    const psHonkyRoster = rosterFor(pianoSynthHonky, soloInstrument("piano+synth"));
    expect(psHonkyRoster[0]).toMatchObject({ id: "piano", label: "honkytonk piano" });

    // 3. piano+synth with installed sample pack and no explicit keyboard -> sampled piano + vocal-synth
    installFakeSamplePack();
    created.calls.length = 0;
    const pianoSynthSample = createPlaybackEngine({ engine: "piano+synth" });
    const psSampleRoster = rosterFor(pianoSynthSample, soloInstrument("piano+synth"));
    expect(psSampleRoster.map((r) => ({ id: r.id, label: r.label }))).toEqual([
      { id: "piano", label: ENGINE_LABELS.sample },
      { id: "synth", label: "vocal-synth" },
    ]);
    expect(created.calls.map((c) => c.factory)).toEqual(["sample", "synth"]);

    // 4. vocal+synth
    const vocalSynth = createPlaybackEngine({ engine: "vocal+synth" });
    const vsRoster = rosterFor(vocalSynth, soloInstrument("vocal+synth"));
    expect(vsRoster.map((r) => ({ id: r.id, label: r.label }))).toEqual([
      { id: "vocal", label: ENGINE_LABELS.vocal },
      { id: "synth", label: "vocal-synth" },
    ]);

    // 5. guitar+synth (default voice + explicit voice)
    const guitarSynthDefault = createPlaybackEngine({ engine: "guitar+synth" });
    expect(rosterFor(guitarSynthDefault, soloInstrument("guitar+synth")).map((r) => ({ id: r.id, label: r.label }))).toEqual([
      { id: "guitar", label: ENGINE_LABELS.guitar },
      { id: "synth", label: "vocal-synth" },
    ]);

    const guitarSynthJazz = createPlaybackEngine({ engine: "guitar+synth", guitarVoice: "electric-jazz" });
    expect(rosterFor(guitarSynthJazz, soloInstrument("guitar+synth")).map((r) => ({ id: r.id, label: r.label }))).toEqual([
      { id: "guitar", label: "electric-jazz guitar" },
      { id: "synth", label: "vocal-synth" },
    ]);
    const synthCalls = created.calls.filter((c) => c.factory === "synth");
    const lastSynthOpts = synthCalls[synthCalls.length - 1]?.args[0] as Record<string, unknown>;
    expect(lastSynthOpts).toMatchObject({
      preset: "kokoro-af-heart",
      blockSize: 1024,
      masterGain: 0.45,
      lowpassHz: 1600,
      minMidi: 48,
      releaseMs: 350,
      vibrato: { rateHz: 4.5, depthCents: 4, onsetSec: 0.4 },
    });
  });

  it("MCP play_song and practice_loop engine enums match CLI PLAYBACK_ENGINE_IDS", async () => {
    const { server } = await import("./mcp-server.js");
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const client = new Client({ name: "engine-parity-test", version: "1.0.0" });
    await Promise.all([client.connect(clientTransport), server.connect(serverTransport)]);
    try {
      const { tools } = await client.listTools();
      for (const toolName of ["play_song", "practice_loop", "practice_setup"] as const) {
        const tool = tools.find((t) => t.name === toolName);
        expect(tool, `${toolName} should be registered`).toBeDefined();
        const engineProp = (tool!.inputSchema.properties as Record<string, { enum?: string[] }>)?.engine;
        expect(engineProp?.enum, `${toolName}.engine.enum should match PLAYBACK_ENGINE_IDS`).toEqual([
          ...PLAYBACK_ENGINE_IDS,
        ]);
      }
    } finally {
      await client.close();
      await server.close();
    }
  });
});
