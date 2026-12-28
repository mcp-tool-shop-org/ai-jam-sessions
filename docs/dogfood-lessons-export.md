# Cross-Repo Dogfood Lessons Export (`dogfood-jazz-sessions` + `dogfood-vocals` → `ai-jam-sessions`)

This document indexes how empirical rules discovered in MCP Tool Shop's two music dogfood laboratories are exported directly into **`@mcptoolshop/ai-jam-sessions`** as deterministic TypeScript verification gates, MCP tools, and queryable production guidance.

## Companion Source Laboratories

| Companion Lab | Latest Verified Scope | Exported Surface in `ai-jam-sessions` |
| :--- | :--- | :--- |
| [`dogfood-lab/dogfood-jazz-sessions`](https://github.com/dogfood-lab/dogfood-jazz-sessions) | Sessions `001`–`009` (incl. *"Wake Up"* `008` & *"Amber on the Ledger (417)"* `009`), 5-layer theory engine, Two-Horn Blue Note frontline, Hammond B3 Chorale, Void-MLU vocal prosody, `PAT-045` SFZ release gate | `verifyHarmony(..., { voicingStyle: "jazz" })`, `verifyTwoHornFrontline`, `auditArrangementBreath`, `PRODUCTION_LESSONS` (`JAZZ-001`–`JAZZ-012`), MCP tools `verify_two_horn_frontline` & `get_production_lessons` |
| [`dogfood-lab/dogfood-vocals`](https://github.com/dogfood-lab/dogfood-vocals) | `v0.3.0` — Monographs I–II & Waves 18–26 (`PAT-001`–`PAT-046`), 5-gate glitch forensics, Vibrato Mastery, Expressiveness/De-Glare/Breath-Swoosh guards, 3-engine Studio Readiness Scorecard | `auditVocalScorePreflight`, `auditVocalPerformance`, `auditVocalGlitches` (5 gates incl. Gate 5 `octave_jump` + `PAT-028` `maxRubatoLagMs`), `auditVocalVibrato`, `auditVocalExpressiveness`, `auditStudioVocalScorecard`, `PRODUCTION_LESSONS` (`PAT-*`), MCP tools `vocal_studio_scorecard` & `get_production_lessons` |

## Executable Gates Mapped to Empirical Laws

1. **Jazz Harmony & Two-Horn Frontline (`src/maker/verify-harmony.ts`, `src/maker/jazz-frontline.ts`):**
   - **Extended Jazz Chords & Bill Evans / *So What* Comping (`JAZZ-001`):** `verifyHarmony` accepts `voicingStyle: "jazz"` for 4-voice rootless Type A/B grips, 5-voice *So What* / Lydian quartals, and modal scales (`dorian`, `lydian`, `phrygian`, `mixolydian`, `locrian`).
   - **Blue Note Two-Horn Frontline Spacing (`JAZZ-002` — Sessions `008` & `009`):** `verifyTwoHornFrontline` (`verify_two_horn_frontline` MCP tool) enforces crossing-free spacing (`tenor <= trumpet - 3 st`), zero sustained chord avoid-note clashes across both horns, Blue Note 6th / *So What* 4th / guide 3rd / staccato `-12 st` octave distributions, and smooth Tenor $L_1$ voice-leading.
   - **Arrangement Breathing Space (`JAZZ-007` & `PAT-044`):** `auditArrangementBreath` enforces minimum rest density (`>= 0.30` default) and zero overlapping lead notes inside designated lay-out spotlight sections (such as an Upright Bass Feature Solo), guarding against wall-to-wall 4-to-the-bar comping.

2. **3-Engine Studio Vocal Scorecard & 5-Gate Glitch Forensics (`src/audio/vocal-critic.ts`, `src/audio/vocal-scorecard.ts`):**
   - **5-Gate White-Box Glitch Forensics (`Monograph II Laws I–VIII` + `PAT-028`):** `auditVocalGlitches` checks `v_notch_hiccup`, `lpc_click`, `orphan_chirp`, `voicing_flicker` / `f0_accel_spike`, and **Gate 5 `octave_jump`**, honoring optional `maxRubatoLagMs` for expressive agogic ballads.
   - **Vibrato Mastery (`PAT-006` / `PAT-007` Wave 19 Law XII):** `auditVocalVibrato` isolates `4.2–7.2 Hz` modulation via zero-phase FFT bandpassing on holds `>= 0.70 s` to measure rate (`4.4–7.0 Hz`), extent (`8–48c`), delayed onset bloom (`>= 1.15`), excessive wobble, and dead-flat sustains.
   - **Expressiveness & Artifact Hygiene (`PAT-032` / `PAT-035` / `PAT-036` / `PAT-042`):** `auditVocalExpressiveness` guards against `> 5.5 dB` adjacent-phrase RMS cliffs (`PAT-032`), `2.6–3.8 kHz` harsh vocal glare (`PAT-036`), over-periodic CPPS buzz, and `>= 110 ms` unvoiced `<SP>` synthetic breath swooshes (`PAT-035` / `PAT-042`).
   - **Unified Composite Gate (`vocal_studio_scorecard` MCP tool):** Weights Glitch Health `45%` (hard-capping `<= 49.0` / `FAIL` on any glitch FAIL), Vibrato `30%`, and Expression `25%` into `STUDIO_READY`, `NEEDS_POLISH`, or `FAIL` with exact `PAT-*` action items.

3. **Queryable Empirical Lessons Registry (`src/audio/production-lessons.ts`, `get_production_lessons` MCP tool):**
   - Exposes `PRODUCTION_LESSONS` (`JAZZ-001`–`JAZZ-012` + `PAT-*` proven & falsified rules, including `PAT-045` SFZ damper-release gating `>= 1.35 s` and `PAT-046` crooner monotony ceilings) filterable by `source`, `domain`, `status`, `tag`, or `search`.
