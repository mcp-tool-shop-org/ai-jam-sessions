// ─── ai-jam-sessions: Tool Compass (v2.6+) Progressive Discovery ────────────
//
// Generates `compass_config.json` gateway manifests and MCP client snippets
// (`claude`, `antigravity`, `cursor`, `vscode`) for routing AI Jam Sessions'
// 58 MCP tools — either standalone (`solo`) or paired with sibling studio
// servers (`jam-studio`: Voice Soundboard, Sensor Humor, Ollama Intern) —
// through `@mcptoolshop/tool-compass` (`tool-compass >= 2.6.0`).
//
// Schema parity: matches `CompassConfig.from_dict()` and `tool-compass init`
// (`embedding_provider`, `default_timeout`, `TOOL_COMPASS_CONFIG`, and
// `tool-compass serve`). Pure & zero-network: touches disk only when
// `writeCompassConfigFile` is explicitly called with a `--out` path.
// ─────────────────────────────────────────────────────────────────────────────

import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const COMPASS_MODES = ["jam-studio", "solo"] as const;
export type CompassMode = (typeof COMPASS_MODES)[number];

export const COMPASS_EMBEDDERS = ["ollama", "npu", "openai-compatible", "hash"] as const;
export type CompassEmbedder = (typeof COMPASS_EMBEDDERS)[number];

export const COMPASS_CLIENTS = ["claude", "antigravity", "cursor", "vscode"] as const;
export type CompassClient = (typeof COMPASS_CLIENTS)[number];

export const COMPASS_RUNNERS = ["npx", "uvx", "python", "docker"] as const;
export type CompassRunner = (typeof COMPASS_RUNNERS)[number];

export const JAM_STUDIO_SERVER_IDS = ["jam", "voice", "humor", "intern"] as const;
export type JamStudioServerId = (typeof JAM_STUDIO_SERVER_IDS)[number];

export const VOICE_BACKEND_TYPES = ["http", "python", "mock", "none"] as const;
export type VoiceBackendType = (typeof VOICE_BACKEND_TYPES)[number];

/**
 * Non-secret Voice Soundboard environment variables forwarded into
 * `backends.voice.env` when present. `VOICE_SOUNDBOARD_TTS_TOKEN` is
 * intentionally excluded so secrets are never written to generated configs.
 */
export const VOICE_SOUNDBOARD_ENV_KEYS = [
  "VOICE_SOUNDBOARD_TTS_URL",
  "VOICE_SOUNDBOARD_PYTHON",
  "VOICE_SOUNDBOARD_PYTHON_MODULE",
  "VOICE_SOUNDBOARD_OUTPUT_DIR",
] as const;

/**
 * Curated domain keywords spanning all eight AI Jam Sessions MCP categories
 * (Learn, Play, Practice, Sing, Guitar, Build, Score, Listen) and native
 * multimodal outputs (SVG piano rolls, HTML guitar tabs, PNG CQT spectrograms).
 */
export const JAM_COMPASS_KEYWORDS: readonly string[] = [
  "music",
  "piano",
  "guitar",
  "midi",
  "sheet-music",
  "song",
  "chords",
  "harmony",
  "reharmonize",
  "voice-leading",
  "piano-roll",
  "tablature",
  "tab",
  "svg",
  "singing",
  "vocals",
  "lyrics",
  "solfege",
  "kokoro",
  "soulx",
  "practice",
  "metronome",
  "tempo",
  "tuning",
  "audio",
  "wav",
  "spectrogram",
  "cqt",
  "lufs",
  "loudness",
  "pitch",
  "onset",
  "transcribe",
  "loop-seam",
  "balance",
  "ensemble",
  "journal",
  "vocal-critic",
  "preflight",
  "intonation",
  "vibrato",
  "consonance",
];

export interface CompassStdioBackend {
  type: "stdio";
  command: string;
  args: string[];
  env: Record<string, string>;
  default_timeout: number;
  description: string;
  category: string;
  keywords: string[];
}

export interface CompassGatewayConfig {
  embedding_provider: "ollama" | "openai-compatible" | "hash";
  ollama_url?: string;
  embedding_base_url?: string;
  embedding_model?: string;
  embedding_query_prefix?: string;
  embedding_document_prefix?: string;
  default_top_k: number;
  min_confidence: number;
  hybrid_search: boolean;
  progressive_disclosure: boolean;
  compass_inline_schemas_top_n: number;
  auto_sync: boolean;
  backends: Record<string, CompassStdioBackend>;
}

