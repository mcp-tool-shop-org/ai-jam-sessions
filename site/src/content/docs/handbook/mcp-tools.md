---
title: MCP tools reference
description: All 61 MCP tools and 4 prompt templates organized by category — Learn, Play, Practice, Sing, Guitar, Build, Score, and Listen.
sidebar:
  order: 4
---

AI Jam Sessions exposes 61 tools and 4 prompt templates through the Model Context Protocol, organized into eight categories.

> **Progressive discovery (`tool-compass` v2.6+):** When running multiple MCP servers together (or driving smaller local models), run `ai-jam-sessions compass --out compass_config.json --client claude` to route all 61 tools — plus optional Voice Soundboard, Sensor Humor, and Ollama Intern backends — behind `@mcptoolshop/tool-compass` (`compass`, `compass_servers`, `describe`, `execute`) with 2-hop schema inlining and native SVG/PNG `ImageContent` passthrough.

## Learn (11 tools)

Tools for exploring the song library and understanding music.

| Tool | Description |
|------|-------------|
| `list_songs` | Browse by genre, difficulty, or keyword |
| `song_info` | Full musical analysis — structure, key moments, teaching goals, style tips |
| `registry_stats` | Library-wide stats: total songs, genres, difficulties |
| `annotation_progress` | Annotation status across all genres — scores, grades, and improvement suggestions |
| `list_measures` | Every measure's notes, dynamics, and teaching notes |
| `teaching_note` | Deep dive into a single measure — fingering, dynamics, context |
| `suggest_song` | Recommendation based on genre, difficulty, and what you've played |
| `practice_setup` | Recommended speed, mode, voice settings, and CLI command for a song |
| `compare_songs` | Cross-genre pattern recognition — key relationships, pitch/interval similarity, shared forms, teaching connections |
| `get_production_lessons` | Query empirical studio production lessons exported from `dogfood-jazz-sessions` (`JAZZ-001`–`JAZZ-012`) and `dogfood-vocals` `v0.3.0` (`PAT-001`–`PAT-046`) by source, domain, status, tag, or keyword |
| `server_info` | Server version, library stats, engine list, active session info |

## Play (9 tools)

Tools for audio playback and visualization.

| Tool | Description |
|------|-------------|
| `play_song` | Play through speakers — library songs or raw .mid files. Five engines (`piano`, `sample`, `vocal`, `tract`, `guitar`), speed, mode, measure range, metronome with count-in, and a `record` flag that captures the session for scoring. Supports request cancellation, a whole-render SoulX deadline (`SOULX_RENDER_DEADLINE_MS`, default 15 min) with process-tree cleanup, and per-stage/take progress notifications for `singerBackend: "soulx"` |
| `stop_playback` | Stop playback or cancel an in-flight SoulX vocal render |
| `pause_playback` | Pause or resume |
| `set_speed` | Change speed mid-playback (0.1x to 4.0x) |
| `playback_status` | Real-time snapshot: current measure, tempo, speed, keyboard voice, state |
| `view_piano_roll` | Render as SVG — hand color mode (blue/coral) or pitch-class chromatic rainbow |
| `mute_hand` | Mute or unmute left/right hand during practice — isolate one hand at a time |
| `preview_teaching_cues` | See all teaching notes and key moments before playing |
| `detect_chord` | Name the chord from a set of currently-sounding MIDI notes (e.g. `[60, 64, 67]` → C) |

## Practice (4 tools)

The teaching loop: record a take, score it note by note, see the marked-up score, and drill the weak measures the way a real teacher assigns them.

| Tool | Description |
|------|-------------|
| `practice_loop` | Loop a measure range slower; every pass is recorded and scored, and the tempo ramps up (+5%) only after a clean pass |
| `practice_status` | Current pass, speed, and a per-measure diagnostic of the last take |
| `score_last_take` | Score the most recent recorded take — pitch accuracy, timing, completeness, per-note verdicts |
| `view_scored_piano_roll` | The piano roll overlaid with per-note verdicts in a colorblind-safe palette — solid for correct, dashed for timing, ✕ for missed |

## Sing (6 tools)

Tools for vocal performance, jam sessions, and the verified maker loop.

