---
title: Welcome
description: What AI Jam Sessions is, how its learning loop works, and where to jump across all 15 handbook chapters.
sidebar:
  order: 0
---

AI Jam Sessions is an MCP server that teaches AI to play piano and guitar — and sing. It provides 109 annotated songs across 12 genres, six sound engines, interactive guitar tablature, a Browser Cockpit with a sampled Concert Grand, a vocal synthesizer, and a blind listening panel — plus a practice journal that remembers everything.

It also ships **[jam-actions-v0](/ai-jam-sessions/handbook/training-dataset/)** — a public 57-record dataset of multi-turn MCP tool-use traces over classical piano, with a 7-axis release gate and full cold-start reproducibility (`CC-BY-SA-3.0-DE`).

<div class="ajs-cta-row">
  <a class="ajs-btn-primary" href="../#listen">Listen to the Hymns →</a>
  <a class="ajs-btn-secondary" href="getting-started/">Get Started</a>
  <a class="ajs-btn-secondary" href="../cockpit/">Open Browser Cockpit</a>
  <a class="ajs-home-link" href="../">← AI Jam Sessions Home</a>
</div>

## Why this exists

An LLM can read and write text, but it cannot experience music. No ears, no fingers, no muscle memory. AI Jam Sessions closes that gap by giving the model senses it can actually use:

- **Reading** — real MIDI sheet music with deep musical annotations, parsed, analyzed, and explained
- **Hearing** — six audio engines that play through your speakers, so the humans in the room become the AI's ears
- **Seeing** — piano rolls rendered as SVG that the model can read back and verify, plus interactive guitar tablature and a Browser Cockpit
- **Remembering** — a practice journal that persists across sessions, so learning compounds over time
- **Singing** — score-conditioned hymn singing plus vocal tract synthesis with 20 voice presets and sing-along narration

## The learning loop

Every session follows a closed four-stage loop, backed by a persistent practice journal so the next session picks up right where the last one left off:

<div class="ajs-loop-grid">
  <div class="ajs-card">
    <span class="ajs-step-badge">Stage 01</span>
    <h3>Read</h3>
    <p>Study the exemplar analysis: historical context, harmonic structure, key moments, and teaching goals across all 12 genres.</p>
  </div>
  <div class="ajs-card">
    <span class="ajs-step-badge">Stage 02</span>
    <h3>Play</h3>
    <p>Perform any measure range at any tempo through oscillator piano, sampled Grand, guitar, vocal synth, or layered engines.</p>
  </div>
  <div class="ajs-card">
    <span class="ajs-step-badge">Stage 03</span>
    <h3>See</h3>
    <p>Inspect rendered SVG piano rolls and interactive guitar tablature to verify pitch, rhythm, and hand independence.</p>
  </div>
  <div class="ajs-card">
    <span class="ajs-step-badge">Stage 04</span>
    <h3>Reflect &amp; Continue</h3>
    <p>Record session takeaways in the persistent practice journal so the model compounds musical intuition across sessions.</p>
  </div>
</div>

Each of the 12 genres has a richly annotated exemplar that serves as a reference piece. Other songs start as raw MIDI, and the AI promotes them by studying and writing its own annotations.

## Complete handbook directory

Explore all 15 chapters grouped by workflow:

<div class="ajs-chapter-grid">
  <div class="ajs-card">
    <span class="ajs-step-badge">Start &amp; Setup</span>
    <h3>Onboarding</h3>
    <ul>
      <li><a href="/ai-jam-sessions/handbook/beginners/">For beginners</a> — new to AI Jam Sessions? Start here</li>
      <li><a href="/ai-jam-sessions/handbook/getting-started/">Getting started</a> — install, Claude setup, first commands</li>
      <li><a href="/ai-jam-sessions/handbook/browser-cockpit/">Browser cockpit</a> — visual keyboard, listening room, tuning lab</li>
      <li><a href="/ai-jam-sessions/handbook/live-ensemble/">The live ensemble</a> — coordinated multi-instrument sessions</li>
    </ul>
  </div>
  <div class="ajs-card">
    <span class="ajs-step-badge">Audio &amp; Music</span>
    <h3>Instruments, Songs &amp; Vocals</h3>
    <ul>
      <li><a href="/ai-jam-sessions/handbook/instruments/">Instruments</a> — piano voices, guitar presets, vocal &amp; layered engines</li>
      <li><a href="/ai-jam-sessions/handbook/songs-and-genres/">Songs and genres</a> — 109-song library &amp; 12 genre exemplars</li>
      <li><a href="/ai-jam-sessions/handbook/vocals/">Vocals</a> — singing whole hymns on the score clock</li>
      <li><a href="/ai-jam-sessions/handbook/listening/">Listening</a> — blind review marks &amp; vocal craft diagnostics</li>
    </ul>
  </div>
  <div class="ajs-card">
    <span class="ajs-step-badge">Training &amp; RL</span>
    <h3>Datasets &amp; Adapters</h3>
    <ul>
      <li><a href="/ai-jam-sessions/handbook/training-dataset/">Training dataset</a> — jam-actions-v0 corpus &amp; 7-axis release gate</li>
      <li><a href="/ai-jam-sessions/handbook/your-own-dataset/">Build your own dataset</a> — capture &amp; package clean tool traces</li>
      <li><a href="/ai-jam-sessions/handbook/rl-substrate/">Reinforcement learning</a> — rewards, baselines &amp; measured arcs</li>
      <li><a href="/ai-jam-sessions/handbook/train-your-own-adapter/">Train your own adapter</a> — fine-tuning workflow &amp; eval gates</li>
    </ul>
  </div>
  <div class="ajs-card">
    <span class="ajs-step-badge">Reference</span>
    <h3>Tools &amp; Help</h3>
    <ul>
      <li><a href="/ai-jam-sessions/handbook/mcp-tools/">MCP tools reference</a> — all 58 tools &amp; 4 prompt templates</li>
      <li><a href="/ai-jam-sessions/handbook/troubleshooting/">Troubleshooting</a> — audio, saves, MIDI, Ollama &amp; imports</li>
      <li><a href="/ai-jam-sessions/handbook/">Welcome</a> — architecture overview &amp; learning loop</li>
    </ul>
  </div>
</div>