export interface BuildCompassConfigOptions {
  /** `jam-studio` (4-server creative music + voice + humor + intern bundle) or `solo` (AI Jam Sessions only). Default: `jam-studio`. */
  mode?: CompassMode;
  /** Optional explicit subset of server IDs (`jam`, `voice`, `humor`, `intern`). Overrides `mode` when provided. */
  servers?: readonly JamStudioServerId[];
  /** Embedding backend (`ollama`, `npu` for Intel AI Boost `npu-serve` at 127.0.0.1:11491, `openai-compatible`, or `hash`). Default: `ollama`. */
  embedder?: CompassEmbedder;
  /** Optional custom embedding endpoint URL. */
  embedUrl?: string;
  /** Optional custom embedding model identifier. */
  embedModel?: string;
  /** Number of top `compass()` matches that inline full JSON schemas automatically (0..10). Default: `2`. */
  inlineSchemasTopN?: number;
  /** Point the `jam` backend at a local `dist/mcp-server.js` checkout instead of `npx @mcptoolshop/ai-jam-sessions`. Default: `false`. */
  local?: boolean;
  /** Explicit path used when `local: true`. Defaults to `<packageRoot>/dist/mcp-server.js`. */
  localServerPath?: string;
  /** Explicit Voice Soundboard HTTP TTS endpoint (`VOICE_SOUNDBOARD_TTS_URL`). Overrides env. */
  ttsUrl?: string;
  /** Explicit Voice Soundboard backend (`http`, `python`, `mock`, `none`). Passed as `--backend=<type>`. */
  voiceBackend?: VoiceBackendType;
  /** Explicit Python executable path for Voice Soundboard (`VOICE_SOUNDBOARD_PYTHON`). Overrides env. */
  voicePython?: string;
  /** Optional environment map for pure testing (defaults to `process.env`). */
  env?: NodeJS.ProcessEnv;
}

export interface BuildCompassClientConfigOptions {
  /** Target MCP client (`claude`, `antigravity`, `cursor`, or `vscode`). Default: `claude`. */
  client?: CompassClient;
  /** How to launch the `tool-compass` gateway (`npx`, `uvx`, `python`, or `docker`). Default: `npx`. */
  runner?: CompassRunner;
  /** Path to `compass_config.json` injected via `TOOL_COMPASS_CONFIG`. Default: `./compass_config.json`. */
  configPath?: string;
  /** Server key registered in the client manifest. Default: `tool-compass`. */
  serverName?: string;
}

export interface ParsedCompassCliArgs {
  help: boolean;
  mode: CompassMode;
  servers?: JamStudioServerId[];
  embedder: CompassEmbedder;
  embedUrl?: string;
  embedModel?: string;
  inlineSchemasTopN: number;
  local: boolean;
  outPath?: string;
  client?: CompassClient;
  runner: CompassRunner;
  ttsUrl?: string;
  voiceBackend?: VoiceBackendType;
  voicePython?: string;
}

export const COMPASS_HELP_TEXT = `Usage: ai-jam-sessions compass [options]

Generate a Tool Compass (v2.6+) semantic MCP gateway configuration for
AI Jam Sessions' 58 tools — standalone (--mode solo) or paired with sibling
studio servers (--mode jam-studio: jam, voice, humor, intern).

Options:
  --mode <jam-studio|solo>             Preset bundle (default: jam-studio)
  --servers <id,id,...>                Explicit server subset (jam,voice,humor,intern)
  --embedder <ollama|npu|openai-compatible|hash>
                                       Embedding backend (default: ollama; npu targets
                                       Intel AI Boost npu-serve on 127.0.0.1:11491)
  --embed-url <url>                    Override embedding base URL
  --embed-model <model>                Override embedding model name
  --inline-schemas <0..10>             Top-N compass() matches with inlined schemas (default: 2)
  --tts-url <url>                      Voice Soundboard TTS HTTP endpoint (VOICE_SOUNDBOARD_TTS_URL)
  --voice-backend <http|python|mock|none>
                                       Voice Soundboard backend (--backend=<type>)
  --voice-python <path>                Python executable for Voice Soundboard (VOICE_SOUNDBOARD_PYTHON)
  --local                              Point jam backend at local dist/mcp-server.js
  --out <file.json>                    Write compass_config.json to disk
  --client <claude|antigravity|cursor|vscode>
                                       Print MCP client config pointing at tool-compass
  --runner <npx|uvx|python|docker>     Gateway launcher for --client (default: npx)
  -h, --help                           Show this help

Examples:
  ai-jam-sessions compass --out compass_config.json
  ai-jam-sessions compass --tts-url http://127.0.0.1:8880 --out compass_config.json
  ai-jam-sessions compass --voice-backend python --voice-python /path/to/python --out compass_config.json
  ai-jam-sessions compass --mode solo --embedder npu --out compass_config.json
  ai-jam-sessions compass --out compass_config.json --client antigravity
  ai-jam-sessions compass --mode solo --local --embedder hash --client claude
`;

