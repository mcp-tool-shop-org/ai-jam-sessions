import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  COMPASS_CLIENTS,
  COMPASS_EMBEDDERS,
  COMPASS_HELP_TEXT,
  COMPASS_MODES,
  COMPASS_RUNNERS,
  JAM_COMPASS_KEYWORDS,
  JAM_STUDIO_SERVER_IDS,
  VOICE_BACKEND_TYPES,
  VOICE_SOUNDBOARD_ENV_KEYS,
  buildCompassClientConfig,
  buildCompassConfig,
  isVoiceBackendUnconfigured,
  parseCompassCliArgs,
  writeCompassConfigFile,
} from "./compass.js";

describe("compass.ts — Tool Compass v2.6+ gateway & client generator", () => {
  it("builds the default jam-studio 4-server bundle with ollama embeddings and 2-hop inline schemas", () => {
    const cfg = buildCompassConfig();
    expect(cfg.embedding_provider).toBe("ollama");
    expect(cfg.ollama_url).toBe("http://localhost:11434");
    expect(cfg.embedding_model).toBe("nomic-embed-text");
    expect(cfg.hybrid_search).toBe(true);
    expect(cfg.progressive_disclosure).toBe(true);
    expect(cfg.compass_inline_schemas_top_n).toBe(2);
    expect(cfg.auto_sync).toBe(true);
    expect(Object.keys(cfg.backends)).toEqual([...JAM_STUDIO_SERVER_IDS]);

    expect(cfg.backends.jam.command).toBe("npx");
    expect(cfg.backends.jam.args).toEqual(["-y", "-p", "@mcptoolshop/ai-jam-sessions", "ai-jam-sessions-mcp"]);
    expect(cfg.backends.jam.default_timeout).toBe(60.0);
    expect(cfg.backends.jam.category).toBe("music");
    expect(cfg.backends.jam.keywords).toEqual([...JAM_COMPASS_KEYWORDS]);
    expect(cfg.backends.voice.category).toBe("voice");
    expect(cfg.backends.humor.category).toBe("creative");
    expect(cfg.backends.intern.category).toBe("ai");
  });

  it("supports solo mode, local dist/mcp-server.js wiring, and explicit server subsets", () => {
    const solo = buildCompassConfig({
      mode: "solo",
      local: true,
      localServerPath: "/workspace/ai-jam-sessions/dist/mcp-server.js",
      inlineSchemasTopN: 3,
    });
    expect(Object.keys(solo.backends)).toEqual(["jam"]);
    expect(solo.backends.jam.command).toBe("node");
    expect(solo.backends.jam.args).toEqual(["/workspace/ai-jam-sessions/dist/mcp-server.js"]);
    expect(solo.compass_inline_schemas_top_n).toBe(3);

    const defaultLocal = buildCompassConfig({ mode: "solo", local: true });
    expect(defaultLocal.backends.jam.command).toBe("node");
    expect(defaultLocal.backends.jam.args[0]).toMatch(/dist[\\/]mcp-server\.js$/);

    const subset = buildCompassConfig({ servers: ["jam", "voice", "jam"] });
    expect(Object.keys(subset.backends)).toEqual(["jam", "voice"]);
  });

  it("supports npu, openai-compatible, and hash embedder profiles matching tool-compass init", () => {
    const npu = buildCompassConfig({ embedder: "npu" });
    expect(npu.embedding_provider).toBe("ollama");
    expect(npu.ollama_url).toBe("http://127.0.0.1:11491");
    expect(npu.embedding_model).toBe("bge-base-en-v1.5");
    expect(npu.embedding_query_prefix).toBe("");
    expect(npu.embedding_document_prefix).toBe("");

    const openaiDefault = buildCompassConfig({ embedder: "openai-compatible" });
    expect(openaiDefault.embedding_provider).toBe("openai-compatible");
    expect(openaiDefault.embedding_base_url).toBe("http://127.0.0.1:1234");
    expect(openaiDefault.embedding_model).toBe("text-embedding-3-small");

    const openaiCustom = buildCompassConfig({
      embedder: "openai-compatible",
      embedUrl: "http://127.0.0.1:9090",
      embedModel: "custom-embed-v1",
    });
    expect(openaiCustom.embedding_base_url).toBe("http://127.0.0.1:9090");
    expect(openaiCustom.embedding_model).toBe("custom-embed-v1");

    const hash = buildCompassConfig({ embedder: "hash", inlineSchemasTopN: 0 });
    expect(hash.embedding_provider).toBe("hash");
    expect(hash.ollama_url).toBeUndefined();
    expect(hash.embedding_base_url).toBeUndefined();
    expect(hash.compass_inline_schemas_top_n).toBe(0);
  });

  it("rejects invalid mode, embedder, inlineSchemasTopN, or server IDs in buildCompassConfig", () => {
    expect(() => buildCompassConfig({ mode: "bad" as never })).toThrow(/Unknown compass mode/);
    expect(() => buildCompassConfig({ embedder: "bad" as never })).toThrow(/Unknown compass embedder/);
    expect(() => buildCompassConfig({ inlineSchemasTopN: -1 })).toThrow(/Invalid --inline-schemas/);
    expect(() => buildCompassConfig({ inlineSchemasTopN: 11 })).toThrow(/Invalid --inline-schemas/);
    expect(() => buildCompassConfig({ inlineSchemasTopN: 1.5 })).toThrow(/Invalid --inline-schemas/);
    expect(() => buildCompassConfig({ servers: [] })).toThrow(/at least one server/);
    expect(() => buildCompassConfig({ servers: ["jam", "nope" as never] })).toThrow(/Unknown studio server/);
  });

  it("builds MCP client manifests across claude, antigravity, cursor, and vscode across all 4 runners", () => {
    for (const client of COMPASS_CLIENTS) {
      for (const runner of COMPASS_RUNNERS) {
        const snippet = buildCompassClientConfig({
          client,
          runner,
          configPath: "/etc/compass/compass_config.json",
          serverName: "jam-compass",
        });
        const root =
          client === "vscode"
            ? ((snippet.mcp as Record<string, unknown>).servers as Record<string, Record<string, unknown>>)
            : (snippet.mcpServers as Record<string, Record<string, unknown>>);
        expect(root).toBeDefined();
        const entry = root["jam-compass"];
        expect(entry).toBeDefined();
        if (runner === "docker") {
          expect(entry.command).toBe("docker");
          expect(entry.args).toContain("ghcr.io/mcp-tool-shop-org/tool-compass:gateway");
        } else {
          expect((entry.args as string[])).toContain("serve");
          expect(entry.env).toEqual({ TOOL_COMPASS_CONFIG: "/etc/compass/compass_config.json" });
        }
      }
    }

    const defaults = buildCompassClientConfig();
    expect((defaults.mcpServers as Record<string, unknown>)["tool-compass"]).toBeDefined();

    expect(() => buildCompassClientConfig({ client: "vim" as never })).toThrow(/Unknown --client/);
    expect(() => buildCompassClientConfig({ runner: "bunx" as never })).toThrow(/Unknown --runner/);
  });

  it("writes compass_config.json atomically and creates parent directories", () => {
    const dir = mkdtempSync(join(tmpdir(), "ajs-compass-test-"));
    try {
      const target = join(dir, "nested", "compass_config.json");
      const cfg = buildCompassConfig({ mode: "solo", embedder: "npu" });
      const writtenPath = writeCompassConfigFile(target, cfg);
      expect(existsSync(writtenPath)).toBe(true);
      const parsed = JSON.parse(readFileSync(writtenPath, "utf8")) as ReturnType<typeof buildCompassConfig>;
      expect(parsed.embedding_provider).toBe("ollama");
      expect(parsed.ollama_url).toBe("http://127.0.0.1:11491");
      expect(Object.keys(parsed.backends)).toEqual(["jam"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("parses valid CLI flags and rejects malformed flag combinations cleanly", () => {
    expect(COMPASS_MODES).toContain("jam-studio");
    expect(COMPASS_EMBEDDERS).toContain("npu");
    expect(COMPASS_HELP_TEXT).toContain("Usage: ai-jam-sessions compass");

    const help = parseCompassCliArgs(["--help"]);
    expect(help.help).toBe(true);

    const parsed = parseCompassCliArgs([
      "--mode",
      "solo",
      "--servers",
      "jam,voice,jam",
      "--embedder",
      "npu",
      "--embed-url",
      "http://127.0.0.1:11491",
      "--embed-model",
      "bge-base-en-v1.5",
      "--inline-schemas",
      "4",
      "--local",
      "--out",
      "compass.json",
      "--client",
      "antigravity",
      "--runner",
      "uvx",
    ]);
    expect(parsed).toEqual({
      help: false,
      mode: "solo",
      servers: ["jam", "voice"],
      embedder: "npu",
      embedUrl: "http://127.0.0.1:11491",
      embedModel: "bge-base-en-v1.5",
      inlineSchemasTopN: 4,
      local: true,
      outPath: "compass.json",
      client: "antigravity",
      runner: "uvx",
    });

    expect(() => parseCompassCliArgs(["--unknown"])).toThrow(/Unknown compass option/);
    expect(() => parseCompassCliArgs(["--mode"])).toThrow(/Missing value for --mode/);
    expect(() => parseCompassCliArgs(["--mode", "--local"])).toThrow(/Missing value for --mode/);
    expect(() => parseCompassCliArgs(["--mode", "wrong"])).toThrow(/Unknown --mode/);
    expect(() => parseCompassCliArgs(["--embedder", "wrong"])).toThrow(/Unknown --embedder/);
    expect(() => parseCompassCliArgs(["--runner", "wrong"])).toThrow(/Unknown --runner/);
    expect(() => parseCompassCliArgs(["--client", "wrong"])).toThrow(/Unknown --client/);
    expect(() => parseCompassCliArgs(["--inline-schemas", "abc"])).toThrow(/Invalid --inline-schemas/);
    expect(() => parseCompassCliArgs(["--inline-schemas", "12"])).toThrow(/Invalid --inline-schemas/);
    expect(() => parseCompassCliArgs(["--servers", ",,,"])).toThrow(/at least one server/);
    expect(() => parseCompassCliArgs(["--servers", "jam,unknown"])).toThrow(/Unknown studio server/);
    expect(() => parseCompassCliArgs(["--voice-backend", "bogus"])).toThrow(/Unknown --voice-backend/);
  });

  it("wires voice backend flags & non-secret env vars and never writes VOICE_SOUNDBOARD_TTS_TOKEN (Bug 4)", () => {
    expect([...VOICE_BACKEND_TYPES]).toEqual(["http", "python", "mock", "none"]);
    expect(VOICE_SOUNDBOARD_ENV_KEYS).not.toContain("VOICE_SOUNDBOARD_TTS_TOKEN");

    // Clean env -> voice is unconfigured
    const unconfigured = buildCompassConfig({ env: {} });
    expect(isVoiceBackendUnconfigured(unconfigured)).toBe(true);
    expect(unconfigured.backends.voice.env).toEqual({});
    expect(unconfigured.backends.voice.args).toEqual(["-y", "@mcptoolshop/voice-soundboard-mcp"]);

    // Solo mode (no voice backend) -> never flagged as unconfigured
    expect(isVoiceBackendUnconfigured(buildCompassConfig({ mode: "solo", env: {} }))).toBe(false);

    // Non-secret env forwarding + secret token strictly excluded
    const fromEnv = buildCompassConfig({
      env: {
        VOICE_SOUNDBOARD_TTS_URL: "http://127.0.0.1:8880",
        VOICE_SOUNDBOARD_PYTHON: "/opt/venv/bin/python",
        VOICE_SOUNDBOARD_PYTHON_MODULE: "voice_soundboard.bridge",
        VOICE_SOUNDBOARD_OUTPUT_DIR: "/tmp/voice-out",
        VOICE_SOUNDBOARD_TTS_TOKEN: "super-secret-bearer-token",
      },
    });
    expect(isVoiceBackendUnconfigured(fromEnv)).toBe(false);
    expect(fromEnv.backends.voice.env).toEqual({
      VOICE_SOUNDBOARD_TTS_URL: "http://127.0.0.1:8880",
      VOICE_SOUNDBOARD_PYTHON: "/opt/venv/bin/python",
      VOICE_SOUNDBOARD_PYTHON_MODULE: "voice_soundboard.bridge",
      VOICE_SOUNDBOARD_OUTPUT_DIR: "/tmp/voice-out",
    });
    expect(JSON.stringify(fromEnv)).not.toContain("super-secret-bearer-token");
    expect(JSON.stringify(fromEnv)).not.toContain("VOICE_SOUNDBOARD_TTS_TOKEN");

    // Explicit CLI flags override env and emit --backend=<type>
    const parsedVoice = parseCompassCliArgs([
      "--tts-url",
      "http://127.0.0.1:9999",
      "--voice-backend",
      "python",
      "--voice-python",
      "/custom/python3",
    ]);
    expect(parsedVoice.ttsUrl).toBe("http://127.0.0.1:9999");
    expect(parsedVoice.voiceBackend).toBe("python");
    expect(parsedVoice.voicePython).toBe("/custom/python3");

    const fromFlags = buildCompassConfig({
      ttsUrl: parsedVoice.ttsUrl,
      voiceBackend: parsedVoice.voiceBackend,
      voicePython: parsedVoice.voicePython,
      env: {
        VOICE_SOUNDBOARD_TTS_URL: "http://env-should-be-overridden",
        VOICE_SOUNDBOARD_PYTHON: "/env-python",
        VOICE_SOUNDBOARD_TTS_TOKEN: "still-never-written",
      },
    });
    expect(isVoiceBackendUnconfigured(fromFlags)).toBe(false);
    expect(fromFlags.backends.voice.args).toEqual(["-y", "@mcptoolshop/voice-soundboard-mcp", "--backend=python"]);
    expect(fromFlags.backends.voice.env).toEqual({
      VOICE_SOUNDBOARD_TTS_URL: "http://127.0.0.1:9999",
      VOICE_SOUNDBOARD_PYTHON: "/custom/python3",
    });

    // Explicit --voice-backend=mock marks voice backend configured (no false warning)
    const explicitMock = buildCompassConfig({ voiceBackend: "mock", env: {} });
    expect(isVoiceBackendUnconfigured(explicitMock)).toBe(false);
    expect(explicitMock.backends.voice.args).toContain("--backend=mock");

    // Invalid voiceBackend rejected by buildCompassConfig
    expect(() => buildCompassConfig({ voiceBackend: "invalid" as never, env: {} })).toThrow(/Unknown --voice-backend/);
  });
});
