# Soul, Gospel & Blues Vocal Prosody Playbook (SoulX-Singer + 96 kHz Ribbon Mastering)

Empirical rules measured across eight controlled RTX 5090 practice runs (`Practice Runs 1–8`, culminating in an ear-approved `52.9 s` `18`-bar benchmark) and a follow-up `4m 30s` (`270 s`) full-band scaling post-mortem evaluated in the **Listening Review** harness (`scripts/review_marks.py`), extending [`sung-exemplar-method.md`](sung-exemplar-method.md) and [`vocal-clock.md`](vocal-clock.md).

---

## 1. Control Pathway: `--control score` (`note_pitch_encoder`) vs. `--control melody` (`f0_encoder`)

`SoulX-Singer` (`model.pt`, `704.34M` parameters, `24 kHz`, `hop_size = 480` = `50 Hz`) exposes two mutually exclusive pitch conditioning branches inside `SoulXSinger.forward` (`soulxsinger/models/soulxsinger.py`):

- **`--control melody` (`use_f0 = True` — Avoid for programmatic synthesis):** Zeroes `pt_text`, bypasses `note_pitch_encoder`, and injects raw frame-level `f0` into `f0_encoder`. Feeding externally synthesized mathematical F0 splines starves the flow-matching decoder (`CfgConditionalCFM`) of natural phoneme-bound pitch micro-inflection, producing rigid phrasing and metallic `2.8–4.8 kHz` buzz at `cfg >= 3.0`.
- **`--control score` (`use_f0 = False` — Recommended):** Activates `note_pitch_encoder` over clean integer MIDI notes (`note_type = 2` syllabic, `note_type = 3` melismatic slur, `note_type = 1` rest), letting the flow-matching decoder synthesize organic glottal onset scoops, micro-vibrato, and vowel-to-vowel formant transitions natively across `N = 16` stochastic takes (`n_steps = 32`, `cfg = 2.25–2.85`, `--lead-pad 1.0`).

---

## 2. Reference Prompt Physics: Why Spoken TTS Seeds Cause Critical-Band Shrill on Deep Male Voices

1. **The TD-PSOLA Synthetic Prompt Trap (`115–135 Hz` Male `F0`):** Stretching spoken neural TTS (`Kokoro-82M` `am_onyx`) into a low sung vocalise via piecewise-linear `np.interp` TD-PSOLA (`formant_scale = 0.88`) creates periodic comb-filter spectral images across `750–4,800 Hz`. Because a `125 Hz` bass-baritone fundamental places **`3–4` harmonics inside a single auditory critical band** (`ERB ≈ 350 Hz` at `3 kHz`), phase-locked synthetic harmonics beat at `125–130 Hz` and read to the ear as *"robotic shrill"*.
2. **Real-Human Multi-Register Conditioning (`CC BY 4.0` `VocalSet v1.2`):** Conditioning `SoulX-Singer` at **`cfg = 2.25`** on a **100% real-human** `CC BY 4.0` reference vocalise (`VocalSet v1.2`, Wilkins et al. 2018, DOI `10.5281/zenodo.1442513`, `male6` deep bass-baritone) stitched from `1.3 s` `vocal_fry` + `1.3 s` `breathy` + `6.2 s` `row_vibrato` (`MedF0 = 117.2 Hz`, `-34.65 dB` `2.5–5.5 kHz` glare) eliminated synthetic comb buzz (`98.81%` mean `torchfcpe` RPA on `Practice Run 8`).
3. **Soft Velvet Alto Tessitura (`G3–D5`, `MIDI 55–74`):** Keeping female soul/jazz alto leads in their chest-mix sweet spot (`MedF0 ≈ 285.5 Hz`, avoiding `F5` `MIDI 77` ceiling strain) at `cfg = 2.85` achieved `100.0%` mean RPA with `-30.27 dB` glare-vs-chest.

---

## 3. Pitch-Synchronous 96 kHz Ventricular `F0/2` Soul Rasp (Zero Tail Noise Pumping)

Authentic gospel/soul rasp is **subharmonic `F0/2` and `F0/3` period-doubling** from ventricular (false vocal fold) coupling during high-effort chest phonation — not broadband white/pink noise:

- Upsample the `24 kHz` vocal stem `4x` (`96 kHz` Kaiser polyphase) before nonlinear processing.
- Modulate voiced chest energy (`130–2,150 Hz`) with a pitch-synchronous `F0/2` + `F0/3` cycle-alternating envelope gated **strictly above the `25th` percentile voiced chest-RMS envelope** (`amount = 0.0` in rests and quiet release tails so tails never pump `"shhh"`).
- **Important EQ guardrail:** Do **not** append an extra `< 200 Hz` low shelf inside the rasp processor if downstream ribbon-mic modeling also applies proximity boost (see §6).