function defaultLocalMcpServerPath(): string {
  const here = dirname(fileURLToPath(import.meta.url));
  return resolve(join(here, "..", "dist", "mcp-server.js"));
}

function buildVoiceBackendOptions(options: BuildCompassConfigOptions): {
  args: string[];
  env: Record<string, string>;
} {
  const sourceEnv = options.env ?? process.env;
  const env: Record<string, string> = {};
  for (const key of VOICE_SOUNDBOARD_ENV_KEYS) {
    const val = sourceEnv[key];
    if (typeof val === "string" && val.trim().length > 0) {
      env[key] = val.trim();
    }
  }
  if (options.ttsUrl !== undefined && options.ttsUrl.trim().length > 0) {
    env.VOICE_SOUNDBOARD_TTS_URL = options.ttsUrl.trim();
  }
  if (options.voicePython !== undefined && options.voicePython.trim().length > 0) {
    env.VOICE_SOUNDBOARD_PYTHON = options.voicePython.trim();
  }

  const args = ["-y", "@mcptoolshop/voice-soundboard-mcp"];
  if (options.voiceBackend !== undefined) {
    args.push(`--backend=${options.voiceBackend}`);
  }
  return { args, env };
}

function buildStudioBackendCatalog(
  local: boolean,
  localServerPath?: string,
  voiceOverrides: { args: string[]; env: Record<string, string> } = {
    args: ["-y", "@mcptoolshop/voice-soundboard-mcp"],
    env: {},
  },
): Record<JamStudioServerId, CompassStdioBackend> {
  const jamCommand = local ? "node" : "npx";
  const jamArgs = local
    ? [localServerPath ?? defaultLocalMcpServerPath()]
    : ["-y", "-p", "@mcptoolshop/ai-jam-sessions", "ai-jam-sessions-mcp"];

  return {
    jam: {
      type: "stdio",
      command: jamCommand,
      args: jamArgs,
      env: {},
      default_timeout: 60.0,
      category: "music",
      description:
        "AI Jam Sessions (58 tools across Learn, Play, Practice, Sing, Guitar, Build, Score, and Listen): piano & guitar synthesis, 109 annotated MIDI songs, SVG piano rolls, interactive HTML guitar tablature, vocal tract & score-clock singing, 5-pillar vocal craft critic & pre-GPU melodic preflight, CQT PNG spectrograms, BS.1770-4 LUFS & loop-seam audio QA, monophonic pitch/onset transcription, ear-graded performance scoring, and live ensemble inspection.",
      keywords: [...JAM_COMPASS_KEYWORDS],
    },
    voice: {
      type: "stdio",
      command: "npx",
      args: voiceOverrides.args,
      env: voiceOverrides.env,
      default_timeout: 30.0,
      category: "voice",
      description:
        "Voice Soundboard: low-latency text-to-speech narration, spoken teaching cues, expressive presets, dialogue synthesis, and -18 LUFS loudness-normalized voice playback.",
      keywords: ["tts", "voice", "speech", "speak", "narrate", "soundboard", "prosody", "dialogue", "announcer"],
    },
    humor: {
      type: "stdio",
      command: "npx",
      args: ["-y", "@mcptoolshop/sensor-humor"],
      env: {},
      default_timeout: 30.0,
      category: "creative",
      description:
        "Sensor Humor: character-first comedic bandmate commentary, session reactions, playful critiques, mood direction, and utterance-adaptive voice prosody cues.",
      keywords: ["humor", "comedy", "joke", "roast", "sidekick", "improv", "banter", "character", "mood"],
    },
    intern: {
      type: "stdio",
      command: "npx",
      args: ["-y", "ollama-intern-mcp"],
      env: {},
      default_timeout: 60.0,
      category: "ai",
      description:
        "Ollama Intern: 28 local-LLM delegation tools for bulk lyric, harmonic, annotation, and repository analysis without burning frontier context.",
      keywords: ["ollama", "intern", "local-llm", "summarize", "batch", "analyze", "delegate", "brief"],
    },
  };
}

