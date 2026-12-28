# Soul, Gospel & Blues Vocal Prosody Playbook (SemBridge 44.1 kHz + VoiceDesign + VocalMelodyComposer v2)

Empirical rules measured across fourteen controlled RTX 5090 practice runs (`Practice Runs 1–8` on `SoulX-Singer`, `Practice Runs 9–10B` + Bonus Cast on `SemBridge`, `17` blind Director ear evaluations in `scripts/review_marks.py`), extending [`sung-exemplar-method.md`](sung-exemplar-method.md) and [`vocal-clock.md`](vocal-clock.md).

---

## Part I — Production Stack (Blind-Proven `4-for-4` PASS, 100% Open-Source `Apache-2.0` / `MIT`)

For natural `44.1 kHz` English jazz, soul, gospel, and blues vocals with genuinely singable melodies, **`ASLP-lab/SemBridge` (`Apache-2.0`, native `44.1 kHz` `BigVGAN-Large`)** replaces `24 kHz` `SoulX-Singer` (whose `f0_to_coarse` quantizer hard-rounds continuous F0 to `20-cent` bins and clips above `12 kHz`).

### The 7 Locked Production Laws

1. **Direct `prompt_task="speech"` ONLY (No Self-Bootstrapping):**
   - Pass a clean, dry `6–10 s` spoken studio reference clip + its exact Whisper-verified transcript (`0.0%` WER) directly into `SemBridge` with `prompt_task="speech"`, `cfg_value=1.90`, `temperature=0.90`, `flow_steps=20`.
   - Use `task="unified"` on Phrase 1 (spoken pickup + Verse 1 singing) so speech and singing share one seamless timbre with zero seam, then `task="svs"` on remaining phrases.
   - **Never use Two-Stage `svs` Self-Bootstrapping:** Feeding a Stage-1 sung `SemBridge` render back as an `svs` prompt caused codec-of-a-codec plosive/fricative loss (`Whisper PER 0.0% -> 6.7–7.3%`) and failed `2-for-2` blind (*"robotic enunciation"*).
2. **Zero Waveform Pitch-Shifters (`rubberband` / PSOLA / Phase Vocoders Banned):**
   - Never pitch-shift either the spoken reference prompt or rendered `SemBridge` vocal stems. `ffmpeg rubberband` (`formant=preserved, pitchq=consistency`) failed `3-for-3` blind in Practice Run 10 to the exact second (`6.70 s` sung onset metallic ring; `PQ 8.12 -> 6.02` when double-applied). Keep `SemBridge` waveforms `100%` unshifted.
3. **100% Open-Source Local Voice Casting (`Qwen3-TTS-12Hz-1.7B-VoiceDesign`, `Apache-2.0`):**
   - Cast original commercial-safe character voices locally from natural-language briefs (`Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign` `Apache-2.0`, or `Kokoro-82M` `Apache-2.0` for warm alto leads) rather than consumer-mic singing corpora (`vocadito` carries a `-59` to `-69 dB` cut above `10 kHz` that `SemBridge` clones as `-75 dB` muffled air).
   - Inside `SemBridge`, `Qwen3-TTS-12Hz-1.7B-VoiceDesign` outperformed `openbmb/VoxCPM2` (`48 kHz`) `2-for-2` (`MixPQ 7.86 vs 6.16`, `NARPA 87.8% vs 56.4%`, `Air -21.6 vs -28.2 dB`), though `03_voxcpm2_midnight_sage` still cleared blind PASS as a secondary elder voice.
   - **Why gravel beats monotone in slow ballads:** Prompts with subtle vocal-fold gravel and `8–11 kHz` breath aspiration (`-5` to `-9 dB`) induce dynamic intra-vowel spectral bloom and expressive blues micro-contouring, whereas smooth modal voices stay timbrally static.