| Tool | Description |
|------|-------------|
| `sing_along` | Singable text — note-names, solfege, contour, or syllables. With or without piano accompaniment |
| `ai_jam_sessions` | Generate a jam brief — chord progression, melody outline, and style hints for reinterpretation |
| `verify_harmony` | The maker loop's verification gate — a proposed reharmonization is checked by the platform's own deterministic tools: chord fidelity, melody consonance, bass voice-leading, key membership |
| `verify_two_horn_frontline` | Verify a two-horn Blue Note frontline (Trumpet + Tenor Saxophone against a chord chart) using `dogfood-jazz-sessions` Sessions `008`–`009` spacing (`tenor <= trumpet - 3 st`), zero-avoid, voice-leading, and optional `PAT-044` arrangement breathing gates |
| `auto_reharmonize` | The maker loop in one call — a local model proposes a reharmonization, the deterministic gate checks every voicing, best-of-n until a verified interpretation comes back. Supports request cancellation, per-call Ollama timeouts (`OLLAMA_TIMEOUT_MS`, default 120 s), and per-sample progress notifications when a progress token is sent |
| `compose_panel` | Run the voice-leading composition panel — four systems realize accompaniments, blind cross-family LLM judges rank them, Bradley-Terry aggregates, and a discrimination-floor gate voids uninterpretable runs. Judge calls set explicit `num_ctx` (`16384`), pass `think: false` when `/api/show` advertises thinking capability, attribute every dropped vote (`timeout`, `empty_reply`, `parse_failure`, `unreachable`), and void songs below 3 voting judges (`INSUFFICIENT_JUDGES`). Runs for minutes, streams progress notifications while it works, and supports request cancellation and per-call Ollama timeouts (`OLLAMA_TIMEOUT_MS`, default 120 s) |

> **Judge thinking flag:** `OllamaBwsJudge` sends `think: false` for judge models whose `/api/show` capabilities include `"thinking"` (leaving generator/realizer calls unchanged) and records each judge's resolved `think` setting in the panel report. Whether thinking changes judge quality is untested — it is a separate experiment, not settled here.

## Guitar (6 tools)

Tools for guitar tablature, voices, and tuning.

| Tool | Description |
|------|-------------|
| `view_guitar_tab` | Render interactive guitar tablature as HTML — click-to-edit, playback cursor, keyboard shortcuts |
| `list_guitar_voices` | Available guitar voice presets |
| `list_guitar_tunings` | Available guitar tuning systems (standard, drop-D, open G, DADGAD, etc.) |
| `tune_guitar` | Adjust any parameter of any guitar voice. Persists across sessions |
| `get_guitar_config` | Current guitar voice config vs factory defaults |
| `reset_guitar` | Factory reset a guitar voice |

## Build (13 tools)

Tools for adding songs, writing annotations, transposing, managing sections, journaling, and keyboard tuning.

| Tool | Description |
|------|-------------|
| `add_song` | Add a new song as JSON |
| `import_midi` | Import a .mid file with metadata |
| `annotate_song` | Write musical language for a raw song and promote it to ready |
| `save_practice_note` | Journal entry with auto-captured session data |
| `read_practice_journal` | Load recent entries for context |
| `list_keyboards` | Available keyboard voices |
| `tune_keyboard` | Adjust any parameter of any keyboard voice. Persists across sessions |
| `get_keyboard_config` | Current config vs factory defaults |
| `reset_keyboard` | Factory reset a keyboard voice |
| `validate_song_entry` | Validate a song JSON against the schema before adding |
| `transpose_song` | Transpose a song up or down by semitones — new key, new notes |
| `list_sections` | View structural sections of a song (Intro, Verse, Chorus, Bridge) |
| `add_section` | Add a section marker to a song for structural navigation |

## Score (2 tools)

Tools for evaluating performances and annotation quality.

| Tool | Description |
|------|-------------|
| `score_performance` | Score a MIDI play-along against a library song — pitch accuracy, timing, completeness, with graded feedback and practice suggestions |
| `score_annotation` | Score annotation quality across 5 dimensions — completeness, depth, specificity, teaching value, and musical vocabulary |

## Listen (10 tools)

Tools for measuring recorded audio. Monophonic: they follow one line at a time, so a chord or a
full mix produces confident nonsense. Every number comes from signal processing, never from a model
reading a picture. See [Listening](/ai-jam-sessions/handbook/listening/) for the full guide.