/** Build a `tool-compass` v2.6+ gateway configuration object matching `CompassConfig.from_dict()`. */
export function buildCompassConfig(options: BuildCompassConfigOptions = {}): CompassGatewayConfig {
  const mode = options.mode ?? "jam-studio";
  if (!COMPASS_MODES.includes(mode)) {
    throw new Error(`Unknown compass mode: "${String(mode)}". Available: ${COMPASS_MODES.join(", ")}`);
  }

  const embedder = options.embedder ?? "ollama";
  if (!COMPASS_EMBEDDERS.includes(embedder)) {
    throw new Error(`Unknown compass embedder: "${String(embedder)}". Available: ${COMPASS_EMBEDDERS.join(", ")}`);
  }

  const inlineSchemasTopN = options.inlineSchemasTopN ?? 2;
  if (!Number.isInteger(inlineSchemasTopN) || inlineSchemasTopN < 0 || inlineSchemasTopN > 10) {
    throw new Error(`Invalid --inline-schemas: "${String(inlineSchemasTopN)}". Must be an integer between 0 and 10.`);
  }

  if (options.voiceBackend !== undefined && !VOICE_BACKEND_TYPES.includes(options.voiceBackend)) {
    throw new Error(`Unknown --voice-backend: "${String(options.voiceBackend)}". Available: ${VOICE_BACKEND_TYPES.join(", ")}`);
  }

  let selectedIds: JamStudioServerId[];
  if (options.servers !== undefined) {
    if (options.servers.length === 0) {
      throw new Error(`--servers must include at least one server (${JAM_STUDIO_SERVER_IDS.join(", ")}).`);
    }
    const deduped: JamStudioServerId[] = [];
    for (const raw of options.servers) {
      if (!JAM_STUDIO_SERVER_IDS.includes(raw)) {
        throw new Error(`Unknown studio server "${String(raw)}". Available: ${JAM_STUDIO_SERVER_IDS.join(", ")}`);
      }
      if (!deduped.includes(raw)) deduped.push(raw);
    }
    selectedIds = deduped;
  } else {
    selectedIds = mode === "solo" ? ["jam"] : [...JAM_STUDIO_SERVER_IDS];
  }

  const voiceOverrides = buildVoiceBackendOptions(options);
  const catalog = buildStudioBackendCatalog(Boolean(options.local), options.localServerPath, voiceOverrides);
  const backends: Record<string, CompassStdioBackend> = {};
  for (const id of selectedIds) {
    backends[id] = catalog[id];
  }

  const base = {
    default_top_k: 6,
    min_confidence: 0.25,
    hybrid_search: true,
    progressive_disclosure: true,
    compass_inline_schemas_top_n: inlineSchemasTopN,
    auto_sync: true,
    backends,
  };

  if (embedder === "ollama") {
    return {
      embedding_provider: "ollama",
      ollama_url: options.embedUrl ?? "http://localhost:11434",
      embedding_model: options.embedModel ?? "nomic-embed-text",
      ...base,
    };
  }

  if (embedder === "npu") {
    // Intel AI Boost NPU via npu-serve (Ollama-compatible /api/embed on 11491).
    return {
      embedding_provider: "ollama",
      ollama_url: options.embedUrl ?? "http://127.0.0.1:11491",
      embedding_model: options.embedModel ?? "bge-base-en-v1.5",
      embedding_query_prefix: "",
      embedding_document_prefix: "",
      ...base,
    };
  }

  if (embedder === "openai-compatible") {
    return {
      embedding_provider: "openai-compatible",
      embedding_base_url: options.embedUrl ?? "http://127.0.0.1:1234",
      embedding_model: options.embedModel ?? "text-embedding-3-small",
      ...base,
    };
  }

  return {
    embedding_provider: "hash",
    ...base,
  };
}

