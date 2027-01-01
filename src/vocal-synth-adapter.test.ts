import { beforeEach, describe, expect, it, vi } from "vitest";
import { createVocalSynthEngine } from "./vocal-synth-adapter.js";

// Exercise only the adapter. No device, voice files or synthesis.
const audio = vi.hoisted(() => ({
  reported: 44100,
  requested: 0,
  engineRate: 0,
  fail: false,
  close: vi.fn(),
  processor: { connect: vi.fn(), disconnect: vi.fn(), onaudioprocess: null as null | ((event: unknown) => void) },
}));

vi.mock("node:fs", () => ({ existsSync: () => true, readdirSync: () => [] }));
vi.mock("@mcptoolshop/vocal-synth-engine/preset/loader", () => ({
  loadVoicePreset: async () => ({ timbres: { test: {} } }),
}));
vi.mock("@mcptoolshop/vocal-synth-engine/engine/live", () => ({
  LiveSynthEngine: class {
    constructor(config: { sampleRateHz: number }) {
      audio.engineRate = config.sampleRateHz;
      if (audio.fail) throw new Error("fixture init failed");
    }
    play() {}
    stop() {}
    render() { return Float32Array.of(0, 0.25, 0, 0); }
  },
}));
vi.mock("node-web-audio-api", () => ({
  AudioContext: class {
    sampleRate = audio.reported;
    currentTime = 0;
    destination = {};
    close = audio.close;
    constructor(options: { sampleRate: number }) { audio.requested = options.sampleRate; }
    createGain() { return { gain: { value: 0 }, connect() {}, disconnect() {} }; }
    createScriptProcessor() { return audio.processor; }
  },
}));

describe("live synth sample rate", () => {
  beforeEach(() => {
    audio.close.mockClear();
    audio.fail = false;
    audio.processor.onaudioprocess = null;
  });

  it.each([
    [44100, 44100],
    [48000, 48000],
    [0, 24000],
    [Number.NaN, 24000],
  ])("uses a context reporting %s Hz to configure the synth at %s Hz", async (reported, expected) => {
    audio.reported = reported;
    const synth = createVocalSynthEngine({ sampleRate: 24000, preset: "fixture" });
    await synth.connect();
    expect(audio.requested).toBe(24000);
    expect(audio.engineRate).toBe(expected);
    const output = new Float32Array(4);
    audio.processor.onaudioprocess!({ outputBuffer: { getChannelData: () => output } });
    expect([...output]).toEqual([0, 0.25, 0, 0]);
    await synth.disconnect();
    expect(audio.close).toHaveBeenCalledOnce();
  });

  it("closes the newly opened context if the synth cannot initialize", async () => {
    audio.reported = 44100;
    audio.fail = true;
    const synth = createVocalSynthEngine({ preset: "fixture" });
    await expect(synth.connect()).rejects.toThrow("fixture init failed");
    expect(synth.status()).toBe("disconnected");
    expect(audio.close).toHaveBeenCalledOnce();
  });
});
