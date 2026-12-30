# Changelog

All notable changes to AI Jam Sessions will be documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.15.1] - 2026-12-29

### Added
- **Plain-Node ESM G2P smoke test (`scripts/smoke-node-esm.mjs`, `src/vocal/g2p.test.ts`, [#160](https://github.com/mcp-tool-shop-org/ai-jam-sessions/pull/160)):** Verified compiled `dist/` resolution of `loadEngineG2P()` (`@mcptoolshop/vocal-synth-engine/phonemize`) under bare `node` with no `tsx` loader.
- **Opt-in consonant release borrowing (`src/vocal/align-lyrics.ts`, `src/vocal/types.ts`, [#160](https://github.com/mcp-tool-shop-org/ai-jam-sessions/pull/160)):** Added `AlignOptions.borrowRelease` (`DEFAULT_BORROW_RELEASE`: `maxFraction: 0.24`, `maxSec: 0.10`, `minRetainedSec: 0.04`) performing non-mutating coda-first release trimming while keeping original MIDI pitches and vowel beat onsets locked.
- **Explicit `channelMode` and true stereo/multichannel ITU-R BS.1770-4 loudness (`src/audio/wav.ts`, `src/audio/loudness.ts`, `src/mcp-server.ts`, [#160](https://github.com/mcp-tool-shop-org/ai-jam-sessions/pull/160)):** Added `DecodedAudio.channelMode`, `DecodeWavOptions.keepChannels`, per-channel BS.1770-4 K-weighted energy summation in `measureLevels()`, and stereo-aware loudness reporting in `analyze_audio` while preserving mono compatibility.

## [2.15.0] - 2026-12-27

### Added — Cross-repo jazz & vocals lessons export, 5-gate vocal forensics, studio vocal scorecard, frontline harmony verifier, and 3 MCP tools (`58 -> 61`)
- **5-Gate White-Box Vocal Glitch Forensics (`src/audio/vocal-critic.ts`, #158):** Upgraded `auditVocalGlitches` with Gate 5 (`octave_jump` `1050–1380 c` mid-vowel octave-flip detection) and `PAT-028` optional rubato-aware score boundary tolerance (`{ tOffsetSec, maxRubatoLagMs }`, backward-compatible with numeric offsets).
- **3-Engine Studio Vocal Readiness Scorecard (`src/audio/vocal-scorecard.ts`, MCP `vocal_studio_scorecard`, #158):** Ported `dogfood-vocals v0.3.0` vibrato FFT bandpass & delayed-bloom scoring (`PAT-006`/`PAT-007`), adjacent-phrase RMS cliff (`PAT-032`), `2.6–3.8 kHz` glare-to-warmth (`PAT-036`), CPPS prominence, unvoiced breath-swoosh gating (`PAT-035`/`PAT-042`), and `45%/30%/25%` composite grading with `<= 49.0 / FAIL` glitch cap.
- **Two-Horn Blue Note Frontline & Arrangement Breath Verifiers (`src/maker/jazz-frontline.ts`, MCP `verify_two_horn_frontline`, #158):** Ported `dogfood-jazz-sessions` Sessions `008`–`009` crossing/spacing (`tenor <= trumpet - 3 st`) and Mark Levine avoid-note checks alongside 7-movement rest-density and spotlight lay-out auditing (`PAT-044`).
- **Queryable Production Lessons Catalog (`src/audio/production-lessons.ts`, MCP `get_production_lessons`, `docs/dogfood-lessons-export.md`, #158):** Exported `JAZZ-001..JAZZ-012` (including `PAT-045` damper-release click gating) and `PAT-003..PAT-046` + `PAT-MON2-LAWS` with refreshed `src/dataset/tool-schemas.json` (`61` tools) and `docs/soul-vocal-prosody-playbook.md` (Part V).

### Changed — Landing page & Starlight handbook UX/a11y polish (`site/`, #157)
- Upgraded `@mcptoolshop/site-theme` to `2.4.0` and applied Stitch UX, accessibility, navigation, and Expressive Code token refinements across the landing page and Starlight handbook.

## [2.14.0] - 2026-12-17

### Added — Sub-50 ms vocal glitch forensics (`auditVocalGlitches`) and Monograph II Laws I–VIII
- **5-ms sub-frame vocal glitch forensics (`src/audio/vocal-critic.ts`, `src/index.ts`, #155):** Added `auditVocalGlitches` with four white-box acoustic gates (V-notch mid-syllable energy hiccups with sustained outer-wing `> -38 dBFS` word-initial plosive VOT discrimination, single-frame impulse clicks, >6-semitone pitch-chirp spikes, and sub-30 ms voicing-state flicker) that detect sub-50 ms SVS/SVC flow-matching defects invisible to macro `Audiobox MixPQ` and ~32 ms/token multimodal LLM judges.
- **White-Box Flow-Matching SVS Laws I–VIII (`docs/soul-vocal-prosody-playbook.md`, `site/src/content/docs/handbook/vocals.md`, #155):** Documented the single-stage `SemBridge 44.1 kHz White-Box v4.1` production standard (`Apache-2.0`), zero-phase `sosfiltfilt` dynamic spectral-tilt coupling, `1.20x` post-cadence decay-valley truncation, `-43.5 dB` Phrase-3-only `0.0%`-voiced breath gating, and Empirical Vocal Shape Atlas laws.

## [2.13.0] - 2026-12-16

### Added — 5-pillar zero-bias vocal craft critic, SVG autopsy, 2 MCP tools, and SemBridge v2 soul playbook
- **5-pillar zero-bias vocal craft critic (`src/audio/vocal-critic.ts`, `src/mcp-server.ts`, #153):** Added pre-GPU melodic singability & harmony gating (`auditVocalScorePreflight`), post-synthesis acoustic vocal performance critique & visual pitch-vs-harmony SVG autopsy (`auditVocalPerformance`), and two new MCP tools (`vocal_score_preflight`, `vocal_critic_audit`) with refreshed `src/dataset/tool-schemas.json`.
- **SemBridge 44.1 kHz + VoiceDesign + VocalMelodyComposer v2 soul playbook (#152):** Added `docs/soul-vocal-prosody-playbook.md` and updated `site/src/content/docs/handbook/vocals.md` with the 4-for-4 blind-proven vocal prosody and synthesis workflow.

### Fixed — Cockpit PT0 handler & backend wiring (#151)
- Remediated cockpit playtest findings `HW-01`..`HW-05` across `apps/cockpit/src/panel.ts`, `apps/cockpit/src/review.ts`, and `apps/cockpit/src/platform-status.ts` with expanded deterministic unit tests.

## [2.12.0] - 2026-12-14

### Added — extended jazz chord engine, modal key parser, and Bill Evans quartal/rootless `verify_harmony` mode
- **Bass-exact 5-note jazz chord templates & lead-sheet aliases (`src/songs/jam.ts`, `src/maker/verify-harmony.ts`, `src/maker/voicer.ts`, `src/analysis/symbols.ts`):** Expanded `CHORD_TEMPLATES` (`EXTENDED_QUALITIES`), `SUFFIX_INTERVALS`, `voiceChord` (`24 canonical qualities × 12 roots = 288` round-trip verified chords), and `parseChordLabel` / `majMinClass` with `13`, `maj7#11`, `7b9`, `7#9`, `7alt`, and `m11` (recognizing 5-voice Bill Evans *So What* quartals `[0, 5, 10, 3, 7]` in root position, plus Debussy *Arabesque No. 1* mm. 10/80 `F#m11` and Joplin *Peacherine Rag* m. 85 `C#7b9` in the adjudicated Gate-2 snapshot) alongside jazz lead-sheet aliases (`maj7(#11)`, `M7#11`, `Δ7#11`, `7(b9)`, `7(#9)`, `alt`, `min9`, `min11`, `-7`, `-9`, `-11`).
- **Opt-in `voicingStyle: "jazz"` comping verification & modal keys (`src/maker/verify-harmony.ts`, `src/mcp-server.ts`, `src/index.ts`):** Added `matchesJazzCompingVoicing` and `voicingStyle?: "strict" | "jazz"` (default `"strict"` so existing E-R benchmarks stay unchanged) on `verifyHarmony` and the `verify_harmony` MCP tool, confirming 4+-voice Bill Evans Type A/B rootless guide-tone glides (`Gm9 -> C13 -> Ebmaj7#11 -> D7alt`), 5-voice *So What* / Lydian quartals, and Crescent City minor-plagal church glides (`Bb13 -> Bbm6 -> Fmaj9`) while rejecting bare 3-note triads, missing guide tones, and natural-`11` avoid clashes. Extended `keyToPitchClasses` to parse modal key signatures (`ionian`, `dorian`, `phrygian`, `lydian`, `mixolydian`, `aeolian`, `locrian`), re-exported `voiceChord` and `renderReharmonization` from `@mcptoolshop/ai-jam-sessions`, and refreshed `src/dataset/tool-schemas.json`.

## [2.11.1] - 2026-12-14

### Fixed — unified 9 playback engines, scoring alignment, song-ID aliases, and voice/Kokoro preflight
- **Unified 9 playback engines across CLI, MCP, and `ensemble_now`**: export canonical `PLAYBACK_ENGINE_IDS` (`piano`, `sample`, `vocal`, `tract`, `synth`, `piano+synth`, `vocal+synth`, `guitar`, `guitar+synth`) and shared `createPlaybackEngine()` (`src/playback-engines.ts`), wire all 9 engines onto MCP `play_song`, `practice_loop`, `practice_setup`, and `server_info`, and attach explicit `children` metadata to layered engines so `rosterFor()` and `ensemble_now` inspect and tap each voice independently. Updated `README.md` sound-engine docs and added schema-parity tests.
- **Measure-advance clock sync & deterministic two-pass scorer**: align `SessionController.playRange()` (`src/session.ts`) with `flattenSongToExpected()` / `computeMeasureStartTimes()` (`src/score-performance.ts`) using `Math.max(meterDurationSec, rhSpanSec, lhSpanSec)` so over-full MIDI-ingested bars (e.g., Satie *Gymnopédie No. 1* `G2:h. B3:h` = 5 beats in `3/4`) and under-full bars stay aligned across playback, scoring, and scored piano rolls. Replaced the single greedy matcher with a deterministic two-pass matcher (exact pitch first, wrong-pitch fallback only among remaining unmatched notes) and added immutable `lastRecording` snapshotting with `recordedSpeed` in `src/mcp-server.ts`. Satie mm. 1–4 now scores `100/100` (`16/16 matched`, `0 extra`, `±0ms`) across `0.5×`–`2.0×`.
- **Zero-breakage song-ID aliases, structured `SongEntry`, and `list_songs` enrichment**: added `songIdentifierShape` and `resolveSongId` (`src/mcp-schema.ts`) accepting `id`, `songId`, and `song_id` interchangeably across all 24 song-ID MCP tools (excluding the 6 keyboard/guitar voice tools), added structured `zSongEntryObject` / `zSongEntryDraftObject` + recursive prototype-pollution sanitization on `add_song` and `validate_song_entry` (preserving legacy JSON-string input), enriched `list_songs` description for discovery, and refreshed `src/dataset/tool-schemas.json`.
- **Tool Compass voice backend wiring & `JAM_KOKORO_LOCK_WAV` acoustic preflight**: added `--tts-url`, `--voice-backend <http|python|mock|none>`, `--voice-python`, non-secret `VOICE_SOUNDBOARD_*` env forwarding (strictly excluding `VOICE_SOUNDBOARD_TTS_TOKEN`), and an unconfigured-voice stderr warning in `src/compass.ts` and `ai-jam-sessions compass`. Hardened `readMonoWav()` in `src/vocal/kokoro-lead.ts` to scan RIFF/WAVE subchunks cleanly and wired `validateKokoroCarrier()` / `loadKokoroLockWav()` into `createScoreSinger()` to reject `< 500 ms` mock takes and `<= -60 dBFS` silent carriers with actionable guidance.

## [2.11.0] - 2026-12-13

### Added — progressive MCP discovery (`tool-compass` v2.6+)
- Add `src/compass.ts` (`buildCompassConfig`, `buildCompassClientConfig`, `writeCompassConfigFile`, `parseCompassCliArgs`, exported from `@mcptoolshop/ai-jam-sessions`) and the `ai-jam-sessions compass` CLI command to generate `tool-compass` (`v2.6.0+`) semantic gateway manifests and MCP client snippets (`claude`, `antigravity`, `cursor`, `vscode` across `npx`, `uvx`, `python`, and `docker` runners) (#148).
- Ship both `--mode jam-studio` (bundling AI Jam Sessions' 56 tools with Voice Soundboard, Sensor Humor, and Ollama Intern) and `--mode solo` presets with curated 8-category domain keywords, 2-hop schema inlining (`compass_inline_schemas_top_n: 2`), Intel AI Boost NPU (`--embedder npu` on `127.0.0.1:11491`) and zero-daemon `--embedder hash` profiles, `server_info` discovery hint, and native MCP `ImageContent` passthrough for SVG piano rolls and PNG CQT spectrograms (#148).

## [2.10.4] - 2026-12-11

### Changed — supply-chain, CI, cockpit test coverage, and state resilience
- Switch `vocal-synth-engine` from a pinned GitHub commit tarball to published `@mcptoolshop/vocal-synth-engine@^1.1.5` on npm using public subpath exports (`/engine/live`, `/engine/streaming`, `/preset/loader`, `/phonemize`) (#144).
- Enforce `--audit-level high` dependency checks across root (`pnpm-lock.yaml`), `apps/cockpit` (`pnpm-lock.yaml`), and `site/` (`package-lock.json`), register `/apps/cockpit` and `/site` in `.github/dependabot.yml`, extract `scripts/verify-plugin-manifests.ts` with unit tests, and retire the duplicate `pnpm10-install` CI job (-9 billable min/push) (#144).
- Wire `pnpm test` into `apps/cockpit` CI Job 7 and add unit suites for `persistence.ts` (v1/v2/v3 schema migration), `platform-status.ts`, and `panel-clip.ts` (#144).
- Harden `src/state-home.ts` so unwritable or read-only `AI_JAM_HOME` mounts fall back gracefully to an ephemeral `os.tmpdir()` directory with a one-time stderr warning (#144).

### Fixed — cross-platform vocal portability and dataset provenance metadata
- Replace hardcoded Windows `E:/AI/...` and `.venv/Scripts/python.exe` defaults across `src/vocal/soulx-singer.ts`, vocal pipeline scripts (`scripts/`), `spaces/jam-actions-live/`, and `handbook/vocals.md` with cross-platform environment/sibling path resolution, and record sub-beat dotted-note elasticity (`warp_min_anchor_s`, `unpinned_sub_beat_events`) in warp placement receipts.
- Patch placeholder `provenance.composition_year: 1` across `jam-actions-v1` (bumped to `1.1.1`, 213 records) and `jam-actions-v1-probe` (bumped to `1.0.1`, 24 records) with verified composition/publication years, enforce `composition_year` bounds (`1000..2100`) in `ProvenanceSchema`, and standardize `license: cc-by-sa-3.0` frontmatter across Hugging Face adapter cards.

### Docs & Security — cross-surface sync, translations, CSP, and OpenSSF Silver evidence
- Reconcile `play_song` engine count (`piano`, `sample`, `vocal`, `tract`, `guitar`), Docker shipped MIDI count (15), hymn count (three), and paired Zenodo DOI badges (`10.5281/zenodo.22961580` for `jam-actions-v0` v0.6.0; `10.5281/zenodo.20279918` for `jam-actions-v1`) across `README.md`, 7 localized READMEs, `docs/docker.md`, `site/`, and GitHub repository metadata.
- Add `#testing` verification documentation to `README.md` and `handbook/getting-started.md`, add `Content-Security-Policy` headers to `apps/cockpit/index.html` and `site/astro.config.mjs`, and document OpenSSF Best Practices (#17728) Silver evidence in `docs/openssf-silver-evidence.md`.

## [2.10.3] - 2026-12-08

- security/ci: add OpenSSF Scorecard workflow (#139), harden workflows with commit-pinned actions and immutable draft releases, add zero-CVE Python lockfiles and parser fuzz tests (#140), raise `spaces/jam-actions-live` dependency floors (#141), and add OpenSSF Best Practices badge (#142)

## [2.10.2] - 2026-12-06

- fix(mcp): add explicit 4-hint M8ven ToolAnnotations for all 56 tools (#137)
- docs: add M8ven Live Score badge to README (#135)
- security/ci: patch @hono/node-server (#134), clear critical/high lockfile advisories (#128, #130), and pin Atlas 1.28.0 (#129)

## [2.10.1] - 2026-12-01

- build(deps): clear the cross-spawn critical and six high advisories (#124)
- docs+fix: say what a fresh install has, and name the fetch step for withheld songs (#125)

## [2.10.0] - 2026-11-25

**Long LLM and SoulX MCP calls can be cancelled and report progress.** Cancellation reaches `compose_panel`, `auto_reharmonize` and `play_song` with SoulX; Ollama calls made through the MCP tools have a timeout; SoulX child process trees are cleaned up on cancel, deadline or shutdown (and on parent death on POSIX); and the audio-inspection tools cap their WAV inputs.

### Added â€” cancellation, deadlines, child-process cleanup, progress, and input caps
- Request cancellation (`AbortSignal`) is wired from MCP tool handlers into `compose_panel`, `auto_reharmonize`, and the SoulX vocal path of `play_song`, stopping further model calls or takes and returning a structured `cancelled` error.
- `OllamaBackend` (`src/dataset/eval/llm-backends/ollama.ts`) now accepts an `AbortSignal` and enforces a per-call HTTP timeout (`OLLAMA_CALL_TIMEOUT_MS = 120_000`, overridable via `OLLAMA_TIMEOUT_MS` with stderr logging). The 120 s default is 2x the slowest measured cold call (`gemma4:31b`: 59.2 s whole HTTP call including 45.9 s load; `mistral-small:24b`: 34.8 s; `granite4.1:30b`: 27.1 s; measured 2026-11-24 on RTX 5090, Ollama 0.40.18, local NVMe, server-default context 32768; `aya-expanse:32b` not installed/measured), rounded up to 30 s; slower disks or smaller GPUs should raise `OLLAMA_TIMEOUT_MS`.
- `compose_panel` and `OllamaBwsJudge` no longer drop judge votes silently: every dropped judgment is attributed per judge with reason (`timeout`, `empty_reply`, `parse_failure`, `unreachable`) and tuple order, songs dropping below `MIN_PANEL_JUDGES = 3` are voided with `INSUFFICIENT_JUDGES`, judge `/api/chat` requests check `/api/show` capabilities to pass `think: false` when thinking is supported (leaving realizers untouched) and pin `options.num_ctx = JUDGE_NUM_CTX` (`16_384`, sized from the largest shipped progression at 2 chars/token + `num_predict` + margin).
- `src/vocal/soulx-singer.ts` tracks active subprocesses, attaches a shell-free POSIX stdin-EOF process-group parent-death guard (`src/vocal/posix-parent-guard.ts`) alongside detached process groups, removes handles on `exit` while skipping PID-based kills once exited, enforces a whole-render deadline (`SOULX_RENDER_DEADLINE_MS = 900_000`, overridable via `SOULX_RENDER_DEADLINE_MS` with stderr logging), kills the full child process tree on abort, deadline, `stop_playback`, or server shutdown (`SHUTDOWN_HARD_EXIT_MS = 5_000`, `128 + signal number` exit codes, immediate exit on a second signal, and in-flight request draining on `stdin` EOF).
- Progress notifications (`notifications/progress`) are emitted per sample in `auto_reharmonize` (`done/maxSamples`) and per stage/take in the SoulX render path of `play_song` when a progress token is provided.
- The six audio inspection tools (`analyze_audio`, `transcribe_audio`, `score_audio_take`, `view_spectrogram`, `check_loop_seam`, `compare_balance`) enforce a primary `AUDIO_MAX_DURATION_SEC = 600` s gate from cheap WAV header inspection with a header-derived byte backstop (`1 MiB` metadata slack) and a `1 GiB` fallback ceiling (`AUDIO_MAX_FILE_BYTES = 1_073_741_824`) when headers cannot be parsed (overridable via `AJS_AUDIO_MAX_DURATION_SEC` and `AJS_AUDIO_MAX_FILE_BYTES`).
- Added a live registry test verifying `README.md:416` and `site/src/content/docs/handbook/mcp-tools.md` stay aligned with the server's registered tools and prompt templates.

## [2.9.0] - 2026-11-05

### Added â€” a listening review in the cockpit
- The cockpit has a Review mode (`apps/cockpit/src/review.ts`, `src/vocal/listening-review.ts`): a
  listening review of a mix with saved sessions and one loudness for every clip, so a person can mark
  the phrases they hear as wrong.

### Added â€” research tooling for a defect detector (not shipped as a feature)
- `scripts/planter.py` plants known defects (a phrase heard twice, a skipped span, a click at a
  seam, and a "sham" seam that changes nothing) by editing a pick's plan and rendering it through
  the production splicer, so every planted defect has a real join's signature and an exact label.
  Each plant is checked against the clean render and dropped if the defect is not measurably there.
- `scripts/detector/` trains small defect heads on frozen audio-encoder features (MERT-v1-330M,
  CC-BY-NC-4.0, research only; Dasheng-0.6B, Apache-2.0) and evaluates them per defect kind against
  clean clips, with splits by song or mix, never by clip, and a check that the detector is not just
  finding seams. The operating point is fitted on held-out validation mixes. No detector ships in
  this release.

### Changed â€” the sung hymns over Kimi-K3 piano arrangements
- Amazing Grace and America the Beautiful are re-recorded over piano arrangements written for each
  hymn by Kimi-K3 (`src/vocal/arrangements/`, CC0), in place of the block-chord beds. The voice is
  SoulX-Singer's zh example voice. Each hymn has its own tempo and emphasis shape from the research
  seat, and phrase endings are held into the rest and released. The Director passed both by ear
  (2026-10-08). The landing page's recordings, 3D view and numbers, and the handbook's table, are
  updated together.
- Gates on the new performances: timing 107 of 112 and 217 of 224 syllables within 40 ms; pitch
  135 of 140 and 218 of 224 notes within 50 cents on at least one tracker.
- The Battle Hymn of the Republic joins them on the landing page (third player, 3D view and
  numbers: timing 283 of 414, pitch 360 of 424; its quick dotted notes ride on the singer's own
  timing by design). The README's listening section and its seven translations say three hymns.

### Fixed â€” a near-silent "jah" in the Battle Hymn
- The voice gate (`scripts/voice_gate.py`, pyannote segmentation) found the published Battle
  Hymn's "jah" at 0:52 at -42 dB: the aligner had dated it 0.7 s late, on its own fading tail.
  The pick now distrusts any onset more than 0.3 s from where its neighbours put the take, and
  takes that syllable from another take. The Battle Hymn and America the Beautiful are
  re-published with it (Battle Hymn timing 285 of 414, pitch 368 of 424); Amazing Grace's pick
  was unaffected. The voice gate runs by default in `sing_clock.py`.

### Added â€” the sung-exemplar method
- `scripts/arrange-hymn.ts` commissions a hymn's piano arrangement in one command (brief from
  `hymns.ts`, Kimi-K3 on OpenRouter with the cost recorded, LilyPond compile, import, melody
  check). `docs/sung-exemplar-method.md` is the order of work from hymn to published recording.
- Interpretation: per-rule amounts, a per-hymn shape, the opt-in Glory package, and
  phrase-final holds in warp placement.

### Added â€” per-phrase evidence of audible defects
- `scripts/phrase_evidence.py` writes `phrase-evidence.json` (`ai-jam-sessions/phrase-evidence/v1`)
  for a reviewed mix. Each phrase gets plan facts (joins, switches between takes, air, shift
  differences, stretches, distance from a rendered-segment boundary) and four measurements at
  every join, each ranked against non-join controls in the same take: spectral jump,
  repeat/skip similarity (on frame-to-frame spectral change, because a held vowel is
  self-similar), click/noise, and F0 step / octave / voicing flip. It never reads review
  marks, which are the labels it is evaluated against.
- First look on the 124 marked phrases: pooled, several features separate marked phrases
  (AUC up to 0.69), but within a mix most of that vanishes (switches 0.63 and spectral jump
  0.65 hold up). The cut-placement mix carries both the most joins and the most marks, so any
  evaluation must keep each mix's phrases in one fold.

## [2.8.0] - 2026-10-07

**Two hymns, sung.** Amazing Grace and America the Beautiful are sung whole, every verse, on the
piano's clock, and both passed by ear:
- a sound check first;
- sixteen takes of a score-conditioned singer (SoulX-Singer), rendered on a rented GPU through offrig;
- one take per phrase, chosen by a local listener and a pitch tracker;
- warp placement, so nothing inside a phrase is cut;
- timing and pitch gates that each read with two instruments;
- a listening review whose marks traced the remaining defects to their causes.

The landing page is rewritten around the two performances, with a three.js view of the voice over
the piano. The library's America the Beautiful is now Ward's own Materna melody.

### Changed â€” the v2.8.0 treatment
- README: "Listen first: two hymns, sung on the beat", the whole-song vocal route with the sound
  check and the listening review, and seven translations regenerated locally.
- Handbook: the Vocals page is rewritten for the whole-song route. MCP tools lists all 56 tools,
  adding `check_loop_seam` and `compare_balance`, which were missing.
- Tool and song counts corrected where they had drifted (56 tools; the share description no longer
  says 120 songs).
- Three experiment scripts named a home-directory path to the Ollama binary. They now use
  `${OLLAMA_BIN:-ollama}`.

### Changed â€” the pitch gate reads with two trackers
- `vocal_clock.py pitch` now reads every note with FCPE, and pYIN re-reads only the notes FCPE
  puts off (FAIL, untrackable, unvoiced), each over its own window. A note fails only when both
  trackers put it off, as the timing gate already requires of its two instruments. The receipt
  records `recheck` (re-read, rescued, both_off with ids), and each re-read row carries
  `pyin_cents_mean`, `pyin_status` and `cross_check`.
- On the two passed hymn performances: Amazing Grace 5 re-read, 1 rescued, 4 off on both (pYIN
  alone: 4 off); America 8 re-read, 4 rescued, 4 off on both (pYIN alone: 3). The gate takes
  11â€“13 s a performance instead of about 3 minutes. `--tracker pyin` keeps the old instrument,
  and `--no-recheck` gives FCPE alone.

### Changed â€” phrase scoring ranks pitch with FCPE
- `vocal_clock.track_f0(tracker="fcpe")` adds torchfcpe (MIT). On a Â±40 c synthetic vibrato it
  reads +0.3 c with the full swing (pYIN +1.1 c, SwiftF0 +5.7 c with the swing clipped). On 721 notes
  of real hymn takes its per-note median sits a median 2.7 c from pYIN's (p90 7.0 c), at 0.2 s a
  take against pYIN's ~3 minutes.
- `phrase_scores.py` ranks with it by default (`--tracker`), so scoring 16 takes takes seconds,
  not 45 minutes. Each tracker gets its own pitch cache. The pitch gate still defaults to pYIN:
  changing the gate's instrument is a separate change.

### Changed â€” the landing page, rewritten around the two sung hymns
- Amazing Grace and America the Beautiful are front and centre: every verse, sung by a synthetic
  voice over the project's own piano, each with a player. A three.js view shows the sung line over
  the piano bed, lighting notes as the recording reaches them, with the line being sung underneath
  and its current syllable marked. A table gives what the gates measured on each performance.
- "How a take becomes a performance" explains the pipeline: score clock, sixteen takes on a rented
  GPU, one take per phrase, warp placement, two timing instruments and a pitch gate, then a person.
- `scripts/site-hymn-visual.ts` generates `site/src/data/hymns.visual.json` from the score clocks and
  the arrangements the beds were rendered from. A test fails if it drifts.
- The older partial vocal clips, superseded by the full performances, are removed from the site.

### Fixed â€” honks at phrase ends
- Warp placement ends each run at its last note plus a 0.15 s release, and at every rest
  in the score. The Director's A/B put every remaining honk in the raw takes, at the
  boundary between two separately rendered phrase segments. The old placement played
  on through that rest to the next syllable and carried the noise in.

### Added â€” warp placement
- `vocal_clock.py place --local --warp` (and `sing_clock.py --warp`) places each run of
  syllables from one take as one continuous, time-warped piece (WSOLA). The old placement
  cut every syllable and moved it alone, so a syllable moved later than its neighbour had
  its start played twice ("Gr-grace") and one moved earlier skipped audio. On the
  16-take phrase picks this removes 77 (Amazing Grace) and 166 (America) such joins.
  Timing is unchanged, and Amazing Grace's pitch fails drop from 5 to 1.

### Added â€” the listening review
- `scripts/review_marks.py page` builds a listening page for one or more picks. A
  reviewer plays the mix or the vocal alone and presses M wherever something sounds
  off, then picks a category and writes a note. Each mark records the reviewer's name
  and level (listener, musician, professional, or AI listener).
- `review_marks.py report` joins every mark to the second before it: the syllables
  and their takes, nearby switches between takes, air left by placement, and timing
  and pitch failures. When none of these explains a mark, the report names the raw
  take span to listen to. Marks from several reviewers are clustered and weighed by
  level, with separate weights for where something sounds off and what it is.

### Added â€” the phrase-by-phrase pick
- `vocal_clock.py repin --by-phrase` (and `sing_clock.py --by-phrase`) picks one take per phrase
  instead of one per word, so a phrase is never stitched from several renders: a join between
  takes, with their different tone and level, made the word-level pick sound jittery. Takes are
  ranked per phrase by intelligibility, then notes the pitch gate would fail, then syllables
  already in the gate; the first
  that sings every word of the phrase inside the word limit is used, and a phrase no single take
  can sing falls back to the word-level pick (the plan's `phrases` says which).
- `scripts/phrase_scores.py` scores every take per phrase: a local listener (Qwen3-Omni through
  llama.cpp's `llama-server`, given no lyrics) and the pitch gate's tracker. The listener only
  ranks takes: it writes what is sung on clear audio, but can fill in a famous line on unclear
  audio, so it never passes or fails one.

### Added â€” the timing gate's second instrument
- `vocal_clock.py verify --aligner` (and `sing_clock.py --aligner`) cross-checks every syllable
  with the singing forced aligner (HubertFA via `onset_aligner.align_phrases`, phrase by phrase).
  The detector stays the gate's instrument; the two instruments' steady offset (13-16 ms) is
  measured each run from the syllables the detector passes. A detector miss the aligner places
  within 40 ms is rescued; a syllable fails only when both instruments say it is off. The
  aligner alone never fails a syllable (it has gross errors of its own on long phrases); where it
  disputes a detector pass, the row is marked.
- Measured on the first whole-song renders: every large detector miss at a phrase end (up to
  +286 ms) was a detector error the aligner placed within 32 ms. Amazing Grace's timing passes;
  America keeps 7 syllables that both instruments call off.

### Fixed
- The aligner's vowel set lacked the dictionary's schwa (`ax`), so a word whose first vowel is a
  schwa ("the", "a", "a-bove") had no vowel onset. Six hymn words outside the aligner's dictionary
  are spelled from in-dictionary parts (`EXTRA_WORDS`), "ev'ry" as two syllables.

### Added â€” whole-song hymn arrangements for the sung exemplars
- America the Beautiful to *Materna* (Bâ™­, four verses, 3:16) and Amazing Grace to *New
  Britain* (G, four verses, 2:45), each with a piano introduction and ending. Public-domain
  melodies and texts, checked against published sources and Hymnary.org's incipits; original
  block-chord settings, dedicated to the public domain. Kept out of the song library, which
  feeds the datasets, and built in memory: no exemplar MIDI file is committed.
- `src/vocal/hymns.ts` holds the tunes, chords, verses and sources; `realizeHymn` writes every
  piano hand as a gapless chain of chords, so the session clock is the score.
  `build-score-clock.mjs` and `render-piano-bed.mjs` build an exemplar from it.
- Committed whole-song clocks: `scores/america-the-beautiful-materna.score-clock.v1.json`
  (224 syllables) and `scores/amazing-grace-new-britain.score-clock.v1.json` (112 syllables,
  28 held notes), each with a breath at every phrase end.

### Fixed
- The library's `america-the-beautiful` now sings *Materna*: one verse of the exemplar's tune
  and setting (Bâ™­, 92 BPM, 19 bars), with corrected musical-language text and provenance. Its
  earlier melody was not Ward's tune. The chord snapshot's America rows, the landing page's
  piano roll (now bars 2-6) and its caption follow; the landing page's older takes carry a
  correction note until the remake replaces them. The song stays outside the jam-actions-v1
  corpus (`POST_V1_CORPUS_IDS`), so no dataset changes.

### Found
- Both earlier exemplars sang the wrong melody: America's arrangement script wrote a line that
  is not *Materna*, and Amazing Grace's sung tune leaves *New Britain* after its fourth note. The
  pitch gate checked them against the same wrong score.

### Fixed â€” soulx_batch.py with relative paths
- `soulx_batch.py` resolves its path arguments before it changes into the SoulX-Singer
  checkout. A relative `--target` pointed at nothing after the change of directory; the first
  pod run stopped on it before rendering (it renders with absolute paths on the pod since).

### Added â€” whole songs on the score clock
- Held syllables: a `_` token in the clock's lyrics holds the previous syllable onto the next
  note (a melisma, as in New Britain's "A-ma-zing _ grace"). The clock keeps one event per
  syllable and lists the extra notes in its `melisma`; the SoulX exporter sends them as
  continuation notes, and the pitch gate judges each note against its own pitch.
- Notated rests: `build-score-clock.mjs --rests` ends each note where the melody track's note
  ends, so breaths and interludes are silence on the clock instead of a held note.
- Segments: `export_soulx_target.py --segment-gap S` splits a long target at rests into
  segments that tile the clock, so SoulX renders a phrase at a time.
- All three are opt-in. Without them, the existing clocks and targets are byte-identical
  (checked against `main` for both exemplars). Tests: `src/vocal/score-clock.test.ts`,
  `scripts/test_export_soulx_target.py` (new), `scripts/test_vocal_clock.py`.

### Added â€” vocal takes rendered on a rented GPU
- `scripts/soulx_batch.py` loads SoulX-Singer once and renders N takes into the `take-NN`
  layout `sing_clock.py` reads, skipping takes already on disk. On the local RTX 5090 a 35 s
  phrase took 2.8 s once the model was loaded (5.3 s), against about 12 s per take when every
  take starts a new process.
- `scripts/pod/`: the setup for an offrig `jam` pod. SoulX-Singer at a pinned commit with the
  one local patch, Python 3.10.20, the 72-package environment the local renders use (torch
  2.11.0+cu128), and the weights checked by Hugging Face revision and sha256. The session, from
  plan to shutdown: `docs/vocal-offrig.md`.
- `sing_clock.py` refuses a take on disk that was sung from another target, or that has no
  receipt (`STALE TAKE`), instead of judging it against a clock it was not sung to. That check
  is what makes takes rendered elsewhere safe to drop in.

### Fixed
- A take receipt's `generated_frames` now counts SoulX's own 24 kHz output. It counted the
  frames after resampling to 48 kHz. Nothing read the field.

### Changed â€” coverage gates
- Lines 88.35% (15346/17368) â†’ 94.67% (16444/17368). Statements 86.65% (17076/19706) â†’ 92.99% (18326/19706). Functions 87.32% (2494/2856) â†’ 95.16% (2718/2856). Branches 77.7% (9084/11690) â†’ 82.89% (9690/11690). Measured 2026-10-06 with `SKIP_DSP_VERIFICATION=1`. The local vitest floor is statements 90, lines 92, functions 93, branches 80. Codecov patch and project statuses block at 90% lines, and the project status allows a 1% drop.

### Added â€” the vocal sound check, stage 1: a timing footprint before the song
- `scripts/soundcheck.py`: the same voice sings a 16-word calibration phrase several times at the
  song's tempo and median pitch, before the song is rendered. Vowel onsets are dated with the 40 ms
  gate's own instrument. It reports bias and scatter per consonant group (none, stop, fricative,
  sonorant), corrects a group only when its lead is steady across takes, compares held and short
  notes, and predicts how many takes the song needs so every syllable has at least one within
  40 ms (pass@k with a union bound). Timing is treated as a footprint, not an offset: SoulX
  placement is random between renders, and correcting it with one number does not converge.
- Two instruments, no hand calibration. A singing forced aligner (HubertFA, ONNX, via
  `scripts/onset_aligner.py`) places every phoneme of the known lyrics and is the primary
  onset; the gate's energy detector is the cross-check. The offset between their definitions
  is measured on every run from the stop and fricative words, readings that disagree are
  flagged, and takes needed is reported both for placeable and for confirmed syllables. The
  word picker selects with the same detector the gate grades with, so without a second
  instrument the gate partly checks the detector against itself.
- Design and research grounding: `docs/vocal-soundcheck.md`. Tests: `scripts/test_soundcheck.py`
  (synthetic takes with known offsets and a fake aligner, so every reported number has an exact expected answer).

### Fixed â€” a file where the journal directory should be is named as the cause
- When the practice journal's path was a file, the directory check passed (`existsSync` is true
  for a file too) and the write failed instead, so the warning blamed a missing file: `ENOENT` on
  Windows, `ENOTDIR` elsewhere. It now says a file is in the way and to move or rename it, the
  same on every OS. The take still finishes and exits 0. Found by the CLI coverage tests in #66.

### Fixed â€” pause and resume, the practice journal filter, and an empty song list
- **Resume works after a pause.** `pause()` settles a player's `play()` promise, and `play_song`
  hung its teardown on that promise: a pause disconnected the audio and cleared the player, so
  the next resume answered "Nothing is paused." This held for library songs and both MIDI-file
  paths. Playback now outlives a pause and tears down only when it really ends (finished, stopped,
  or superseded). Resume also returns at once; before, it would have waited until the song ended.
  Measure mode keeps its step-and-stop behaviour: only a pause made through `pause_playback`
  keeps playback open.
- **A sung lead stops on pause**, and the pause says so. The lead is one pre-rendered buffer with
  no pause of its own, so it cannot resume in step with the piano.
- **`read_practice_journal` with `song_id` finds the song's own notes.** Entries name a song by
  its title, and the filter matched only the id. A known id now matches its title as well.
- **`list_songs` with no matches** says "No songs found matching your criteria." without a
  "Found 0 song(s):" heading over it.
- Found by the coverage tests in #63, which pinned them unfixed.

### Added â€” spectral balance, against pink noise or a reference render
- `analyze_audio` gains a Balance section: each of seven bands' share of the energy (sub, bass,
  low-mid, mid, high-mid, presence, brilliance) with its deviation from pink noise, the spectral
  centroid, the 85% rolloff, and the tilt in dB per octave (pink noise 0, white noise +3).
  Silence is gated, so a long tail does not drag the average to the noise floor.
- New MCP tool `compare_balance` (56th): a render against a reference that is known to be right,
  band by band in dB. Each band is a share of its own file's energy, so loudness cancels out.
- It gives no verdicts on purpose: there is no correct spectrum for music, and a fixed "too much
  low-mid" bar would flag half a catalogue. The comparison against a reference is the question
  that has an answer.
- The tilt is fitted only over octaves within 20 dB of the strongest one, and is reported as
  absent when fewer than three qualify. Fitted over every octave, the empty ones at both ends of
  a peaked sound swung it to nonsense: a chord progression with nothing above 2 kHz read
  +1.5 dB/octave, "brighter than pink".
- Validation: sines land in their band with the centroid at their frequency; white noise reads
  +3 dB/octave; pink noise (Paul Kellet's filter, a published design) reads flat in every band
  within 1 dB; and a low-passed re-render compares as darker in the top bands and the tilt.

### Added â€” the integrity half of audio inspection: defects, loudness, and the loop seam
- `analyze_audio`'s Level section now reports the numbers a mixdown review actually needs:
  BS.1770-4 integrated loudness in LUFS (plus momentary max), the sample peak in dBFS with its
  time, the RMS in dBFS, and a clipped-sample count with run lengths â€” replacing the bare
  linear peak/RMS line, whose clipping hint was a threshold guess. The K-weighting biquads are
  designed at the caller's sample rate with the DeMan (2024) formulas, so the 48 kHz special case
  lands on the constants the standard prints (pinned by test), and the implementation cross-checks
  within 0.1 LU of ffmpeg's libebur128.
- A new Defects section in `analyze_audio`, from two new detectors in `src/audio/`: `detectGaps`
  finds interior silences (leading and trailing silence is arrangement, not damage; under 50 ms is
  articulation, both gates by default) and `detectBursts` finds noise bursts by spectral flatness
  plus a local energy jump, and isolated clicks by sample slope. Tuning was measured against the
  studio's ablation clips: clean melodies read flatness 0.004 against the burst clip's 0.83, and
  a 6 dB energy bar missed the 40 ms noise burst's +5.6 dB in-frame â€” so the bar is 4 dB, decided
  by the fixture, and both detectors ship caveats naming their own false-positive mode.
- New MCP tool `check_loop_seam` (55th): judges where a loop's end wraps back to its start â€” the
  single most common bug in game music â€” as the extrapolated waveform step (a phase-perfect loop
  reads clean even when the raw boundary sample jumps, because what matters is whether the wave
  continues into the head), burst-shaped energy at the wrapped join from the defects layer, and
  the RMS level shift across the seam. Verdicts are named after the fix: `click-risk`,
  `level-jump`.
- Validation: the dropout and burst fixtures in `src/audio/defects.test.ts` port the studio's
  ablation clip recipes sample-for-sample (200Ã— flatness separability clean-vs-defect), and the
  detectors run against the real clips find the 150 ms dropout at 3.153 s and the 40 ms burst at
  2.438 s â€” and correctly report that the burst clip's own encode clipped 53 samples.

## [2.7.0] - 2026-09-29

### Added â€” America the Beautiful, a public-domain folk exemplar
- New library song `america-the-beautiful` (Samuel A. Ward, 1882, public domain). The arrangement was made in this repository with `midi-file`, in F major at 80 BPM, melody F4â€“C5, and its provenance block says `arrangement_license: "Public-Domain"`. It ships in the npm package. The library is 109 songs; 15 MIDI files ship and 94 stay fetch-only.
- It is the folk exemplar on the landing page, in the README, and in the handbook.
- Score clock, piano-roll SVG, and a SoulX-Singer vocal route (four takes, word-level pick). Timing gate PASS (worst 5.6 ms). Pitch gate PASS (global offset âˆ’5.6 cents, scatter SD 19.9 cents), with three warnings left on the page: "O" and "beau" flat (~âˆ’32 cents), "cious" sharp (+40 cents). Order, one-voice, and fits-timeline stay FAIL without a Comfy Cloud transcript.
- `play` and `play_song` accept a `soulx` singer backend (`--singer-backend` / `singerBackend`), optional melody track, and an optional reference clip. The default backend is still Kokoro.

### Fixed â€” published datasets no longer carry arrangements whose licence could not be established

The song-library audit of 2026-09-09 re-derived every song's provenance from the MIDI bytes, but it left `datasets/**` untouched. Two published datasets kept records built from four songs whose files did not come from piano-midi.de and carry no established arrangement licence, while attributing them to Bernd Krueger under CC-BY-SA-3.0-DE. The full account is in `docs/findings/published-dataset-licence-audit.md`.

- **`jam-actions-v0` public subset 0.6.0** ([`10.5281/zenodo.22961580`](https://doi.org/10.5281/zenodo.22961580)) â€” withdraws the 58 records from Chopin Op. 9 No. 2 and Op. 28 No. 4, Beethoven "PathÃ©tique" II and Schumann "TrÃ¤umerei" (midiworld.com and bitmidi.com files). 57 records remain, byte-identical to 0.5.0. The historical `evals/` artifacts, the 0.5.0 deposit receipt and the card-check note are no longer part of the package; they describe the 115-record composition and stay in git history.
- **`jam-actions-acoustic-v0` 1.1.0** â€” withdraws the 36 "TrÃ¤umerei" records. 72 records remain, byte-identical to 1.0.2.
- **Library evidence gate** in `src/dataset/package-public.ts` â€” the packager now refuses any record whose song's library provenance does not name a redistributable arrangement licence, whose file title contradicts the catalogue, or whose `midi_sidecar.midi_sha256` differs from the evidenced file. It fails closed, and it refuses exactly the 58 withdrawn records when run against the 0.5.x package.
- **`src/dataset/published-evidence.test.ts`** re-runs the evidence check on every committed published package (v0-public, acoustic-v0, v1, v1-probe), so a later provenance change fails the build on the published sets themselves.
- **The Zenodo publish workflow** runs that evidence test immediately before minting, and its release-gate step now restores the sealed Slice-21 trace sources from their tag (each pinned by sha256, read through the new `check-release-gate.ts --artifacts-root`), since 0.6.0 no longer ships them. The historical gate verdict reproduces unchanged.
- The working corpus marks the 58 records `record_verdict: "excluded"` with the reason; `PROVENANCE-NOTE.md`, the README, the handbook and the dataset cards describe the correction.
- The `jam-ft-v1-qwen25` adapters are withdrawn, because their training data included records from the four songs. Their evaluation reports stand as recorded.

## [2.6.1] - 2026-09-14

### Changed â€” the RL handbook chapter now reports what the arc actually found
- `Reinforcement learning on the substrate` was written after three training runs and said the
  training "works, is smaller than it looks, and does the opposite of what we expected." That is
  still true and is still on the page. What it did not have was the measurement that explains it.
- **The model being trained could only ever reach 39% of the problems.** Across 64 samples the
  instruction-tuned checkpoint emits fewer than two distinct openings per item out of sixteen
  admissible ones, and its favourite is inadmissible on 64% of them. The distribution was not
  concentrated with a tail to move; it was degenerate. Six phases had been redistributing mass
  that was not there.
- **Training made coverage worse**, 39% â†’ 37% â†’ 33%. Using the pretrained checkpoint instead of
  the instruction-tuned one, dropping the chat wrapper, and prepending one ~750-character worked
  example takes it to **92%** â€” +51 points [+38.7, +62.7], paired by item, no training and no
  rented GPU. Repeated on a second sampling seed; the two runs land within a tenth of a point.
- The page keeps every caveat rather than the headline: the per-sample pass rate of the base
  model is *lower*, this is re-weighting rather than new capability, a fifty-line heuristic still
  scores 32/32, and the worked example itself is an untested knob.

## [2.6.0] - 2026-09-09

### Fixed â€” the song library's provenance
- Every song's JSON now carries an evidence-backed `provenance` block: the URL it was downloaded
  from, the site's terms (URL and quote), the arranger as the MIDI's own text and copyright events
  name them, the file's SHA-256 and a title verdict. `scripts/provenance-audit.ts` regenerates it.
- Twelve library files were a different piece than their name (among them `scarborough-fair.mid`
  = Greensleeves and `the-water-is-wide.mid` = Foster's "The Glendy Burk"); they are quarantined
  under `songs/quarantine/` and the library is 108 songs, not 120.
- **The npm package no longer redistributes MIDI whose licence is unverified.** Of the 108, 14 carry
  a redistributable licence (piano-midi.de CC-BY-SA-3.0-DE; Mutopia Public Domain) and ship;
  `songs/library/.npmignore` is generated from the provenance blocks and a test keeps it current.
  The rest are marked *unfetched* in `ai-jam-sessions library` and downloaded by
  `ai-jam-sessions library fetch --accept-source-terms` from their recorded source, under that
  source's terms, checked against the recorded SHA-256. Earlier versions shipped all 120 files.

### Added â€” jam-actions-v1: the corpus that shows its work
- `datasets/jam-actions-v1/` at 146 records (106 train / 40 test, split by song), nine task
  families over the eleven public-domain pieces whose arrangements carry a verified licence
  (`src/dataset/acoustic-v1/allowlist.ts` derives the set from the library's provenance blocks and a
  test locks it), schema `jam-actions-v1/1.0.0`. Acoustic, harmony and compare assistant turns state
  the measured quantity, the gate, the subtraction and the word before the label; the label is
  always the engine's predicate on the measurement, verified by test. Earlier working versions of
  the corpus (268, 349, 371 records over 27 songs) were never published; their results are recorded
  in `experiments/coverage-v1-sft/RESULTS*.md` as the arc that found the target.
- `datasets/jam-actions-v1-probe/`: 24 evaluation-only acoustic takes within 10 ms or 5 cents of a
  gate on the held-out songs. Its 72-take predecessor is the set that separated a sign-reader from
  a comparator.
- The experiment contract in `src/dataset/experiment/` (published-schema registry, split-by-song,
  generic trivial baselines, tool-less baseline gate) and `experiments/coverage-v1-sft/` with every
  run's receipts and raw completions.
- Results: a Qwen2.5-3B rank-16 LoRA at one unchanged recipe scored 54/54 on held-out acoustic
  takes (two seeds), 116/117 overall on the release corpus and 72/72 on the probe, against a base of
  23/54 and 66/117; the 7B at the same recipe 54/54 and 72/72. The seven runs before it, on the same
  recipe, learned a class prior from a bare label and sign-reading from a worded comparison
  (`RESULTS*.md`).
- `experiments/acoustic-sft/runpod.mjs`: pods named by experiment, teardown by id only, refusal to
  deploy beside foreign pods, and adoption or teardown of a pod that a failed create still made.

### Fixed
- `scorePerformance` capped the "correct" window at the caller's tolerance; the 40 ms house gate is
  now exactly the verdict window at every tempo, and the server comment says what the code does.
- The v1 timing rule is two-sided (`|onset| > 40`), matching the product; it had been late-only.

### Changed
- HF card corrections for `jam-actions-acoustic-v0` (1.0.2) and the enriched `jam-actions-v0` card
  adopted as 0.5.1 with a push-workflow guard against overwriting a card edited on Hugging Face.

## [2.5.0] - 2026-09-08

### Added â€” the live ensemble: watching the band while the music plays

v2.4.0 gave the model ears for finished recordings. This release lets it watch a performance while
it is still going, and adds one more tool to do it.

- `ensemble_now` â€” every instrument's held notes, how long each has been held, and the combined
  chord across the ensemble. In a duet the voices are reported separately, so a piano holding a
  triad and a synth carrying a line above it are two entries rather than one blur.

**Two channels, and the cheap one is the accurate one.** When this server performs, it knows
exactly what it sent to each engine, because it sent it. A chord is not a transcription problem;
it is three note-ons. That channel has no model in it, no inference, no confidence score, and no
latency worth naming. The obvious design would have pointed a polyphonic transcriber at the audio
to answer a question we already had the answer to â€” slower, less accurate, and several hundred
megabytes heavier.

Beside it runs an acoustic channel for **verification, not discovery**: each engine fans its output
into a private analysis bus, so every instrument is measured at the source with no source
separation and no ambiguity about which sound belongs to which. It is how you learn that a take
clipped, a sung line drifted off the clock, or an engine went silent while still being sent notes.
When the two channels disagree, that is a fact about the render and never a correction to the note
list.

Measured cost is about **9 microseconds per audio callback** against a 42.67 ms block, with zero
dropped samples. An instrument with no observer costs nothing, and an observer cannot break a
performance: the tap fans out of the engine's output and never sits between it and your speakers.

Latency is stated rather than implied â€” roughly 23 ms for pitch, 70 ms for a confirmed onset.
Onsets closer to the present than that are withheld rather than reported and later retracted.

Limits, documented because they are actionable: the acoustic tracker follows one line at a time and
will not name the notes of a chord; a layered engine's children are tapped individually and never
as a mix; and an instrument with no tap is not a silent instrument.

### Added â€” build your own datasets

The machinery behind this repo's datasets is now a declarable contract rather than one hand-built
experiment. Declare a task â€” a closed verdict set, the thresholds the answer depends on, the cases,
and the unit you hold out by â€” and you get SFT formatting, per-class scoring, trivial baselines over
your declared set, and a check that no holdout unit straddles the split.

`experiments/_template/` is a worked example that runs, and its README carries the contract each
rule cost something to learn: ground truth is constructed rather than written down, labels are
verified against what the tools measure, you split by the unit that leaks, and any result is
reported beside its baselines and the base model.

### Known limitation â€” the waveform hash is not portable across JS engines

Each acoustic record carries `wav_sha256`, the hash of the audio its recipe produces, and the
dataset card says re-rendering from the recipe reproduces the same bytes. On a different JavaScript
engine, for two of the 108 records, it does not.

The renderer calls `Math.pow` and `Math.sin` once per sample. Neither is required by ECMA-262 to be
correctly rounded, and V8's results changed between the versions in Node 22 and Node 24: of the
27,869 distinct `Math.pow(2, x)` arguments this corpus evaluates, **253 (0.91%) return a different
double**. Almost all of that disappears under 16-bit quantisation, but the `extra` perturbation of
FÃ¼r Elise lands on MIDI 63, where the semitone ratio itself differs by one unit in the last place,
and its two records hash differently.

Found by running the new reproducibility gate on the full CI matrix, which is the first time it had
executed anywhere but Node 22. Every other field of every record reproduces on any engine, and the
tests now assert those two claims separately rather than one claim that is only sometimes true.

Making the waveform bit-portable means replacing the transcendentals with a fixed implementation.
That changes every waveform hash and therefore every record, so it needs a new schema version and a
republish. Not done here; the corpus is unchanged and the limitation is documented instead.

### Fixed

- **The acoustic corpus is now reproducible end to end.** Its reproducibility gate covered 109 of
  115 published paths, and three of the six it missed were never emitted by the generator at all â€”
  regenerating the corpus deleted `VERSION`, `CITATION.cff` and `LICENSE-DATASET.md` and produced a
  112-entry manifest where 115 are published. A full regeneration now reproduces every file and the
  checksum manifest byte for byte.
- The checksum manifest is written in the published breadth-first path order. A flat sort put
  `splits.json` after all 108 record files and silently produced a different manifest for identical
  content.
- The acoustic evaluation counted perturbation kinds while grading against gold verdicts, and
  reported a majority-class baseline naming a label no model could emit. The numbers were correct;
  the label was not. Baselines now compute over the declared class set.
- The published-schema registry knew 2 of the 12 schema versions published under `datasets/`, so it
  reported having checked collisions it had never heard of. All twelve are registered and a test
  derives the set from disk.
- A false disagreement fired on every chord, because the monophonic pitch tracker correctly refuses
  to name a period in a triad. Narrowed to a single held note.
- `play_song` reported the wrong instrument in the roster when driving a non-piano engine.

## [2.4.0] - 2026-09-07

### Added â€” the audio inspector: the model can measure sound, not just make it

Until now this server could render audio but never examine it. The model played, a human listened,
and the model took their word for it. Four new tools close that gap, and they are built on the
principle the repo already proved with its MIDI inspector: a model cannot reliably eyeball a
picture, so give it deterministic queries instead.

- `analyze_audio` â€” onsets, pitch contour and level from a WAV. Pitch in note names with cents,
  never raw frequencies.
- `transcribe_audio` â€” a monophonic recording as notes, with each note's deviation from concert
  pitch.
- `score_audio_take` â€” grade a performance against a library song **by ear**, then hand the result
  to the existing `view_scored_piano_roll` unchanged. Audio enters the scoring stack rather than
  sitting beside it.
- `view_spectrogram` â€” a constant-Q spectrogram with a piano-keyboard axis, optionally overlaid
  with the song's intended notes. Blind by default: it shows the sound alone and asks what you see
  before the overlay is available.

New `src/audio/` layer, dependency-free and identical in Node and the browser: FFT, windows, STFT,
mel filterbank, decibel scaling, constant-Q with sparse Brown-Puckette kernels, SuperFlux onset
detection, YIN pitch tracking with the cents gate, monophonic transcription, WAV decoding, PNG
rendering, and synthetic fixtures.

Also adds `jam-actions-acoustic-v0`, a 108-record corpus of grounded tool use over audio analysis,
whose labels are verified against what the tools actually measure rather than only against
themselves. Held out by phrase rather than by record. Not published.

Grounded in `docs/spectrogram-surface-study-2026-09.md`. The load-bearing finding: mel cannot
show a 50-cent error below 1 kHz, because Slaney mel is linear there at about 67 Hz per step while
50 cents at middle C is 7.7 Hz. So the constant-Q transform carries pitch and mel carries
legibility, and no gate ever routes through a picture.


## [2.3.0] - 2026-09-05

### Added â€” the score-clock vocal route (SoulX-Singer, local) â€” the vocal route

The Director-ratified way to put a sung line on a library song (2026-09-05). Route A below remains the live-play lead; this is how a mixed vocal is produced and proven.

- **One clock.** `scripts/build-score-clock.mjs` derives `scores/<song>.score-clock.v1.json` from the song's MIDI melody track (`--track`, `--list-tracks`) and lyrics (`--lyrics`, one token per note, syllables joined by `-`), on the **session's own timeline** â€” measures start when the longer hand finishes, so the bars the player actually plays (3.2â€“4.0 s here) rather than the MIDI's 2.4 s or `bar.dur/3`. Sample-rounded at 48 kHz; `--check` is a drift guard. `src/vocal/score-clock.ts` (+ tests).
- **A deterministic bed.** `scripts/render-piano-bed.mjs` bounces the piano offline through an injected `OfflineAudioContext` (both engines accept `audioContext`) to exactly the clock's length; live playback sleeps beat by beat and is not on the clock.
- **The singer.** [SoulX-Singer](https://github.com/Soul-AILab/SoulX-Singer) (Apache-2.0, score-conditioned, zero-shot timbre), run locally: `scripts/export_soulx_target.py` (clock â†’ SoulX metadata; `--syllable-words` makes every syllable its own re-articulated word) and `scripts/soulx_take.py` (one take â‰ˆ 5 s of GPU). Local patch for Windows in `scripts/patches/`.
- **The instrument.** `scripts/vocal_clock.py`: `verify` dates every vowel onset on the artifact (400â€“3000 Hz band, âˆ’6 dB rise) and gates |onset âˆ’ t_sec| â‰¤ 40 ms, word order, one voice, timeline fit, sample-exact length; `pitch` gates score MIDI vs pYIN F0 at the vowel nucleus (fail > 50 c, warn > 25 c, global offset > 20 c; SwiftF0 cross-check); `repin --candidate` picks, per word, the take whose syllables are internally on the clock and cuts only between words; `place --local` splices with 50 ms crossfades (cloud `place_exact` path kept); `mix --local` gain-stages from a meter with a headroom rule; `transcribe` (ElevenLabs scribe on Comfy Cloud) for order and one-voice. **Any FAIL and it is not a mix.** Receipts under `scores/receipts/`.
- **Grounding.** `docs/vocal-singing-study-2026-09.md` â€” five Opus lanes: music models still cannot take MIDI (June ruling holds); ElevenLabs STS has no pitch contract (route withdrawn); SoulX-Singer refutes "only DiffSinger honors MIDI"; the pitch-gate thresholds carry their citations. Handbook: *Vocals â€” sing a song on the clock*.
- **Measured on the way (see `docs/vocal-clock.md`):** the kickoff's piano table was 0.8 s early from m4 (an RH-only walk); Scribe word starts are Â±100â€“700 ms on sung audio; SwiftF0 reads a Â±40 c vibrato +20 c sharp; a voiced consonant is already at the next pitch 150 ms before its vowel; a sung word is legato inside ("A"â†’"ma" glides Bb3â†’Eb4 over 180 ms), so cuts happen only between words; feeding timing errors back into the next target does not converge (stochastic, not a bias); Seed Audio cannot sing a melody or hold a note, whatever the prompt.

### Added â€” score-locked sung lead (Route A)

- **`--lyrics` / `--lyrics-file` on `play`** (and `play_song.lyrics`) align English lyrics to the right-hand melody: vowel nucleus on the MIDI beat, onset consonants in the preceding gap, leftover duration on the nucleus, diphthong split on long notes, leftover notes as melisma. The additive vocal-synth engine renders that score; `synth`/`vocal`/`tract` engines are not used as the lead when lyrics are set (they become piano accompaniment).
- First slice: `ai-jam-sessions play amazing-grace --lyrics "Amazing grace how sweet the sound" --measures 1-8`.
- Sung melody is octave-placed into G3â€“E4 so F0 stays under front-vowel F1. Default voice is `kokoro-af-heart`; extra phrase vibrato is off. `--measures` with lyrics plays the range **once**, not a loop.
- Live lead is mixed on the **same AudioContext as the piano**. The renderer is **Pink Trombone** (LF glottis + waveguide), not vocal-synth-engine's additive Kokoro tables â€” those are a vowel instrument and were the metallic shriek.
- **Breath is context:** a tank that fills only after a brief pause (~0.45 s catch-breath, professional ~14 s phrase) and thins the tone as it empties (Klatt aspiration, Prame vibrato-rate rise, small F0 residual). Opening rests are inhales.
- **Amazing Grace sings New Britain** (Eb: Bbâ€“Ebâ€“Gâ€¦), not the piano arrangement's chord tops. `play amazing-grace` uses the first-verse lyric line without `--lyrics`.
- **Lead path is fx-dub CAST/LOCK/PERFORM:** a locked Kokoro take is pitch-shifted onto the MIDI (`src/vocal/voice-changer.ts`). Set `JAM_KOKORO_LOCK_WAV`. Tract/additive are not the singer. Kokoro is local Apache TTS (not Comfy Cloud).
- **`--out file.wav`** (with `--lyrics`) writes the score-locked lead offline (`--svs-backend dsp`, default). `--svs-backend diffsinger` refuses until `DIFFSINGER_ROOT` is a commercial-safe OpenVPI pin (Route B).
- **`generate-song`** is the ACE-Step / DiffRhythm / YuE side door â€” it **refuses to run as a play engine** because those models cannot honor library MIDI (Route C).
- Route D (DSP dry + SVC timbre) is a handoff only â€” not in this package (AGPL / F0-from-audio; see the vocology-knowledge Route D note in the private readouts repo).

## [2.2.0] - 2026-08-20

**The release where the instrument got real ears and a listening room.** Every prior release played through synthesized approximations; this one ships a sampled Concert Grand as the default piano and a blind listening room â€” the Composition Panel â€” where the composition engine's output is ranked by ear under real listening-test discipline. Around them: a full health pass, receipted public-domain re-sourcing of two library works, and a stranger-test hardening pass over the packed artifact.

### Added â€” the sampled Concert Grand

- **`sample` is a first-class server engine and the default when a pack is installed** (`samples/AccurateSalamander` or `AI_JAM_SAMPLES_DIR`); the npm tarball stays sample-free by design. The oscillator piano remains the zero-dependency fallback, now with velocity-shaped brightness (a 1.4â€“7.2 kHz velocity lowpass) and a gentler master compressor on both synthesis doors.
- **The cockpit ships its own pruned pack** â€” 90 OGGs (30 roots at minor-third spacing Ã— 3 velocity layers, ~8 MB) regenerable via a deterministic pruner script with a full provenance manifest (source archive sha256, encoder settings, per-file map). Loads on the first user gesture, plays through the synth's own output chain, falls back seamlessly, and reports its state via `window.__cockpit.samplerState()`. Only the Concert Grand preset routes to samples â€” the other nine voices keep their synth characters. Samples: Salamander Grand Piano by Alexander Holm, CC-BY 3.0, credited in-app and here.

### Added â€” the Composition Panel (cockpit)

- **By ear** â€” blind pairwise A/B auditions of the composition engine's voicings over real library melodies: reference/A/B clips offline-rendered through the *real* voice path and loudness-matched (attenuate-only, â‰¤0.5 dB RMS, offsets recorded per trial); seeded, shuffled trial lists with hidden floor catch-trials; Bradley-Terry rankings with bootstrap CIs; a MUSHRA-style >15% post-screen; PROVISIONAL until every pair meets its vote budget and UNINTERPRETABLE when the floor gate fails â€” first-class outcomes, not errors. Matched-playhead A/B switching with keyboard control; runs persist beside (never inside) the score and export as JSON.
- **Local models** â€” the same ranking run by locally installed cross-family LLM judges (one seat per model family; the generator's whole lineage, embedding models, and cloud-routed tags never judge), with per-seat failure marked honestly and never substituted. **History** lists both run kinds; **Compare** reports Kendall Ï„-b and engine-rank match between a human run and an LLM run, naming a PROVISIONAL or UNINTERPRETABLE human side for what it is.
- The panel's engine system honors the maker contract: the local model's voicing spec is repaired by the part-at-a-time refiner before it competes.

### Added â€” the composition engine (`src/compose/`)

- A deterministic voice-leading gate with a style-invariant hard floor plus named style presets (`common-practice`, `lead-sheet`, `film-ambient`), membership-by-construction voicing specs, a part-at-a-time refiner, best-of-n scoring, and the **`compose_panel`** MCP tool â€” a blind cross-family ranking panel with the discrimination-floor gate (directional signal only, never a quality score).

### Changed

- **Long tool calls stream progress**: `compose_panel` emits MCP progress notifications from the first second (realization and per-judgment start events plus completions), so default 60-second clients survive multi-minute runs instead of timing out.
- **Errors teach**: invalid tool inputs return the protocol's `-32602` with messages that name the field, the expected shape, and an example (`notes must be an array of MIDI numbers, e.g. [60, 64, 67]`); `verify_harmony`'s failure paths join the structured `{code, message, hint}` envelope its siblings use; provoked CLI failures print `Error [CODE]` + `Hint:` with non-zero exits.
- **The tarball ships user docs, not the project's process history** â€” packed size 6.8 â†’ 4.9 MB, held by a pack regression test.
- **Satie GymnopÃ©die No. 1 and Debussy Arabesque No. 1 re-sourced from Mutopia public-domain bytes** with receipts (license page, archive sha256, typesetter credit) after the original arrangement provenance could not be verified; the frozen musical baselines were proven unchanged (120/120 songs, 12,982/12,982 implied-chord labels identical).
- A full health pass closed 45 findings across four audit stages â€” dependency/security currency, proactive hardening, humanized user-facing strings, and a look-preserving visual amend of the cockpit (design tokens, 24 px hit targets, focus-ring clearance, truncation, a Panel responsive breakpoint, and the CC-BY credit made visible on desktop).

### Tests

- 2,506 â†’ **3,033 passing (1 skipped)** across the server, cockpit, compose engine, panel machinery, pack integrity, and eval harnesses.

## [2.1.0] - 2026-07-22

**The release where the analyst became a maker.** The finetune line proved the model can *analyze* music through grounded tools; this release ships the loop that lets it *make* music under the same discipline. A model proposes a reharmonization; the platform's own deterministic tools gate it â€” the chord engine must confirm every intended voicing, every melody note is labeled against the new harmony â€” and only a verified interpretation goes on to be saved, played, and seen. Generation verified by construction: no rubric, no self-grading, no forced-choice proxy.

### Added â€” the maker loop (generate â†’ verify â†’ play â†’ see)

- **`verifyHarmony`** (`src/maker/verify-harmony.ts`, exported from the package root) â€” deterministic verification of a proposed reharmonization against a melody, productionized from `scripts/maker-loop-demo.ts`. Four checks, one structured verdict: **chord fidelity** through the same `inferChord` that powers jam briefs (canonical pitch-class comparison, so `D#7` â‰¡ `Eb7`; hard gate), **melody consonance** (chord-tone / named-tension / chromatic labels with a configurable chromatic ceiling, default 0.2; hard gate), **bass voice-leading** (semitone moves, max leap, stepwise ratio; informational), and **key membership** (raised-7th-aware in minor keys; informational â€” borrowed tones are flagged, never failed). The verifier vocabulary is exactly what the chord engine can detect â€” the deterministic instrument's vocabulary is the measurement boundary, by design.
- **`verify_harmony` MCP tool** â€” the maker loop's verification gate. Verify against a library song's melody (`songId` + `measures` range; the song's key auto-applies) or an inline melody. âœ… routes to `add_song` â†’ `play_song` â†’ `view_piano_roll`; âŒ routes back to revision. MCP tool count 46 â†’ **47**.
- **`maker_loop` prompt template** â€” the whole loop as a guided prompt: jam brief â†’ propose â†’ verify â†’ save â†’ play â†’ see. Prompt templates 3 â†’ **4**.
- **Jam briefs now route through the gate** â€” `ai_jam_sessions` brief instructions direct every reinterpretation through `verify_harmony` before `add_song`, and end at `view_piano_roll` so the maker sees what it made.
- `parseMeasureRange` exported from the songs module (shared by the jam brief and the new tool).

### Added â€” the E2 continuation gate (eval harness + receipts, not in the npm package)

- **`src/dataset/eval/model-continuation.ts`** â€” wires the locked, preregistered, never-used future-model slot of the E2 phrase-continuation eval (`FUTURE_MODEL_GROOVE_MARGIN = 0.15`): grooveOA(model, gold) minus grooveOA(shuffled, gold), with bar-number anchoring (Bar_1-relative and absolute-numbered continuations score identically), not_computable as a first-class result, and an aggregate that separates the all-pairs clear rate from computable-subset means. 12 unit tests pin the anchor identities (model â‰¡ gold â†’ margin = headroom; model â‰¡ shuffled(gold) â†’ margin = 0 exactly).
- **`scripts/e2-continuation-gate.ts`** â€” the maker arc's $0 pre-training gate: pins the sealed 22-pair cohort by ID, ANDON-halts unless the shuffled control reproduces the sealed artifact (observed max |Î”| = 0), reports per-pair *headroom* (max attainable margin), and runs generators through the unchanged sealed E2 machinery (system prompt, tolerant parser, FM-4 retry, seeded sampling). Plus `scripts/e2-gate-summary.ts` for the receipted results table.
- **Gate outcome (the $0 catch):** *nobody* clears the locked bar â€” not base qwen2.5:7b, not the ten frozen jam-ft adapters, not a Claude ceiling run composed from prompt-only briefs. Cause: 9/22 pairs have headroom < 0.15 (three at exactly 0), and the shuffled-bars control inherits the gold performance's rubato micro-timing, so the bar rewards verbatim performance cloning over musical continuation. Verdict per the preregistered decision matrix: **fix the task/bar before spending** â€” no training arc fires on this instrument. Full report: `docs/maker-arc-e2-gate-report.md`.
- `OllamaBackend` accepts opt-in generation options (seed / temperature / num_predict) forwarded as the `/api/chat` `options` field; prior callers are byte-identical. `synthTimedEventsFromRemi` + `E2_SYSTEM_TEXT` exported for the gate.

### Fixed

- **`inferChord` now understands "+"-joined simultaneous notes** ("C3+E3+G3:q" â€” the chord notation MIDI ingest emits). It previously tokenized on whitespace only, so the whole voicing arrived as one unparseable token and jam briefs for MIDI-ingested songs showed `N/A` in the implied-chord column. `verifyHarmony` had pre-expanded "+" to spaces as a workaround; that adapter is gone â€” the engine takes the notation natively.
- **`computeContour` now follows the top tone of "+"-joined chords.** Chord tokens previously failed the single-note parse and were silently dropped, so a chord-heavy MIDI-ingested right hand always read `static` in the jam brief's melody outline. Each chord now contributes its highest note â€” the melody voice, the same rule the sing-along contour mode already uses â€” so those songs get real contours. (Deliberately not a naive token split: that would have read one chord's simultaneous notes as a melodic run.)

## [2.0.0] - 2026-07-11

**The release where the dataset proved its discipline â€” twice.** The headline is a breaking engines bump (Node 22), but the story is the fine-tuning arc the dataset was built to enable: a preregistered v0 run that returned an honest negative, a v1 data pass with execution-verified grounding traces that moved the primary metric +0.20 â€” and a frozen honesty rule that still withheld the victory claim at 12/16 paired wins against a â‰¥13/16 bar. Both receipted reports ship in `docs/`. Along the way, the v1 pipeline's execution gate caught a real defect in the published dataset's Bach records, now fixed in the working set with full errata.

### BREAKING

- **Node.js floor rises 20 â†’ 22** (`node-web-audio-api` 2.0). `engines.node >=22.0.0`; Node 20 installs will refuse. No API changes â€” the MCP tool surface, CLI, and cockpit are unchanged.

### Fixed

- **Library: 12 song `key` fields corrected to content-detected keys** (PR #21), and `songs/**` edits now trigger CI (they previously drew no CI at all).
- **Dataset working set â€” revision r001:** `bach-prelude-c-major-bwv846:m061-064` retargeted to `m061-062`; the record's window, tool-call args, and annotation anchors overshot the 62-measure reality of BWV 846 (prelude mm. 1â€“35 + fugue mm. 36â€“62). Found by the v1 fine-tune pipeline's new live-server execution gate; the sealed published package (v0.4.3) is untouched and its checksums + release gate keep passing. [Erratum 001](docs/jam-actions-v0-erratum-001-bach-m061-064.md).
- **Dataset working set â€” revision r002:** all 16 Bach records' prose corrected to MIDI-derived ground truth (the old text narrated an imagined 64-measure prelude â€” wrong pedal spans, wrong chord letters, fugue miscast); every corrected claim is re-derived from the MIDI at revision time and red-tested. The corpus builder now carries an ANDON guard: any phrase window past a song's ingested length fails the build. [Erratum 002](docs/jam-actions-v0-erratum-002-bach-annotation-prose.md). Both revisions land in the next public dataset cut (v0.5.0).

### Changed

- Dependency wave: `@modelcontextprotocol/sdk` 0.109, `ajv` 8.20, `zod` 4.4.3, `tsx` 4.23; dev-infra majors TypeScript 6.0.3, Vitest 4.1.10, `@types/node` 26.
- Release workflow: pnpm 10 in both Docker stages; publish job is rerun-safe.
- `play_song` end-measure overshoot on library songs remains a hard error by design (review upheld the read-lenient/act-strict split vs `view_piano_roll`) â€” the defective dataset call that surfaced this is fixed at the source instead (r001).

### Added â€” the fine-tuning story (docs + receipts, not in the npm package)

- **v0 arc** (`docs/finetune-arc-eval-report.md`): 5-seed Qwen2.5-7B LoRA on the 78 jam traces â€” *honest negative*, tool-grounded QA 0.661 â†’ 0.601. Preregistered, sealed-baseline-scored, fully receipted.
- **v1 arc** (`docs/finetune-arc-v1-eval-report.md`): 494-example data pass (user-turn paraphrases with frozen calls, 9-family execution-verified grounding traces, base-distribution self-rehearsal) â€” *directionally better, underpowered*: 0.661 â†’ 0.863 (+0.202, perm p = 0.0043, all 5 seeds above baseline, unseen song +0.433), withheld from a victory claim by the preregistered 13/16 paired-wins bar (observed 12/16 + 1 tie). No adapter publishes; the discipline is the product. Preregistration + amendments: `experiments/finetune-arc-v1/P0-LOCK.md`.

## [1.5.0] - 2026-07-10

**The release where it learned to teach.** The library is fully annotated (120/120 songs, was 24), the teaching loop is closed end-to-end (metronome â†’ recording â†’ scoring â†’ marked-up score â†’ practice loops), and the browser cockpit became a real composition tool â€” live on the web. Tests 1513 â†’ 2506. Every feature decision below traces to a research-grounded, externally-verified design dispatch (`docs/feature-pass-v1.5-dispatch.md`, 86 citation-gated findings); every wave passed an adversarial verification lens before merging.

### Added â€” the teaching loop
- **MetronomeEngine** â€” accented beat 1, synced to the session's effective tempo and time signature, with a configurable count-in (default 1 bar) and click-only-during-count-in mode.
- **Live recording on both playback paths** â€” `play_song` gains `metronome`, `countIn`, and `record`; recordings carry a scoring-grade time contract (nominal song-time on the session path, so mid-take speed changes stay exact).
- **`practice_loop` / `practice_status`** â€” the drill a real teacher assigns: loop a measure range slower, score every pass, ramp tempo (+5%) only after a *clean* pass, with task-focused per-measure diagnostics and micro-goals.
- **`score_last_take`** â€” score the most recent recorded take with per-note verdicts (`noteVerdicts` on `PerformanceResult`, timing windows scaled as percent-of-beat with a 50 ms floor).
- **`view_scored_piano_roll` / `renderScoredPianoRoll`** â€” the marked-up score: per-note verdicts in a colorblind-safe Okabe-Ito palette with shape redundancy (solid = correct, dashed = timing, âœ• = missed), plus a "Focus: mm. X, Y, Z" practice hint ranking the worst measures.
- **CLI**: `play --metronome/--count-in/--record` and the new `practice` command; the first `cli.test.ts` (the CLI had zero direct tests).
- MCP tool count: 42 â†’ **46**.

### Added â€” the cockpit became a composition tool (live at `/ai-jam-sessions/cockpit/`)
- **Beat-based time model** â€” notes store musical time (beats), so the BPM control genuinely retimes playback (previously it changed nothing but the gridlines); lookahead scheduling on the audio clock; localStorage schema v3 with automatic migration of saved scores at their own saved tempo.
- **Transport surface** â€” click-to-seek time-ruler (keyboard-accessible slider), drag-to-set **loop regions** with sample-exact wrapping, real pause (position + playhead preserved), auto-scroll following the playhead (reduced-motion aware).
- **Record-arm capture** â€” QWERTY / on-screen keys / Web MIDI land in the score: 1-bar count-in, looper-model overdub across loop cycles (REPLACE as a visible toggle on the arm button), raw performance timing preserved beneath the quantized view, every pass one undoable unit peelable mid-record.
- **Undo/redo** â€” a linear command stack over every edit including Clear and Import (their confirm() dialogs retired in favor of undo + toast), gesture-coalesced drags, id-preserving restore.
- **Multi-select + clipboard** â€” Select/Draw tool toggle (momentary hold, layout-independent physical key), marquee + platform-standard modifier clicks, copy/cut/paste-at-playhead, Duplicate, group operations as single undoable commands.
- **Touch + accessibility** â€” Pointer Events with capture and cancel-rollback on every gesture surface, Esc-cancels-drag, â‰¥24 px hit targets, tap-to-relocate Move mode (the WCAG 2.5.7 non-drag alternative), Shift+Arrow resize, velocity bars on notes, audible pitch preview on edits.
- **Deployed to GitHub Pages** â€” the cockpit ships live from the Pages workflow with its own frozen-lockfile workspace.

### Added â€” the library and its analysis harness
- **120/120 songs annotated** (was 24/120) â€” four staged harvest waves + a legacy uplift, each annotation grounded in deterministic per-song analysis and gated â‰¥80 on the repo's own exemplar rubric, then adversarially fact-checked (measure numbers, chord windows, structural counts verified against the actual MIDI). First-draft failure rate fell 55.6% â†’ 7.4% â†’ 3.7% â†’ 0% across the waves as the discipline compounded.
- **Analysis harness** (`scripts/annotate-batch.ts` + three new lenses): windowed pitch-class chord detection (triads + sevenths, confidence-gated per texture/genre, rootless shells hedged as implied), transposition-aware repetition candidates (interval n-grams, evidence-graded), section detection (self-similarity novelty â†’ suggested practice segments), and **content-based key detection** â€” which exposed unreliable `key` metadata across the library and now grounds every harmony claim in what the notes actually say.
- **Library data audit** â€” six fragment source files replaced with identity-verified full transcriptions (three were loops of *unrelated* songs at origin, including a literal `mario2.mid`); provenance recorded per song; a corrupt 512-BPM source tempo that silently dropped a song from the registry fixed.

### Added
- `pnpm-workspace.yaml` with esbuild build-script approval â€” fresh clones on pnpm 10/11 can now run `pnpm verify` without interactive `approve-builds`.
- `datasets/jam-actions-v0/PROVENANCE-NOTE.md` â€” documents the working-corpus/published-subset boundary, the two excluded unverified-provenance works (Satie GymnopÃ©die No. 1, Debussy Arabesque No. 1), and the MIT-code / CC-BY-SA-3.0-DE-dataset license boundary.
- **Hugging Face mirror published** â€” the jam-actions-v0 dataset is live at [`mcp-tool-shop/jam-actions-v0`](https://huggingface.co/datasets/mcp-tool-shop/jam-actions-v0) (the long-deferred token-scope issue resolved).
- Health pass (dogfood swarm stages Aâ€“D): bug/security fixes, proactive hardening, humanization (responsive layouts, structured errors, reconnect feedback), and the Claude Design brand identity (real logo, banner, og-card, learning-loop diagram).
- `src/stdio-supervisor.ts` â€” quarantines native-audio fd-1 writes so MCP stdio framing survives headless environments.

### Changed
- **CI runs pnpm 10 across all workflows** (main matrix, dep-audit, cockpit, release, dataset publish); `pnpm/action-setup` pinned to the peeled v6.0.9 commit; the legacy `package.json` `pnpm.overrides` field removed (overrides live in `pnpm-workspace.yaml`, their single home).
- `engines.node` raised to `>=20` (health pass).
- The dataset checksum verifier's manifest-completeness check counts a prompt/continuation pair as two records (the shipped data was always correct; the checker's sum was wrong and blocked publish pre-flights).
- `hoochie-coochie-man` difficulty `beginner` â†’ `intermediate` (its replacement source is a full 51-measure 12/8 band transcription).

### Fixed
- Public-surface accuracy pass (dogfood swarm Stage A): dead unscoped `ai-jam-sessions` install commands replaced with `@mcptoolshop/ai-jam-sessions` on the handbook (getting-started, beginners) and the landing-page config card + npm link; dataset composer list corrected to the actual 6 composers on README/CHANGELOG/landing/handbook; the handbook's provenance table rebuilt from the shipped records (it listed three works that have never been in the subset); README Status un-stuck from v1.4.1; cockpit access story and Sample Piano availability made honest; SECURITY.md network/credential claims scoped to distinguish the default MCP/CLI paths from the opt-in dataset/eval tooling; codecov badge removed (no coverage data has ever been uploaded behind it).
- `version.test.ts` NAME assertion updated for the scoped package name (post-v1.4.3-tag repair, recorded here for the audit trail).

## [1.4.3] - 2026-05-19

**npm-recovery release.** Restores the package to npm under the `@mcptoolshop/ai-jam-sessions` scope after the v1.4.0 unscoped publish was unpublished a month ago. The v1.4.2 publish attempt under the unscoped name hit npm's E409 packument-save race (the known "first-publish-of-recently-unpublished-name" failure mode); rather than wait out the cooldown, this release migrates to the scoped name that previously hosted v1.3.0 (per the v1.3.1 changelog entry). The scope is now fresh territory on npm (404 at lookup time), so this publish completes cleanly.

### Changed
- **Package renamed** from `ai-jam-sessions` (unscoped) back to `@mcptoolshop/ai-jam-sessions` (scoped). The bin entries (`ai-jam-sessions`, `ai-jam-sessions-mcp`) are unchanged â€” users install with `npm install -g @mcptoolshop/ai-jam-sessions` and run `ai-jam-sessions <command>`.

### Notes
- No functional changes vs v1.4.2. Same MCP server, same 41 tools, same dataset publication state (Zenodo DOI `10.5281/zenodo.20279919` published in v1.4.2).
- v1.4.2 GH Release remains valid as the canonical record of the Zenodo publication event; its npm publish attempt is permanently failed and won't be retried. v1.4.3 is the canonical npm artifact.
- HuggingFace mirror still deferred (token scope, see v1.4.2 entry).

## [1.4.2] - 2026-05-19

**Publication event.** `jam-actions-v0` v0.4.3 is now publicly published on Zenodo with DOI [`10.5281/zenodo.20279919`](https://doi.org/10.5281/zenodo.20279919). This is the canonical citation handle going forward. The dataset content is unchanged from v1.4.1; this release captures the publication state.

### Added
- **Zenodo DOI minted** â€” `10.5281/zenodo.20279919`. Record at https://zenodo.org/records/20279919. Two archive files attached (`.tar.gz` + `.zip`, both with SHA-256 sums recorded in `publication-receipt.json`).
- **`.github/workflows/publish-jam-actions-v0.yml`** â€” operator-mediated publication workflow. Manual trigger only (`workflow_dispatch`). Three modes: `draft-only` (safe), `publish-zenodo-only`, `publish`. Irreversible actions gated by `confirm_irreversible=yes-mint-doi` input. Tokens (`ZEN_TOKEN`, `HF_TOKEN`) come from GitHub Secrets â€” never echoed, never written to files.
- **`.github/workflows/push-jam-actions-v0-hf.yml`** â€” HF-only recovery workflow for partial publish runs. Used when Zenodo half succeeded but HF push needs re-trying.
- **`datasets/jam-actions-v0-public/publication-receipt.json`** â€” machine-readable record of the publication state: Zenodo DOI, archive SHA-256s, HF status (deferred), provenance, doctrine compliance. NO tokens, NO secrets.
- **DOI added to `CITATION.cff`** with Bernd Krueger as second author (matching the share-alike chain). Also adds `identifiers` and `url` fields per CFF 1.2.0 spec.
- **DOI badge in main README hero** (Zenodo's standard SVG badge).
- **Citation line in main README's Training Dataset section** plus DOI row in the dataset stats table.
- **`RELEASE_NOTES.md` annotation** under v0.4.3 documenting the Slice 25 publication event.

### Deferred
- **HuggingFace push** to `mcp-tool-shop-org/jam-actions-v0` is deferred to a v1.4.x patch. The `HF_TOKEN` fine-grained token granted write access to the personal namespace only, not to the `mcp-tool-shop-org` org namespace on HuggingFace. Recovery is a 5-minute token re-scope + workflow re-trigger. See `publication-receipt.json` for the next-steps block.

### Doctrine compliance
- Publication was operator-mediated end-to-end. The Phase B 7-line gate format from the Slice 25 kickoff was presented before any irreversible action.
- No tokens entered Claude's context, no tokens appeared in any log, file, or chat message â€” tokens lived in GitHub Secrets only.
- Pre-flight verifiers (checksums + release-gate CLI) ran inside the workflow before any irreversible API call.

## [1.4.1] - 2026-05-19

This is a publication-readiness release â€” no new MCP server functionality. It integrates the **jam-actions-v0** training dataset (built across 24 named slices) into the repo's marketed surface, ahead of public Zenodo + HuggingFace publication.

### Added
- **`jam-actions-v0` dataset (public subset)** â€” 115 records across 8 classical piano works by 6 composers (Bach, Beethoven, Chopin, Debussy, Mozart, Schumann; an earlier version of this entry misattributed the works to a list including Schubert, Mendelssohn, and Tchaikovsky â€” corrected 2026-07-09), pairing 4-measure phrase windows with annotated teaching targets and multi-turn MCP tool-use traces. CC-BY-SA-3.0-DE. Version `0.4.3`. Lives at `datasets/jam-actions-v0-public/`.
- **7-axis release gate** for the dataset (axes 1â€“6 blocking, axis 7 reporting). Axes 2 and 6 admit a `ceiling_saturated_pass` bucket so trivial-ceiling records do not dilute harder strata. Slice 22 baseline PASSES; Slice 19 baseline still FAILS (kept as a regression diagnostic).
- **9-tool MIDI inspector surface** for grounded tool-use over symbolic music: `get_events_in_measure`, `get_events_in_hand`, `count_distinct_pitch_classes`, `count_notes_with_pitch_class`, `count_beat_1_onsets`, `get_pitch_at`, `get_hand_balance`, `find_highest_pitch`, `find_lowest_pitch`.
- **Cold-start reproducibility** â€” `.gitattributes` pins LF for `*.sha256` and `datasets/jam-actions-v0-public/**` so Windows / macOS / Linux / WSL contributors get reproducible checksums. `parseChecksumsManifest` strips trailing `\r` as defense in depth. `scripts/check-release-gate.ts` rejects unknown / multiple positional args.
- **Publication metadata** â€” `zenodo-metadata.json` (13 fields, ISO 639-3 language code), `CITATION.cff`, `RELEASE_NOTES.md`, `ATTRIBUTION.md` with HITL annotation provenance, `hf-dataset-card-check.md` (post-polish: 0 unresolved WARN), polished HF dataset card YAML frontmatter (`license`, `language`, `task_categories`, `tags`, `configs`, `pretty_name`, `pretty_description`, `multilinguality`, `source_datasets`, `annotations_creators`, `language_creators`).
- **Archives** â€” `.tar.gz` and `.zip` publication archives (built by Slice 24).
- **README marketing surface** â€” new `## Training Dataset` section, hero badge, "What is this?" teaser, Status section update.
- **Landing-page integration** â€” new `training-dataset` features section + `dataset-quick-start` code-cards section on the public landing page; 7th feature card on the "What makes it tick" panel; meta-description and hero-description acknowledging the dataset.
- **Handbook page** â€” `site/src/content/docs/handbook/training-dataset.md` (sidebar order 6) covering the 24-slice build arc, 7-axis release gate, 9-tool inspector surface, provenance audit, and cold-start reproducibility.
- **GitHub topics** â€” `dataset`, `tool-use`, `huggingface-dataset`, `symbolic-music` (12 â†’ 16 topics).
- 1513 vitest tests covering the MCP server + dataset packagers + eval harnesses + release-gate validator (all passing).

### Changed
- **Repo description** updated to surface the dataset alongside the MCP server.
- **`pretty_name`** in the HF dataset card now reads `"AI Jam Sessions â€” Tool-Use Traces v0 (Public Subset)"`.

### Provenance and exclusions
- Two compositions present in the full source corpus â€” Satie GymnopÃ©die No. 1 and Debussy Arabesque No. 1 â€” are NOT in the public subset because their piano-midi.de URL provenance could not be verified during Slice 2.5 audit. The honest call was to ship what could be defended.
- The MIDI arrangements are by Bernd Krueger (piano-midi.de), licensed CC-BY-SA-3.0-DE. The annotations, traces, and eval artifacts are by the AI Jam Sessions team, released under the same license to preserve the share-alike chain end-to-end.

## [1.4.0] - 2026-04-05

### Added
- **7 new MCP tools**: `server_info`, `validate_song_entry`, `transpose_song`, `list_sections`, `add_section`, `preview_teaching_cues`, `mute_hand` (34 â†’ 41 tools)
- **3 MCP prompt templates**: `annotate_song`, `practice_plan`, `performance_review`
- Song transposition â€” shift any song up or down by semitones with key signature update
- Section markers â€” structural navigation (Intro, Verse, Chorus, Bridge) on songs
- Per-hand mute/solo â€” isolate left or right hand during practice sessions
- Teaching cue preview â€” see all teaching notes and key moments before playing
- Session state persistence â€” last completed session survives server restarts
- `import_midi` now documents output format in tool description
- `play_song` supports `syncMode` parameter (concurrent vs before) for voice timing
- `initializeFromLibrary` returns structured `InitReport` with error details
- 76 new MIDI ingest tests, 14 transposition tests, 3 mute tests, 5 library edge case tests

### Changed
- Humanized all MCP error messages â€” conversational tone replaces robotic responses
- Defensive coding improvements across all sound engines (graceful degradation, operator warnings)

## [1.3.1] - 2026-04-05

### Changed
- **Package renamed** from `@mcptoolshop/ai-jam-sessions` to `ai-jam-sessions` (unscoped on npm)

### Added
- 190 new tests (392 â†’ 582): songs loader, jam brief, library, playback controls, registry filters, MIDI parser edge cases, vmpk mock, vocal carriers
- Measure range validation in `list_measures` and `sing_along` MCP tools (now returns error instead of empty results)
- Handbook updated with all 34 MCP tools including Score category (`score_performance`, `score_annotation`, `compare_songs`, `annotation_progress`)

### Fixed
- Handbook tool count (31 â†’ 34) and missing v1.1.0/v1.2.0 tool documentation
- Landing page feature list updated to reflect 34 tools

## [1.2.0] - 2026-04-02

### Security
- Fix ineffective path traversal guard in MCP `play_song` and `import_midi` tools (directory containment check)
- Fix XSS vulnerability in guitar tab HTML output (`</script>` breakout)
- Fix command injection risk in CLI `openInBrowser` on Windows
- Fix prototype pollution via `JSON.parse` in `add_song` MCP tool
- Docker container now runs as non-root user

### Added
- Per-hand scoring breakdown (`breakdownByHand()`) â€” identifies weaker hand with actionable feedback
- Journal now captures performance scores (grade, pitch accuracy, timing, completeness)
- Composer filter on `list_songs` MCP tool
- Key signature and composer search filters on song registry
- `play_song` response now references `playback_status` for progress monitoring
- `version` CLI subcommand
- Consistent "song not found" errors across all CLI commands with `list` suggestion
- New test coverage: errors (19), chord-detect (24), journal (19), per-hand scoring (14), registry filters (13)
- Long-term roadmap Tier 1: metronome, recording pipeline, practice loops, scored piano roll overlay

### Fixed
- PlaybackController engine reuse on resume (was recreating engine every play)
- Untracked noteOff timeouts leaking after stop/pause
- Voice re-trigger leaking old voices in vocal-synth-adapter
- Time signature denominator ignored in performance scoring (6/8, 3/8 now correct)
- Journal entry counting (was undercounting due to delimiter mismatch)
- `stopActive()` race condition (now properly async with await)
- Vocal synth preset resolution from wrong working directory
- Math.max/min spread stack overflow on large MIDI files
- Duplicate npm publish workflow (removed publish.yml, release.yml handles both)
- Stale tool counts across 6 doc files (31/35 â†’ 34)
- Docker image missing vocal carrier samples

### Changed
- Engine connection errors now use structured JamError with actionable hints
- Layered engine has fault isolation (one engine failure doesn't kill others)
- Teaching hook composition has error isolation (one hook failure doesn't skip others)
- PlaybackController listener errors are now logged (were silently swallowed)
- Dep audit in CI now fails on high/critical vulnerabilities (was no-op)

## [1.1.0] - 2026-03-19

### Added
- `score_performance` MCP tool â€” MIDI play-along assessment with pitch accuracy, timing, and completeness scoring
- `score_annotation` MCP tool â€” annotation quality scoring across 5 dimensions (completeness, depth, specificity, teaching value, musical vocabulary)
- `compare_songs` MCP tool â€” cross-genre pattern recognition via cosine similarity of pitch class distributions, interval profiles, key relationships, and structural forms
- `annotation_progress` MCP tool â€” track annotation quality and progress across the entire song library
- Vocal carrier WAV files (11 formant-synthesized tones, C2â€“C7) now ship with npm package
- Annotation persistence â€” `annotate_song` now saves to user directory (`~/.ai-jam-sessions/songs/`) so annotations survive package updates

### Fixed
- Vocal engine NOTE_OFFSETS bug â€” removed bogus `es: 3` and `bs: 11` duplicates that mapped to wrong MIDI pitches
- Vocal sample engine and vocal synth engine now load correctly at runtime
- Annotation scorer bar-reference pattern now matches plural forms ("Bars 1â€“8")
- Annotation scorer chord/note patterns now match prose references ("C major", "E-D#-E")

## [1.0.0] - 2026-02-27

### Added
- Structured error class (`JamError`) with code, message, hint, cause, retryable
- SECURITY.md with vulnerability reporting policy and data scope
- Threat model section in README (data touched, data NOT touched, permissions)
- `verify` script in package.json (typecheck + test + build + smoke)
- Coverage reporting with `@vitest/coverage-v8` and Codecov badge
- Dependency audit job in CI
- SHIP_GATE.md and SCORECARD.md for product standards tracking

### Changed
- Top-level CLI error handler now uses structured error output
- MCP server fatal error handler no longer exposes raw stack traces
- Promoted to v1.0.0 â€” all Shipcheck hard gates pass

## [0.3.1] - 2026-02-27

### Added
- Guitar engine, tab editor, physically-modeled guitar voice
- Practice journal and session persistence
- Browser cockpit improvements

## [0.2.1]

- Dark-themed landing page (static HTML, GitHub Pages)
- New logo banner across all READMEs
- Rewrite all 7 translated READMEs (ja/zh/es/fr/hi/it/pt-BR) for v0.2.0 feature parity
- Add .nojekyll for reliable Pages deployment

## 0.2.0

- Rewrite all 12 genre exemplar annotations with deep musicalLanguage â€” historical context, bar-by-bar structural analysis, 5 key moments, 5 teaching goals, 5 style tips (including vocal guidance) per song
- Browser cockpit: dual-mode piano roll (instrument/vocal), 20 voice presets (15 Kokoro + 4 tract + choir/synth-vox), 10 instrument voices, note inspector with per-note vowel/breathiness editing
- 7 tuning systems (equal, just major/minor, Pythagorean, meantone, Werckmeister III, custom) with adjustable A4 reference and interval tester
- LLM-facing score API (`window.__cockpit`) â€” exportScore, importScore, addNote, play, stop, panic, setMode, getScore
- Formant vocal synthesis engine with 20 browser-side presets and 5 vowel shapes per voice
- Score import/export panel for full JSON round-tripping
- Rewrite README and docs landing page to reflect all features
- 24 MCP tools (up from ~15), 5 sound engines, layered engine combinator

## 0.1.4

- Add vocal-synth-engine integration (additive synthesis with 15 Kokoro voice presets)
- New `createVocalSynthEngine()` â€” drop-in VmpkConnector alongside sample-based and Pink Trombone engines
- New `listVocalSynthPresets()` â€” discover available voice presets
- New `createLayeredEngine()` â€” fan-out connector that plays multiple engines simultaneously
- CLI: `--engine synth`, `--engine piano+synth`, `--engine vocal+synth` modes
- `cmdSing` now supports `--engine` flag (piano, synth, piano+synth)

## 0.1.3

- Bump to v0.1.3
- Add CI badge to README

## 0.1.2

- Harden CI, add docs landing page
- Replace song library with MIDI-first architecture (120 songs across 12 genres)
- Fix tests and smoke test for MIDI-ingested song library