4. **Pitch-Lock Vocal Keys Inside `SemBridge`'s Sweet Spot:**
   - **Male baritone / jazz elder:** **`Dm9` (`MIDI 50–65`, `D3–F4`)** — keeps every note cleanly above `SemBridge`'s `MIDI < 50` flat-drift floor without touching a pitch-shifter.
   - **Female jazz alto:** **`Fm9` (`MIDI 53–68`, `F3–Ab4`)**.
5. **`VocalMelodyComposer v2` (Real Jazz-Soul Melody Over Upgraded Harmony):**
   - Replace square quarter/eighth Viterbi grids (`dur CV = 0.28`) with **bimodal rhythmic contrast** (`0.250–0.325 s` swung pickups launching into `1.000–1.850 s` emotional anchors, `dur CV >= 0.52`, `4.5–7.4×` note-length contrast, tied barline anticipations).
   - Enforce **Meyer-Huron Gap-Fill hooks** (at least one signature `+7 st` Perfect 5th or `+8 st` Minor 6th ascending leap in the Chorus onto an open vowel, followed by stepwise release), a **full-octave Verse-to-Chorus register bloom**, and **word-painting polarity** (`Δp > 0` on *"warm"*, *"tall"*, *"go"*; `Δp < 0` on *"low"*, *"slow"*, *"glass"*).
   - Upgrade static 4-bar chord loops with **`V7#5(b9)` half-cadence questions**, **Dorian `IV13` sunlight** (chromatic guide-tone spine), **`bVImaj9` Chorus lift**, and withheld final tonic resolution.
   - **Sustained-only `note_type=3` rule:** Hard-ban `< 0.425 s` single-syllable `note_type=3` scoop splits (`75–100 ms` splits break `SemBridge`'s `80 ms` patch boundary and spiked `PER 0% -> 7.8%`, `GPE 5% -> 35.4%`). Reserve `note_type=3` strictly for genuine multi-syllable words (`win-dow`, `sha-dows`, `am-ber`) and long `0.50–0.65 s` open-vowel melismas.
6. **Best-of-`K=7` Pure Seed Selection (`S_k`) & Minimal Subtractive `44.1 kHz` Chain:**
   - Generate `K = 7` pure seeds per 2-bar phrase bounded by `min_new_patches` / `max_new_patches` (`1 patch = 80 ms`) and select on `0%` `Whisper PER` bonus, natural in-key lock (`|bias| <= 45c`), DTW-aligned `NARPA@50c`, `IntervalCorr`, `10–16 kHz Air`, and `Audiobox Aesthetics PQ/CE`.
   - Mix dry `-18.5 LUFS` vocals through a subtractive-only chain (`100 Hz` baritone / `115 Hz` alto HPF, `-1.8 dB @ 235 Hz` mud tuck, `0.0 dB` boost in `80–500 Hz`, gentle opto leveler, `350 Hz–6.5 kHz` plate reverb) over a `-19.5 LUFS` vocal-first acoustic jazz backing (`-16.0 LUFS` master).
7. **Calibrated Ear-Protection Gates (Replacing Inverted `SingMOS-Pro` & Wall-Clock `RPA`):**
   - `SingMOS-Pro` and unwarped wall-clock `RPA` ranked monotone takes **backwards (`3-for-3` inverted)** against human ears in Practice Run 9.
   - Rank candidates by **`Audiobox MixPQ` (`>= 7.75`)**, **`PQ Cohesion Δ = MixPQ - InstPQ` (`>= +0.85`)**, Sakoe-Chiba DTW (`±160 ms`) **`NARPA@50c` (`>= 80%`)**, **`IntervalCorr r` (`>= 0.93`)**, native `44.1 kHz` **`10–16 kHz Air` (`-26` to `-12 dB`)** *(all neural SQA models resample to `16 kHz` and are deaf above `8 kHz`!)*, and archetype-aware **`SustainedStd_c`** (`25–58c` smooth alto; `35–90c` gravelly blues elder). Keep `SingMOS-Pro >= 4.15` strictly as a zero-weight glitch floor.

### Blind-Proven Benchmark Results (`Practice Run 10B` + Bonus Cast, `0` Pitch-Shifters)

| Character / Arm | Prompt Engine (`Apache-2.0`) | Key / Melody | Blind Verdict | `MixPQ` | `MixCE` | `PQ Δ` | `NARPA` | `r` | `std` |
|---|---|---|---|---:|---:|---:|---:|---:|---:|
| **Celeste** (`celeste_10b_v2_pure_fm9`) | `Kokoro-82M` (`af_heart+af_bella`) | `Fm9` `v2` | **PASS (WINNER)** | **`8.028`** | **`7.634`** | **`+1.201`** | **`90.0%`** | **`0.965`** | `38.6c` |
| **Celeste** (`celeste_run9_champion_v1`) | `Kokoro-82M` (`af_heart+af_bella`) | `Fm9` `v1` | PASS | `7.816` | `7.580` | `+0.938` | `92.8%` | `0.974` | `32.7c` |
| **Solomon** (`solomon_10b_gravel_pure_dm9`) | `Qwen3-TTS-1.7B-VoiceDesign` (`06_gravel_sage`) | `Dm9` `v2` | **PASS (2× WINNER)** | **`7.861`** | `7.333` | **`+1.001`** | **`87.8%`** | **`0.954`** | `72.4c` |
| **Harlem Elder** (`solomon_10b_harlem_pure_dm9`) | `Qwen3-TTS-1.7B-VoiceDesign` (`10_harlem_sage`) | `Dm9` `v2` | PASS | `7.747` | `7.443` | `+0.871` | `80.6%` | `0.933` | `78.1c` |
| **Midnight Sage** (`solomon_10b_midnight_sage`) | `openbmb/VoxCPM2` (`48 kHz`) | `Dm9` `v2` | PASS | `6.156` | `6.956` | `-0.726` | `56.4%` | `0.846` | `62.8c` |

---

## Part II — Universal Full-Song Pacing, Arrangement & Mix Guardrails (Retained From `Practice Runs 1–8` Post-Mortem)

These arrangement and mix rules apply regardless of singing backend:

1. **Macro Song Pacing (Avoid `60+ s` Vocal Deserts):** Never scatter `6–12` vocal lines across a `4m 30s` instrumental form (`78–88%` non-sung timeline). Keep dedicated vocal Jazz/Soul songs compact (`2m 30s–3m 15s`, `58–74%` vocal duty cycle, `<= 12–24 s` instrumental solo breaks) and inspect the whole-song waveform in `scripts/review_marks.py` before mastering.
2. **Single Proximity Budget (`0.0 dB` Additive Boost in `80–500 Hz`):** Never stack multiple `< 220 Hz` low shelves (stacking `+1.2 dB @ 195 Hz` + `+3.2 dB @ 220 Hz` over a `54 Hz` HPF turned solo male verses boomy). Use a `100 Hz` baritone / `115 Hz` alto HPF and subtractive mud trim only.
3. **Never Stack Sustained Horns + Hammond B3 + Piano Behind Active Vocals:** Running sustained brass pads, continuous B3, Concert Grand, and vocals simultaneously floods `1–3.5 kHz` ear-canal sensitivity with harsh midrange glare. Keep accompaniment behind active singing sparse (piano + upright bass + brushes + soft `1.8 kHz`-LPF B3 chorus glow), reserving single horn turnaround sighs strictly for un-sung breath gaps.
4. **Legacy `SoulX-Singer` (`24 kHz`) Notes (Hymn Route Only):** When using `SoulX-Singer` for the existing hymn pipeline, stay on `--control score` (`--control melody` starves phoneme-bound pitch inflection), avoid TD-PSOLA synthetic TTS prompts on `115–135 Hz` male voices (critical-band comb shrill), keep `/h/`-initial holds as unbroken `note_type=2` pedals, and use `205 ms` pre-onset lead windows before `/st/` sibilant clusters.

---

## Part III — 5-Pillar Open-Source "Eyes + Ears" Vocal Craft Critic (`vocal_score_preflight` & `vocal_critic_audit`)

Empirical validation on `22` Director-graded studio tracks (`Run 9`, `9B`, `9C`, `10`, `10B`, Bonus Cast, and `Jubilee v1`) proved that scalar `Audiobox MixPQ` alone behaves like a coin flip (`ROC-AUC = 0.542`) and that bias-subtracted `NARPA@50c` hides `-75c` flat singing against bright Major backings.

The built-in `vocal-critic` layer (`src/audio/vocal-critic.ts`, exposed via MCP tools `vocal_score_preflight` and `vocal_critic_audit` and mirrored in `dogfood-jazz-sessions`) achieves **`ROC-AUC = 0.812` (`20/22` accuracy, `0/16` false positives)** with zero trained weights:

1. **Pre-GPU Singability Gate (`vocal_score_preflight`):** Rejects syllable crowding (`> 8.4` notes/phrase), flat rhythmic contrast (`dur_cv < 0.45`), sub-250 ms melisma splits, singer sweet-spot violations, tight breath gaps (`< 0.45 s`), vocal deserts (`> 25 s`), and dissonant 2-part harmony rubs before spending GPU time.
2. **Zero-Bias-Subtraction Pitch Truth & CQT Backing Consonance (`vocal_critic_audit`):** Measures uncorrected `A4 = 440 Hz` cent deviation (`abs_median_c`, `abs_arpa_25c`, `abs_sour_gt55c`, `interval_corr`), 36-bin/octave CQT backing consonance + Krumhansl-Schmuckler major/minor detection, horizontal vibrato ribbons vs jagged EKG spikes (`plateau_frac`, `vibrato_ribbon_std_c`, `ekg_spike_rate`), and `2–7 kHz` metallic spectral flatness (`sfm_2_7k`), then writes a Visual Pitch-vs-Harmony SVG autopsy sheet.
3. **Optional Local Apache-2.0 Ears + Vision Eye (Python Companion):** Exact next-token log-odds + order-swapped Pairwise A/B on `Qwen/Qwen2.5-Omni-7B` (`Apache-2.0`, `AUC 0.661` naturalness, `1.4 s/track`), `laion/larger_clap_music_and_speech` (`Apache-2.0`) artifact guard, and local Ollama `qwen3-vl:8b-instruct` (`AUC 0.609` on blind Pitch-vs-Harmony PNGs). Noncommercial checkpoints (`SongEval`, `MERT`, `MuQ`, `Music-Flamingo`) are excluded.

---

## Part IV — White-Box Flow-Matching SVS/SVC Hygiene, Empirical Vocal Shape Transfer, & 4-Gate Glitch Forensics (`Monograph II` & `ScoreScope`)

Full mathematical derivations and 4-verse `Db Major` *Amazing Grace* ablations (`16` phrases, `112` notes, `178 s`, `44.1 kHz`) are published in [`dogfood-lab/dogfood-vocals` — Monograph II](https://github.com/dogfood-lab/dogfood-vocals/blob/main/papers/2026-12-17-whitebox-flow-matching-svs-forensics-vocal-shape-atlas-and-scorescope.md) (co-authored with `Gemini 4 Carbon` in Google AI Studio).

### Why Single-Stage `SemBridge 44.1 kHz White-Box v4.1` Is the Studio Standard

In a 5-engine open-source shootout (`SemBridge 44.1k`, `SemBridge -> SoulX-Singer-SVC`, `ACE-Step 3.5B` pure diffusion, `Seed-VC 44.1k` `GPL-3.0`, and `ACE-Step Audio2Audio`), unconstrained diffusion ignored symbolic sheet notation and `Seed-VC` drifted out of tune. After white-box PyTorch repair, **both** `#1 SemBridge 44.1k White-Box v4.1` (`Apache-2.0`) and `#2 SemBridge -> SoulX-SVC v4.1` (`VocalSet female2`) scored **`8.5 / 10` Vocal Naturalness** and **`9.5 / 10` Intonation** in independent 100% blind single-track AI Studio audits — yet the Director's human ear immediately separated `#1` above `#2` (*"1 is a lot better than 2, since 2 still has minor imperfections in the voice"*).

Only our 4-gate **`auditVocalGlitches` / `vocal-critic glitch-scan`** detector predicted human ground truth (`#1`: **`PASS 95.5/100, 0 FAILs, 98.2% pitch match, 10.3c MAE, 0.0% WER, VocPQ 7.812`** vs. `#2`: **`FAIL, 10 residual FAILs`** from `SoulX-SVC`'s `24 kHz` mel bottleneck and speech-trained `WhisperEncoder` sustain flicker, even though `#2` had higher macro `Audiobox MixPQ = 8.064`).

### The 8 Falsifiable Laws of White-Box Singing Synthesis

1. **Law I — Spherical Mode & Silent-Guard Boundary Hygiene (`orphan_chirp == 0`):** Project `SemBridge` `SemanticAcousticVAE` prompt latents deterministically onto the spherical Fréchet mode $\sqrt{64}\,m/\|m\|_2$ (never `PowerSphericalDistribution.rsample()`), pad prompt tails with $M_{\text{tail}} = 3 > C_{\text{ctx}} = 2$ patches (`240 ms`) of `-85 dBFS` TPDF-dithered silence, and verify `0.0%` neural `torchfcpe` voicing on all breath templates (restricting `-43.5 dB` breaths strictly to Phrase-3 climaxes — never loop loud stock breaths across every 4-bar line).
2. **Law II — Mantissa-Truncation Parity (`float32` `RK2` + Tikhonov `CFG-Zero*`):** Replace 10-step `bfloat16` Euler ($\epsilon_{\text{BF16}} \approx 7.8 \times 10^{-3} \approx h^2$) and unregularized `CFG-Zero*` ($\langle v_c, v_\emptyset\rangle / \|v_\emptyset\|_2^2$) with 14-step IEEE-754 `float32` Explicit Midpoint (`RK2`) and ridge-damped `CFG-Zero*` ($\lambda = 0.1 D = 6.4$, clamped `[0.65, 1.20]`).
3. **Law III — Pitch-Manifold Continuity (`voicing_flicker == 0`):** When driving discrete-codebook SVC (`SoulX-SVC`), align inference with the exact training cosine time warp $t_n = 1 - \cos(\frac{\pi n}{2N})$, bridge $\le 80\text{ ms}$ intra-word voiced $F_0$ dips via `PCHIP`, and interpolate 361-bin pitch embeddings with norm preservation ($e_{\text{NP}}(\beta)$) so micro-dips never snap to `bin 0 = SIL`.
4. **Law IV — Speech-ASR Sustain Stationarity:** Frozen speech-ASR encoders (`WhisperEncoder`, trained on `80–250 ms` speech vowels) flicker every `~0.8 s` on `3–4 s` sung sustains; damp steady voiced vowel interiors with a 7-tap raised-cosine low-pass kernel (`±60 ms`, zero phase) while leaving consonants untouched, and prefer single-stage `44.1 kHz` `SemBridge` for exposed solo vocals.
5. **Law V — Pre-Append EOS & Phrase-Bounded Segmentation (`lpc_click == 0`):** Check `stop_head > 0.5` *before* appending the EOS patch under a `<= 1.20x` nominal patch cap with decay-valley truncation and `2.4:1` optical phrase leveling (eliminating post-cadence phantom choral re-swells), and convert SVC per musical phrase (`< 12 s` with `240 ms` guards, eliminating `> 30 s` hard-chunk splice clicks).
6. **Law VI — Whole-Word Slur Tokenization (`Whisper WER == 0.0%`):** Pass intact English words to G2P and bind multi-note sustains via `GTSinger` `note_type=3` continuation (`"precious"` `note_type=2` + `"precious"` `note_type=3`), eliminating hyphenated BPE sub-word corruption (`"pre-cious" -> "preach-ees"`).
7. **Law VII — Zero-Phase Dual-Path Envelope-Tilt Coupling (`r(RMS, α) ∈ [+0.45, +0.72]`):** Couple vocal brightness dynamically to log-RMS using forward-backward zero-phase filtering (`sosfiltfilt`, $\phi(\omega) \equiv 0$) with $4.2\text{–}12\text{ kHz}$ consonant bypass — never blend causal IIR `sosfilt` paths in parallel (which phase-cancel at $w = 0.5$).
8. **Law VIII — Biomechanical Plosive-Aware Forensic Gating (`auditVocalGlitches`):** Require `0` `FAIL` events on the 5-gate glitch scan (`v_notch_hiccup` with `> -38 dBFS` outer-wing plosive-VOT rejection, punctured `±10 ms` $Q_{0.995}$ `lpc_click` / $|\Delta^2 y|$ ratio, `orphan_chirp`, `voicing_flicker` / `f0_accel_spike`, and Gate 5 `octave_jump`, honoring `PAT-028` `maxRubatoLagMs`), paired with **ScoreScope** 5-lens visual inspection and stanza-indexed subglottal effort $E_{v,p}$ for multi-verse crescendos.

---

## Part V — Waves 18–26 Studio Vocal Craft (`dogfood-vocals v0.3.0`) & Two-Horn Jazz Quintet Lessons (`dogfood-jazz-sessions 008–009`)

The follow-on waves in [`dogfood-lab/dogfood-vocals`](https://github.com/dogfood-lab/dogfood-vocals) (`v0.3.0`, `46` empirical patterns `PAT-001`–`PAT-046`) and [`dogfood-lab/dogfood-jazz-sessions`](https://github.com/dogfood-lab/dogfood-jazz-sessions) (Sessions `001`–`009`, including *"Wake Up"* and *"Amber on the Ledger (417)"*) are exported natively into `ai-jam-sessions` via `auditStudioVocalScorecard` (`vocal_studio_scorecard`), `verifyTwoHornFrontline` + `auditArrangementBreath` (`verify_two_horn_frontline`), and `PRODUCTION_LESSONS` (`get_production_lessons`). See [`docs/dogfood-lessons-export.md`](dogfood-lessons-export.md) for the complete cross-repo mapping:

- **3-Engine Studio Readiness Scorecard (`vocal_studio_scorecard`):** Combines 5-Gate Glitch Health (`45%`, hard-capping composite `<= 49.0` / `FAIL` on any glitch FAIL), Vibrato Mastery (`30%`, `PAT-006`/`PAT-007` Wave 19 Law XII `4.4–7.0 Hz`, `8–48c`, delayed onset bloom `>= 1.15`), and Expressiveness (`25%`, guarding `PAT-032` `> 5.5 dB` adjacent-phrase RMS cliffs, `PAT-036` `2.6–3.8 kHz` glare-to-warmth `<= -10 dB`, over-periodic CPPS, and `PAT-035`/`PAT-042` `>= 110 ms` unvoiced `<SP>` synthetic breath swooshes).
- **Swung Jazz Vocal Pocket & Arrangement Breathing (`PAT-038`–`PAT-046`):** Real swung jazz vocals bounce at `1.54x–1.87x` with blue-note onset curls (`+58..+81c`) and expressive phrase-end fall-offs (`-135..-184c`); generative SVS bebop scat vocables are falsified (`PAT-039`). Always protect open breathing windows against wall-to-wall comping (`PAT-044`), gate SFZ damper-release samples strictly to sustained holds `>= 1.35 s` at `<= 0.006` gain (`PAT-045`), and reserve placid crooner reference prompts for intimate ballads rather than high-emote blues (`PAT-046`).
- **Two-Horn Blue Note Frontline (`JAZZ-002`, `JAZZ-012`):** Keep Tenor Saxophone crossing-free below Trumpet (`tenor <= trumpet - 3 st`, `-12 st` staccato octave punches, Blue Note 6ths / *So What* 4ths / guide 3rds, `0` sustained avoid clashes), and tuck Hammond B3 Chorale at `<= -3.0 dB` underneath nocturnal two-horn ballads (`Session 009`).