/** Build an MCP client configuration snippet (`mcpServers` or VS Code `mcp.servers`) pointing at `tool-compass serve`. */
export function buildCompassClientConfig(options: BuildCompassClientConfigOptions = {}): Record<string, unknown> {
  const client = options.client ?? "claude";
  if (!COMPASS_CLIENTS.includes(client)) {
    throw new Error(`Unknown --client: "${String(client)}". Available: ${COMPASS_CLIENTS.join(", ")}`);
  }

  const runner = options.runner ?? "npx";
  if (!COMPASS_RUNNERS.includes(runner)) {
    throw new Error(`Unknown --runner: "${String(runner)}". Available: ${COMPASS_RUNNERS.join(", ")}`);
  }

  const configPath = options.configPath ?? "./compass_config.json";
  const serverName = options.serverName ?? "tool-compass";

  let serverEntry: Record<string, unknown>;
  if (runner === "npx") {
    serverEntry = {
      command: "npx",
      args: ["-y", "@mcptoolshop/tool-compass", "serve"],
      env: { TOOL_COMPASS_CONFIG: configPath },
    };
  } else if (runner === "uvx") {
    serverEntry = {
      command: "uvx",
      args: ["tool-compass", "serve"],
      env: { TOOL_COMPASS_CONFIG: configPath },
    };
  } else if (runner === "python") {
    serverEntry = {
      command: "tool-compass",
      args: ["serve"],
      env: { TOOL_COMPASS_CONFIG: configPath },
    };
  } else {
    serverEntry = {
      command: "docker",
      args: [
        "run",
        "--rm",
        "-i",
        "-v",
        `${configPath}:/app/compass_config.json:ro`,
        "-e",
        "TOOL_COMPASS_CONFIG=/app/compass_config.json",
        "ghcr.io/mcp-tool-shop-org/tool-compass:gateway",
      ],
    };
  }

  const serversBlock = { [serverName]: serverEntry };
  if (client === "vscode") {
    return { mcp: { servers: serversBlock } };
  }
  return { mcpServers: serversBlock };
}

/** Atomically write `compass_config.json` to `outPath` and return the resolved path. */
export function writeCompassConfigFile(outPath: string, config: CompassGatewayConfig): string {
  const resolved = resolve(outPath);
  mkdirSync(dirname(resolved), { recursive: true });
  const tmpPath = `${resolved}.${process.pid}.tmp`;
  writeFileSync(tmpPath, JSON.stringify(config, null, 2) + "\n", "utf8");
  renameSync(tmpPath, resolved);
  return resolved;
}

/**
 * Return true when the generated config includes the `voice` backend without
 * any explicit backend selection (`--backend=...`), TTS HTTP URL
 * (`VOICE_SOUNDBOARD_TTS_URL`), or Python interpreter (`VOICE_SOUNDBOARD_PYTHON`).
 */
export function isVoiceBackendUnconfigured(config: CompassGatewayConfig): boolean {
  const voice = config.backends.voice;
  if (!voice) return false;
  const hasExplicitBackend = voice.args.some((arg) => arg.startsWith("--backend="));
  const hasTtsUrl = Boolean(voice.env.VOICE_SOUNDBOARD_TTS_URL);
  const hasPython = Boolean(voice.env.VOICE_SOUNDBOARD_PYTHON);
  return !hasExplicitBackend && !hasTtsUrl && !hasPython;
}

const VALUE_FLAGS = new Set([
  "--mode",
  "--servers",
  "--embedder",
  "--embed-url",
  "--embed-model",
  "--inline-schemas",
  "--tts-url",
  "--voice-backend",
  "--voice-python",
  "--out",
  "--client",
  "--runner",
]);