| Tool | Description |
|------|-------------|
| `analyze_audio` | Measure a WAV recording (up to 600 s with header-derived byte cap and 1 GiB unreadable-header fallback; overridable via `AJS_AUDIO_MAX_DURATION_SEC` and `AJS_AUDIO_MAX_FILE_BYTES`) — onset times, the pitch contour as note names with cents, and level. The survey you run first |
| `transcribe_audio` | Turn a monophonic recording (up to 600 s with header-derived byte cap and 1 GiB unreadable-header fallback; overridable via `AJS_AUDIO_MAX_DURATION_SEC` and `AJS_AUDIO_MAX_FILE_BYTES`) into notes: pitch, start, duration, and deviation from concert pitch. Notes the tracker could not follow are omitted rather than guessed |
| `score_audio_take` | Grade a performance (up to 600 s with header-derived byte cap and 1 GiB unreadable-header fallback; overridable via `AJS_AUDIO_MAX_DURATION_SEC` and `AJS_AUDIO_MAX_FILE_BYTES`) against a library song BY EAR, then hand the result to `view_scored_piano_roll`. Matches within 40 ms, stricter than the 50 ms published convention |
| `view_spectrogram` | See the sound (up to 600 s with header-derived byte cap and 1 GiB unreadable-header fallback; overridable via `AJS_AUDIO_MAX_DURATION_SEC` and `AJS_AUDIO_MAX_FILE_BYTES`) — a constant-Q spectrogram with a piano-keyboard axis, optionally overlaid with the intended notes. Blind by default, so you read the audio before the score |
| `check_loop_seam` | Judge a looping render (up to 600 s with header-derived byte cap and 1 GiB unreadable-header fallback; overridable via `AJS_AUDIO_MAX_DURATION_SEC` and `AJS_AUDIO_MAX_FILE_BYTES`) where it wraps back to its start: the extrapolated waveform step, burst energy at the join, and the level shift across it. |
| `compare_balance` | Compare a render's tonal balance against a reference that is known to be right (both up to 600 s with header-derived byte cap and 1 GiB unreadable-header fallback; overridable via `AJS_AUDIO_MAX_DURATION_SEC` and `AJS_AUDIO_MAX_FILE_BYTES`), band by band in dB, with the change in brightness and tilt. Loudness cancels out. |
| `vocal_score_preflight` | Pre-GPU melodic singability, phrasing, and harmony gate on a drafted vocal score JSON — catches cramped syllable density (`> 8.4`/phrase), flat rhythmic contrast, sub-250 ms melisma splits, singer sweet-spot strain, breath crunches, vocal deserts, and dissonant 2-part harmony intervals before synthesis. |
| `vocal_critic_audit` | 5-pillar Zero-Bias-Subtraction Vocal Craft Critic on a rendered vocal WAV (and optional backing WAV + score JSON) — measures uncorrected `A4 = 440 Hz` pitch truth, 36-bin/octave CQT backing consonance + Krumhansl-Schmuckler major/minor detection, horizontal vibrato ribbons vs jagged EKG flow, `2–7 kHz` metallic flatness, and writes a Visual Pitch-vs-Harmony SVG autopsy sheet. |
| `vocal_studio_scorecard` | Unified 3-engine Studio Vocal Readiness Scorecard (`dogfood-vocals` `v0.3.0`) on a dry vocal WAV — combines 5-gate glitch forensics (45%, incl. Gate 5 octave-jump & `PAT-028` rubato tolerance), Vibrato Mastery (30%, `PAT-006`/`007`), and Expressiveness & Hygiene (25%, `PAT-032`/`035`/`036`/`042`) into `STUDIO_READY`, `NEEDS_POLISH`, or `FAIL` with targeted `PAT-*` action items. |
| `ensemble_now` | Ask what every instrument is playing RIGHT NOW, mid-performance — held notes per instrument, how long each has been held, and the combined chord. Notes come from what was SENT, so they are exact rather than estimated; any acoustic reading beside them is verification. See [The live ensemble](/ai-jam-sessions/handbook/live-ensemble/) |

## MCP Prompts (4 templates)

Prompt templates for structured teaching workflows. These appear as available prompts in MCP clients.

| Prompt | Description |
|--------|-------------|
| `annotate_song` | Guided annotation workflow — study an exemplar, then write musical language for a raw song |
| `practice_plan` | Build a structured practice plan based on genre, difficulty, and learning goals |
| `performance_review` | Review a completed session — what went well, areas to focus on, suggested next steps |
| `maker_loop` | Walk the full maker loop — propose a reharmonization, verify it with the deterministic tools, then add and play the verified result |
