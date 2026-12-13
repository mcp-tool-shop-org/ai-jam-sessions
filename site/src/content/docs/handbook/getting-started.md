---
title: Getting started
description: Install AI Jam Sessions and connect it to Claude Desktop or Claude Code.
sidebar:
  order: 1
---

## Requirements

- **Node.js 22+** (the v2.0.0 floor — `node-web-audio-api` 2.0)
- No MIDI drivers, no virtual ports, no external software needed

## Install

Install globally from npm:

```bash
npm install -g @mcptoolshop/ai-jam-sessions
```

## Claude Desktop setup

Add the MCP server to your Claude Desktop configuration:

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

For Claude Code, the same configuration applies. Add it to your MCP server settings and all 56 tools and 4 prompt templates become available in your coding session.

## Progressive discovery with Tool Compass (v2.6+)

If you run AI Jam Sessions alongside sibling MCP servers (`@mcptoolshop/voice-soundboard-mcp`, `@mcptoolshop/sensor-humor`, `ollama-intern-mcp`) or want to avoid loading all 56 tool schemas on every prompt turn, generate a [`tool-compass`](https://github.com/mcp-tool-shop-org/tool-compass) (`v2.6.0+`) semantic gateway config:

```bash
# Multi-server jam-studio bundle (jam + voice + humor + intern)
ai-jam-sessions compass --out compass_config.json --client claude

# Solo 56-tool gateway using local Intel NPU embeddings (127.0.0.1:11491) or zero-daemon hash embeddings
ai-jam-sessions compass --mode solo --embedder npu --out compass_config.json --client antigravity
ai-jam-sessions compass --mode solo --embedder hash --out compass_config.json --client vscode
```

Tool Compass `v2.6.0+` routes server discovery by intent and keyword (`compass_servers`), inlines top schemas automatically (`compass_inline_schemas_top_n: 2`) for 2-turn `compass -> execute` calls, and forwards SVG piano rolls and PNG spectrograms natively through MCP `ImageContent` blocks.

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

# View the piano roll
ai-jam-sessions view autumn-leaves --measures 1-16 --out roll.svg

# Check library stats
ai-jam-sessions stats
```

## CLI reference

```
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

Use the `--engine` flag with any of these values:

- `piano` — oscillator piano (default when no sample pack is installed)
- `sample` — sampled Salamander Concert Grand piano
- `vocal` — pitch-shifted vocal samples
- `tract` — physical vocal tract model
- `synth` — additive vocal synth with Kokoro presets
- `guitar` — physically-modeled plucked string
- `piano+synth` — layered piano and synth together
- `guitar+synth` — layered guitar and synth together

## Testing

From a source checkout (Node.js 22+ and pnpm 10), run the full verification suite:

```bash
pnpm install --frozen-lockfile
pnpm test                          # Vitest unit, dataset provenance & property fuzz tests
pnpm test:coverage                 # V8 coverage gate
pnpm smoke                         # 48 live end-to-end smoke checks
pnpm verify                        # typecheck + test + build + smoke
pnpm --dir apps/cockpit test       # Browser Cockpit unit & contract tests
npm --prefix site run build        # Astro documentation & landing site build
```