/** Parse `ai-jam-sessions compass` CLI flags into validated options. */
export function parseCompassCliArgs(args: string[]): ParsedCompassCliArgs {
  if (args.includes("--help") || args.includes("-h")) {
    return {
      help: true,
      mode: "jam-studio",
      embedder: "ollama",
      inlineSchemasTopN: 2,
      local: false,
      runner: "npx",
    };
  }

  const values = new Map<string, string>();
  let local = false;

  for (let i = 0; i < args.length; i++) {
    const token = args[i];
    if (token === "--local") {
      local = true;
      continue;
    }
    if (VALUE_FLAGS.has(token)) {
      const next = args[i + 1];
      if (next === undefined || next.startsWith("-")) {
        throw new Error(`Missing value for ${token}. Run 'ai-jam-sessions compass --help' for usage.`);
      }
      values.set(token, next);
      i += 1;
      continue;
    }
    throw new Error(`Unknown compass option: "${token}". Run 'ai-jam-sessions compass --help' for usage.`);
  }

  const mode = (values.get("--mode") ?? "jam-studio") as CompassMode;
  if (!COMPASS_MODES.includes(mode)) {
    throw new Error(`Unknown --mode: "${String(mode)}". Available: ${COMPASS_MODES.join(", ")}`);
  }

  const embedder = (values.get("--embedder") ?? "ollama") as CompassEmbedder;
  if (!COMPASS_EMBEDDERS.includes(embedder)) {
    throw new Error(`Unknown --embedder: "${String(embedder)}". Available: ${COMPASS_EMBEDDERS.join(", ")}`);
  }

  const runner = (values.get("--runner") ?? "npx") as CompassRunner;
  if (!COMPASS_RUNNERS.includes(runner)) {
    throw new Error(`Unknown --runner: "${String(runner)}". Available: ${COMPASS_RUNNERS.join(", ")}`);
  }

  let client: CompassClient | undefined;
  const rawClient = values.get("--client");
  if (rawClient !== undefined) {
    if (!COMPASS_CLIENTS.includes(rawClient as CompassClient)) {
      throw new Error(`Unknown --client: "${rawClient}". Available: ${COMPASS_CLIENTS.join(", ")}`);
    }
    client = rawClient as CompassClient;
  }

  let inlineSchemasTopN = 2;
  const rawInline = values.get("--inline-schemas");
  if (rawInline !== undefined) {
    if (!/^\d+$/.test(rawInline)) {
      throw new Error(`Invalid --inline-schemas: "${rawInline}". Must be an integer between 0 and 10.`);
    }
    inlineSchemasTopN = Number.parseInt(rawInline, 10);
    if (inlineSchemasTopN < 0 || inlineSchemasTopN > 10) {
      throw new Error(`Invalid --inline-schemas: "${rawInline}". Must be an integer between 0 and 10.`);
    }
  }

  let servers: JamStudioServerId[] | undefined;
  const rawServers = values.get("--servers");
  if (rawServers !== undefined) {
    const parts = rawServers
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    if (parts.length === 0) {
      throw new Error(`--servers must include at least one server (${JAM_STUDIO_SERVER_IDS.join(", ")}).`);
    }
    servers = [];
    for (const part of parts) {
      if (!JAM_STUDIO_SERVER_IDS.includes(part as JamStudioServerId)) {
        throw new Error(`Unknown studio server "${part}". Available: ${JAM_STUDIO_SERVER_IDS.join(", ")}`);
      }
      if (!servers.includes(part as JamStudioServerId)) {
        servers.push(part as JamStudioServerId);
      }
    }
  }

  let voiceBackend: VoiceBackendType | undefined;
  const rawVoiceBackend = values.get("--voice-backend");
  if (rawVoiceBackend !== undefined) {
    if (!VOICE_BACKEND_TYPES.includes(rawVoiceBackend as VoiceBackendType)) {
      throw new Error(`Unknown --voice-backend: "${rawVoiceBackend}". Available: ${VOICE_BACKEND_TYPES.join(", ")}`);
    }
    voiceBackend = rawVoiceBackend as VoiceBackendType;
  }

  return {
    help: false,
    mode,
    servers,
    embedder,
    embedUrl: values.get("--embed-url"),
    embedModel: values.get("--embed-model"),
    inlineSchemasTopN,
    local,
    outPath: values.get("--out"),
    client,
    runner,
    ttsUrl: values.get("--tts-url"),
    voiceBackend,
    voicePython: values.get("--voice-python"),
  };
}
