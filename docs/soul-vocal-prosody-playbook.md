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
