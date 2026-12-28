import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";

function writeMonoPcm16Wav(path: string, samples: Float64Array, sampleRate = 44100): void {
  const dataSize = samples.length * 2;
  const buf = Buffer.alloc(44 + dataSize);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(dataSize, 40);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]!));
    buf.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }
  writeFileSync(path, buf);
}

describe("MCP real-boundary tests for exported jazz & vocals lesson tools", () => {
  let client: Client;
  let tmpDir: string;
  let prevHome: string | undefined;

  beforeAll(async () => {
    tmpDir = mkdtempSync(join(tmpdir(), "ajs-lessons-mcp-"));
    prevHome = process.env.AI_JAM_HOME;
    process.env.AI_JAM_HOME = join(tmpDir, ".ai-jam-sessions");

    const { prepareMcpServer } = await import("../mcp-server.js");
    const server = await prepareMcpServer();
    const [ct, st] = InMemoryTransport.createLinkedPair();
    client = new Client({ name: "lessons-mcp-test", version: "1.0.0" }, { capabilities: {} });
    await Promise.all([server.connect(st), client.connect(ct)]);
  }, 30000);

  afterAll(async () => {
    await client?.close().catch(() => {});
    if (prevHome === undefined) delete process.env.AI_JAM_HOME;
    else process.env.AI_JAM_HOME = prevHome;
    if (tmpDir) rmSync(tmpDir, { recursive: true, force: true });
  });

  it("calls get_production_lessons over live MCP transport", async () => {
    const res = await client.callTool({
      name: "get_production_lessons",
      arguments: { source: "dogfood-jazz-sessions", domain: "two-horn-frontline" },
    });
    const text = (res.content as Array<{ text?: string }>)[0]?.text ?? "";
    expect(text).toContain("JAZZ-002");
    expect(text).toContain("Amber on the Ledger");
  });

  it("calls verify_two_horn_frontline with PAT-044 breathing audit over live MCP transport", async () => {
    const res = await client.callTool({
      name: "verify_two_horn_frontline",
      arguments: {
        trumpet_notes: [
          { startBeat: 0, durationBeat: 1.0, midi: 70 },
          { startBeat: 4, durationBeat: 1.0, midi: 77 },
        ],
        tenor_notes: [
          { startBeat: 0, durationBeat: 1.0, midi: 62 },
          { startBeat: 4, durationBeat: 1.0, midi: 68 },
        ],
        chords: ["Cm9", "Fm9"],
        total_bars: 4,
        sections: [{ name: "bass_feature", startBar: 2, endBar: 4, leadMustLayOut: true }],
      },
    });
    const text = (res.content as Array<{ text?: string }>)[0]?.text ?? "";
    expect(text).toContain("`PASS`");
    expect(text).toContain("Arrangement Breathing (PAT-044)");
  });

  it("calls vocal_studio_scorecard on a real PCM WAV file over live MCP transport", async () => {
    const sr = 44100;
    const totalSec = 2.0;
    const samples = new Float64Array(Math.round(totalSec * sr));
    const f0 = 261.63;
    let ph = 0;
    for (let i = Math.round(0.2 * sr); i < Math.round(1.6 * sr); i++) {
      const t = (i - Math.round(0.2 * sr)) / sr;
      const frac = t / 1.4;
      const vib = Math.max(0, Math.min(1, (frac - 0.25) / 0.25)) * 26 * Math.sin(2 * Math.PI * 5.5 * t);
      ph += (2 * Math.PI * f0 * Math.pow(2, vib / 1200)) / sr;
      const env = Math.min(1, t / 0.03) * Math.min(1, (1.4 - t) / 0.04);
      samples[i] =
        (Math.sin(ph) + 0.45 * Math.sin(2 * ph) + 0.2 * Math.sin(3 * ph)) * env * 0.32;
    }
    const wavPath = join(tmpDir, "clean-hold.wav");
    writeMonoPcm16Wav(wavPath, samples, sr);

    const res = await client.callTool({
      name: "vocal_studio_scorecard",
      arguments: { vocal_path: wavPath, max_rubato_lag_ms: 120 },
    });
    const text = (res.content as Array<{ text?: string }>)[0]?.text ?? "";
    expect(text).toContain("Studio Vocal Readiness Scorecard");
    expect(text).toContain("STUDIO_READY");

    // Also verify invalid score JSON returns clean isError response
    const badRes = await client.callTool({
      name: "vocal_studio_scorecard",
      arguments: { vocal_path: wavPath, score: "{not-json" },
    });
    expect(badRes.isError).toBe(true);
  });
});