---

## 4. Note Transitions, Melismas (`note_type = 3`), and Phonetic Boundary Guards

| Pattern | Failure Mode Observed by Ear | Verified Fix |
| :--- | :--- | :--- |
| `4`-note fast pentatonic runs (`0.15 s/note`) | Vowel machine-gunning or pitch smearing | Cap `note_type = 3` slurs at **2-note expressive soul sighs** (`0.38–0.96 s` per note). |
| Transitional grace bridge tokens (`0.09 s`) | Choppy syllable double-attacks | Keep clean contiguous legato score durations; never insert tiny bridge tokens. |
| Mid-phrase per-note cosine fade-outs | Unnatural pumping / chopped phrasing | Hold interior notes cleanly and apply **KTH Phrase-Final Hold** (`+120 ms` vowel ring into the post-clause rest + `180–200 ms` smooth cosine release). |
| Repeating an `/h/`-initial word (`"home"`) across `type=2` + `type=3` | `DataProcessor` tiles `en_HH-OW1-M-<SEP>` across frames, re-articulating `/h/` (`"home-home"`) | Score `/h/`-initial holds as a **single unbroken `note_type = 2` pedal**, or restrict `type=3` sighs to open-vowel words. |
| Tight beat trim (`<= 115 ms`) before `/st/` clusters (*"Stand by me"*) | Shaves leading `40–70 ms` of voiceless `/s/`, turning *"Stand"* into *"Tand"* | Widen WSOLA pre-onset lead window to **`205 ms`** on sibilant-cluster onsets and rank takes for pre-vowel `4.5–9.5 kHz` `/s/` energy. |

---

## 5. Pacing & Full-Song Structure: Phrase Breaths vs. "Vocal Deserts"

1. **Intra-Section Phrase Breathing (`0.6–1.4 s` pauses, `~35%–43%` local rest):** On slow `6/8` Soul ballads (`42–45` dotted-quarter BPM), keep conversational pickup words crisp (`0.20–0.26 s`: *"Late at"*, *"Stand by"*), let emotional landing notes bloom (`1.10–2.50 s`), and leave `0.6–1.3 s` intra-line breaths plus occasional 1-bar (`~2.7 s`) piano/B3 answers.
2. **Macro Song-Length Trap (Avoid `60+ s` Vocal Deserts):** Do **not** scatter `6–12` vocal lines across a `4m 30s` (`270 s`) 7-movement instrumental jazz form (`78%–88%` non-sung timeline). Leaving `70–136 s` gaps with zero singing destroys vocal momentum. Keep dedicated sung Soul/Blues songs compact (`2m 15s–3m 00s` total runtime, `55%–68%` active vocal coverage, `<= 8–12 s` instrumental solo breaks) and inspect the whole-song vocal waveform in `scripts/review_marks.py` before mastering.

---

## 6. Full-Band Mix & Ribbon-EQ Guardrails (Avoiding Bass Boom & `1–3.5 kHz` Glare)

Three hard mix rules learned when scaling from a sparse `53 s` duet bed to a dense full-band mix:

1. **Single Proximity Budget & `C3–A3` Floor on Deep Male Voices:** Never stack multiple `< 220 Hz` low shelves (stacking `+1.2 dB @ 195 Hz` + `+3.2 dB @ 220 Hz` with a `54 Hz` HPF over `Ab2–Bb2` `104–116 Hz` fundamentals made solo male verses boomy). Use a `90 Hz` HPF, cap total Olson RCA 44-BX proximity lift at **`<= +1.4 dB @ 200 Hz`** (widening dynamically from $r = 0.24\text{ m}$ to $0.38\text{ m}$ on loud lines), keep solo male verses in `C3–A3` (`130–220 Hz`), and omit spoken TTS bandstand cues on sung vocal tracks.
2. **Never Stack Sustained Horns + Hammond B3 + Piano Behind Active Vocals:** Running sustained `Trumpet + Tenor Sax` pads, continuous `Hammond B3`, `Concert Grand`, and octave-doubled vocals simultaneously floods the `1–3.5 kHz` ear-canal sensitivity band with harsh midrange glare (even with `-2.5 dB @ 2 kHz` sidechain EQ). Keep accompaniment behind active singing sparse (piano + upright bass + brushes), reserving B3 or horn swells strictly for short un-sung turnarounds.
3. **Distinct Vocal Casting per Track:** Avoid reusing the exact same dual-singer octave pairing and brass/organ stack across back-to-back songs; cast one clear lead voice (or distinct acoustic trio instrumentation) so each track retains its own sonic fingerprint.
