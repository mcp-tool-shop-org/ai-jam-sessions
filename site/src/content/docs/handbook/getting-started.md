---
title: Getting started
description: Install AI Jam Sessions, connect Claude Desktop or Claude Code over stdio, and run your first musical commands.
sidebar:
  order: 1
---

## Install

Requires **Node.js 22+** (`node-web-audio-api` 2.0 floor) — no MIDI drivers, no virtual ports, and no external audio software needed.

```bash
npm install -g @mcptoolshop/ai-jam-sessions
```

## Claude Desktop setup

Add the stdio MCP server to your Claude Desktop configuration:

```json
{
  "mcpServers": {
    "ai_jam_sessions": {
      "command": "npx",
      "args": ["-y", "-p", "@mcptoolshop/ai-jam-sessions", "ai-jam-sessions-mcp"]
    }
  }
}
```

The server uses stdio transport only (no HTTP).

## Claude Code setup

Register all 58 tools and 4 prompt templates in Claude Code with one command (or reuse the JSON block above in your `.mcp.json`):

```bash
claude mcp add ai_jam_sessions -- npx -y -p @mcptoolshop/ai-jam-sessions ai-jam-sessions-mcp
```

## First commands

Once installed, try these from the command line:

```bash
# List all songs
ai-jam-sessions list

# Browse a genre
ai-jam-sessions list --genre jazz

# Get info on a specific song
ai-jam-sessions info fur-elise

# Play a song at 70% speed
ai-jam-sessions play fur-elise --speed 0.7

# View the piano roll as SVG
ai-jam-sessions view autumn-leaves --measures 1-16 --out roll.svg

# Check library stats
ai-jam-sessions stats
```

## Progressive discovery with Tool Compass (v2.6+)

If you run AI Jam Sessions alongside sibling MCP servers (`@mcptoolshop/voice-soundboard-mcp`, `@mcptoolshop/sensor-humor`, `ollama-intern-mcp`) or want to avoid loading all 58 tool schemas on every prompt turn, generate a [`tool-compass`](https://github.com/mcp-tool-shop-org/tool-compass) (`v2.6.0+`) semantic gateway config:

```bash
# Multi-server jam-studio bundle (jam + voice + humor + intern)
ai-jam-sessions compass --out compass_config.json --client claude

# Solo 58-tool gateway using local Intel NPU embeddings (127.0.0.1:11491) or zero-daemon hash embeddings
ai-jam-sessions compass --mode solo --embedder npu --out compass_config.json --client antigravity
ai-jam-sessions compass --mode solo --embedder hash --out compass_config.json --client vscode
```

Tool Compass `v2.6.0+` routes server discovery by intent and keyword (`compass_servers`), inlines top schemas automatically (`compass_inline_schemas_top_n: 2`) for 2-turn `compass -> execute` calls, and forwards SVG piano rolls and PNG spectrograms natively through MCP `ImageContent` blocks.

## CLI reference

```bash
ai-jam-sessions list [--genre <genre>] [--difficulty <level>]
ai-jam-sessions play <song-id> [--speed <mult>] [--mode <mode>] [--engine <engine>]
ai-jam-sessions sing <song-id> [--with-piano] [--engine <engine>]
ai-jam-sessions view <song-id> [--measures <start-end>] [--out <file.svg>]
ai-jam-sessions view-guitar <song-id> [--measures <start-end>] [--tuning <tuning>]
ai-jam-sessions info <song-id>
ai-jam-sessions stats
ai-jam-sessions library
ai-jam-sessions ports
ai-jam-sessions compass [--mode <jam-studio|solo>] [--embedder <ollama|npu|openai-compatible|hash>] [--out <file.json>] [--client <claude|antigravity|cursor|vscode>]
```

### Engine options

Pass any of these values to `--engine`:

| Flag | Engine Type | Notes & Use Case |
| :--- | :--- | :--- |
| `piano` | Additive synthesis | Default oscillator piano when no sample pack is installed |
| `sample` | WAV sample playback | Sampled Salamander Concert Grand piano (user-supplied samples) |
| `vocal` | Pitch-shifted samples | Sustained vowel tones with portamento and legato mode |
| `tract` | Physical model | LF glottal waveguide across soprano, alto, tenor, and bass |
| `synth` | Additive vocal synth | 15 Kokoro voice presets with formant shaping and vibrato |
| `guitar` | Plucked string model | 4 presets, 8 tunings, and 17 tunable physical parameters |
| `piano+synth` | Layered combinator | Dispatches every MIDI event to oscillator piano and vocal synth |
| `guitar+synth` | Layered combinator | Dispatches every MIDI event to plucked guitar and vocal synth |

## Testing

From a source checkout (Node.js 22+ and pnpm 10), run the full verification suite:

```bash
# Install locked workspace dependencies
pnpm install --frozen-lockfile

# Vitest unit, dataset provenance & property fuzz tests
pnpm test

# V8 coverage gate
pnpm test:coverage

# 48 live end-to-end smoke checks
pnpm smoke

# Typecheck + test + build + smoke
pnpm verify

# Browser Cockpit unit & contract tests
pnpm --dir apps/cockpit test

# Astro documentation & landing site build
npm --prefix site run build
```
