// ─── ai-jam-sessions: Exported Dogfood Production Lessons Catalog ─────────────
//
// Structured, zero-dependency empirical knowledge exported from the two
// companion dogfood laboratories:
//   1. `dogfood-lab/dogfood-jazz-sessions` (Sessions 001–009, 5-layer jazz
//      improv, two-horn Blue Note frontline, Hammond B3 Chorale, Void-MLU
//      vocal prosody, and 3D club stage mixing)
//   2. `dogfood-lab/dogfood-vocals` v0.3.0 (Monographs I–II & Waves 18–26,
//      46 empirical vocal craft patterns PAT-001..PAT-046, 5-gate glitch
//      forensics, vibrato/expression mastery, and PAT-045 SFZ click gating)
//
// Keeps empirical rules (and falsified traps) programmatically queryable by
// both TypeScript consumers and the `get_production_lessons` MCP tool so
// future arrangements never re-discover solved defects.
// ─────────────────────────────────────────────────────────────────────────────

export type LessonSource = "dogfood-jazz-sessions" | "dogfood-vocals";
export type LessonStatus = "PROVEN" | "FALSIFIED" | "CANDIDATE";
export type LessonDomain =
  | "harmony-voicing"
  | "two-horn-frontline"
  | "rhythm-pocket"
  | "arrangement-breath"
  | "accompaniment-dsp"
  | "vocal-prosody"
  | "svs-hygiene"
  | "glitch-forensics"
  | "vibrato-expression"
  | "prompting-casting";

export interface ProductionLesson {
  id: string;
  source: LessonSource;
  sourceRef: string;
  domain: LessonDomain;
  status: LessonStatus;
  title: string;
  summary: string;
  actionableRule: string;
  evidence: string;
  tags: readonly string[];
}

export interface QueryLessonsOptions {
  source?: LessonSource;
  domain?: LessonDomain;
  status?: LessonStatus;
  tag?: string;
  search?: string;
}

export const PRODUCTION_LESSONS: readonly ProductionLesson[] = [
  // ── dogfood-jazz-sessions (Sessions 001–009) ──────────────────────────────
  {
    id: "JAZZ-001",
    source: "dogfood-jazz-sessions",
    sourceRef: "Sessions 001-009 · harmony_viterbi.py",
    domain: "harmony-voicing",
    status: "PROVEN",
    title: "Crossing-Free L1 Viterbi Voice-Leading & Playable Grip Geometry",
    summary:
      "Minimizing global Tymoczko L1 voice-leading distance across strictly ordered candidate voicings yields 1-semitone Bill Evans Type A/B rootless glides, So What quartals, Bb13->Bbm6->Fmaj9 church descents, and 100% <=4-fret Bossa guitar grips.",
    actionableRule:
      "Solve comping voicings globally with crossing-free L1 dynamic programming and verify via verifyHarmony(..., { voicingStyle: 'jazz' }) rather than choosing isolated bar-by-bar root-position triads.",
    evidence:
      "Verified across all 9 full-length jazz sessions (001-009): Gm7->C13 step L1=1 st; Bb13->Bbm6->Fmaj9 step L1<=3 st with outer F3/G4 bells held; 100% <=4-fret Bossa playability.",
    tags: ["viterbi", "voice-leading", "bill-evans", "so-what", "rootless", "bossa"],
  },
  {
    id: "JAZZ-002",
    source: "dogfood-jazz-sessions",
    sourceRef: "Sessions 008-009 · quintet_horns.py",
    domain: "two-horn-frontline",
    status: "PROVEN",
    title: "Blue Note Two-Horn Frontline Spacing & Crossing-Free Harmonization",
    summary:
      "Scoring Frontline Trumpet above Tenor Saxophone with strict non-crossing spacing (tenor <= trumpet - 3 st), staccato -12 st octave punches, and Blue Note 6ths / So What 4ths / guide-tone 3rds creates cohesive horn soul without mid-register mud.",
    actionableRule:
      "Enforce tenor <= trumpet - 3 semitones on all simultaneous horn notes, use -12 st lower-octave doubling on <=0.38-beat staccato stabs, prefer 6ths (8-9 st), 4ths (5 st), and 3rds (3-4 st) on sustained lines, and exclude chord avoid notes on both horns (verifyTwoHornFrontline).",
    evidence:
      "Proven on Session 008 'Wake Up' (187 Trumpet / 246 Tenor notes) and Session 009 'Amber on the Ledger (417)' (95 Trumpet / 143 Tenor notes): 0 voice crossings, 0 sustained avoid clashes, 100% strong-beat consonance.",
    tags: ["horns", "trumpet", "tenor-sax", "blue-note", "quintet", "voice-crossing"],
  },
  {
    id: "JAZZ-003",
    source: "dogfood-jazz-sessions",
    sourceRef: "Sessions 001-009 · factor_oracle.py",
    domain: "harmony-voicing",
    status: "PROVEN",
    title: "Head-Seeded Chord-Relative O(N) Factor Oracle Motif Memory",
    summary:
      "Seeding a chord-scale-relative Factor Oracle with the song's thematic Head allows subsequent solo choruses to recall and transpose recognizable melodic hooks instead of wandering memorylessly.",
    actionableRule:
      "Encode Head motifs as (scale_degree_delta, duration_class) tuples in an O(N) Factor Oracle with non-immediate suffix anti-loop guards (lrs >= 2) and inject motif recalls into solo choruses.",
    evidence:
      "49 to 108 verified motif-recall notes per full-length track across Sessions 001-009 (66 motif recalls across 101 Oracle states on Session 009).",
    tags: ["factor-oracle", "motif", "improvisation", "melody"],
  },
  {
    id: "JAZZ-004",
    source: "dogfood-jazz-sessions",
    sourceRef: "Sessions 001-009 · melody_ir.py & arrangement.py",
    domain: "harmony-voicing",
    status: "PROVEN",
    title: "Scale-Aware Parker Enclosures & Toussaint 52 ms Chromatic Slip-Notes",
    summary:
      "Enclosing chord targets with chord-scale upper neighbors (e.g. Bb4->G#4->A4 on Fmaj7) avoids non-diatonic clashes, while 52 ms feathered lower grace slips add authentic gospel-jazz inflection without MIDI overlap.",
    actionableRule:
      "Always pull upper enclosure neighbors from the active chord scale (never blind T+2 whole steps), and guard grace-note/double-stop ornaments against same-pitch MIDI overlap.",
    evidence:
      "97.9%-100.0% strong-beat consonance and 0 sustained avoid notes across 2,397+ core solo notes in Sessions 001-009.",
    tags: ["enclosures", "bebop", "slip-notes", "avoid-notes", "gospel"],
  },
  {
    id: "JAZZ-005",
    source: "dogfood-jazz-sessions",
    sourceRef: "Sessions 001-009 · microtiming.py",
    domain: "rhythm-pocket",
    status: "PROVEN",
    title: "KTH Tempo-Dependent Swing Grid & Laid-Back Soloist Downbeat Delay",
    summary:
      "Rhythm-section swing ratio shrinks linearly as BPM rises, while delaying the soloist's downbeats by +10..+26 ms relative to the ride cymbal compresses the soloist's effective Beat-Upbeat Ratio into a relaxed club pocket.",
    actionableRule:
      "Scale offbeat swing ratio with tempo (SR_grid = -0.01 * BPM + 4.1019) and delay soloist downbeats (+10 ms bossa, +16..18 ms bop, +20..26 ms ballads) while locking offbeats close to the ride.",
    evidence:
      "Session 001 (82 BPM): 2.332 grid BUR -> 2.003 soloist BUR; Session 009 (94 BPM): 2.195 grid BUR -> 1.904 soloist BUR.",
    tags: ["swing", "microtiming", "kth", "pocket", "bur"],
  },
  {
    id: "JAZZ-006",
    source: "dogfood-jazz-sessions",
    sourceRef: "Session 003 · rhythm_euclid.py",
    domain: "rhythm-pocket",
    status: "PROVEN",
    title: "Rotated Bjorklund Euclidean Claves for Authentic Bossa & Tresillo",
    summary:
      "3rd-onset rotated E(5,16) generates the exact Brazilian Bossa Nova batida interval pattern (3,3,4,3,3), while E(3,8) produces the classic (3,3,2) tresillo.",
    actionableRule:
      "Use bjorklund(5, 16, onset_rotation=2) for Bossa Nova comping and percussion rather than unrotated Euclidean distributions.",
    evidence:
      "Session 003 'Salt Air & Nylon': exact (3,3,4,3,3) clave paired with 5.5-8.5 ms p-i-m-a guitar rolls (18.34 dB crest, 0 clips).",
    tags: ["euclidean", "bossa", "clave", "rhythm"],
  },
  {
    id: "JAZZ-007",
    source: "dogfood-jazz-sessions",
    sourceRef: "Sessions 001-009 · arrangement.py",
    domain: "arrangement-breath",
    status: "PROVEN",
    title: "7-Movement Flow-State Jazz Arc & Turnaround Breathing Space",
    summary:
      "Full-length instrumental arrangements sustain listener engagement when structured into 7 contrasting movements with 30%-58% melodic rest density, trimmed ii-V turnaround breaths, and a dedicated Upright Bass Feature where piano RH and horns lay out completely.",
    actionableRule:
      "Maintain >= 0.30 solo rest density, clear 3.5-6.5 beats at solo chorus turnarounds, and enforce 0 overlapping lead notes during bass/rhythm spotlight sections (auditArrangementBreath).",
    evidence:
      "Validated across Sessions 001-009 (4m 01s to 4m 46s); Session 009 realized 0.47 rest density with 0 lead collisions during Ray's 12-bar bass feature.",
    tags: ["arrangement", "breathing", "turnaround", "bass-solo", "rest-density"],
  },
  {
    id: "JAZZ-008",
    source: "dogfood-jazz-sessions",
    sourceRef: "Sessions 001-009 · roster/characters.json",
    domain: "vocal-prosody",
    status: "PROVEN",
    title: "Off-Mic Bandstand Murmurs vs. Deliberate In-The-Mic Figure-8 Ribbon Vocals",
    summary:
      "Instrumentalists speaking from their chairs across the room sound natural only when filtered and placed off-mic (42-56 cm, 165 Hz HPF, 4.35 kHz air roll-off, 0 dB piano ducking), whereas close-miked ribbon presence (19.5-22 cm, -1.2..-2.0 dB comping duck) belongs to billed Featured Vocalists.",
    actionableRule:
      "Separate off_mic_bandstand cues (0 dB comping duck, >= 0.55 room send, >= 42 cm virtual mic distance) from in_the_mic_lead_vocalist cues (<= 22 cm ribbon EQ, gentle 250-2500 Hz midrange ducking).",
    evidence:
      "Verified across 9 persistent character recipes in roster/characters.json and Session 009 combining Celeste (in-the-mic ribbon) with Ray and Marcus (off-mic bandstand).",
    tags: ["ribbon-mic", "off-mic", "staging", "ducking", "characters"],
  },
  {
    id: "JAZZ-009",
    source: "dogfood-jazz-sessions",
    sourceRef: "Sessions 001-009 · vocal_prosody.py",
    domain: "vocal-prosody",
    status: "PROVEN",
    title: "4-Step Vowel P-Center Pre-Roll & Void-MLU Zero-Collision Scheduling",
    summary:
      "Aligning sample 0 of speech to a downbeat drags behind the groove by 35-185 ms; aligning the perceptual vowel P-center inside Void-MLU rest gaps (>= 150 ms pre-guard, >= 250 ms post-guard) locks vocal cues into the pocket with zero collisions.",
    actionableRule:
      "Compute vowel-band P-center pre-roll before placing spoken cues and skip any scripted cue rather than letting it collide with active horn, piano, or bass solo notes.",
    evidence:
      "On Session 009, Void-MLU placed 4 of 5 cues cleanly inside rests and automatically withheld cue_04_head_out_start rather than stepping on active frontline horn leads.",
    tags: ["p-center", "void-mlu", "zero-collision", "prosody", "timing"],
  },
  {
    id: "JAZZ-010",
    source: "dogfood-jazz-sessions",
    sourceRef: "Sessions 001-009 · vocal_prosody.py",
    domain: "vocal-prosody",
    status: "PROVEN",
    title: "Sub-400 ms Active-Speech 20 ms VAD LUFS Staging",
    summary:
      "Standard 400 ms BS.1770-4 loudness blocks underestimate short < 500 ms bandstand interjections ('Yeah.', 'Walk it.'), causing gain staging to over-boost them into jarring shouts.",
    actionableRule:
      "Switch from 400 ms K-weighted loudness blocks to 20 ms active-speech VAD sub-blocks (-25 dB relative threshold) on clips shorter than 500 ms so short affirms match full-sentence loudness within +-0.5 LU.",
    evidence:
      "Unit-tested in test_ribbon_eq_and_sub400ms_vad_lufs_parity (|LUFS_short - LUFS_long| <= 0.5 LU, peak <= -0.99 dBFS).",
    tags: ["lufs", "vad", "interjections", "loudness", "gain-staging"],
  },
  {
    id: "JAZZ-011",
    source: "dogfood-jazz-sessions",
    sourceRef: "Sessions 001-009 · mixer.py",
    domain: "accompaniment-dsp",
    status: "PROVEN",
    title: "3D Geometric Stage Pre-Delay Mixing & 180 Hz Reverb Return HPF",
    summary:
      "Ordering reverb pre-delays by physical stage depth (14-16 ms front mic, 11.4-12.6 ms horns/bass, 9.1-9.5 ms piano/B3, 7.8 ms rear drums) inside a 336 m3 wood room with a 180 Hz return HPF creates front-to-back depth without low-end mud.",
    actionableRule:
      "High-pass club reverb returns at 180 Hz and assign shorter pre-delays to upstage drums than downstage horns and vocalists.",
    evidence:
      "All 9 full-length masters maintain 16.99-20.73 dB dynamic crest and 0 clipped samples at -16.0 to -19.96 LUFS.",
    tags: ["reverb", "pre-delay", "3d-stage", "mixing", "headroom"],
  },
  {
    id: "JAZZ-012",
    source: "dogfood-jazz-sessions",
    sourceRef: "Session 009 · dogfood_jazz_cli.py",
    domain: "accompaniment-dsp",
    status: "PROVEN",
    title: "Tucked Hammond B3 Chorale Halo Beneath Two-Horn Nocturne",
    summary:
      "Blending a dual-rotor Leslie 122 Hammond B3 Chorale at -3.0 dB under a two-horn nocturnal quintet adds warm harmonic glue without competing against active singing or masking horn articulation.",
    actionableRule:
      "In instrumental or sparse spoken-cue two-horn ballads, tuck Hammond B3 Chorale at <= -3.0 dB with 0.38 room send (and duck midrange under front-mic vocals); never stack loud continuous horns + B3 + piano behind full sung verses.",
    evidence:
      "Session 009 'Amber on the Ledger (417)' mastered at -18.17 LUFS / 19.27 dB crest / 0 clips with clear horn-frontline separation and Director praise.",
    tags: ["hammond-b3", "leslie", "horns", "nocturne", "balance"],
  },

  // ── dogfood-vocals v0.3.0 (Monographs I-II & Waves 18-26, PAT-001..PAT-046) ─
  {
    id: "PAT-003",
    source: "dogfood-vocals",
    sourceRef: "PAT-003 (FALSIFIED) · Monograph I-II",
    domain: "glitch-forensics",
    status: "FALSIFIED",
    title: "Whisper-Only WER Blind Spot on Singing Quality",
    summary:
      "Whisper transcription accuracy (0% WER) misses metallic vocoder timbre, -75c flat Major intonation, sub-50 ms V-notch hiccups, and neural breath swooshes.",
    actionableRule:
      "Never treat 0% Whisper WER or scalar MixPQ alone as a vocal pass gate; always pair diction checks with uncorrected A4=440 Hz pitch truth and 5-gate white-box glitch forensics.",
    evidence:
      "Falsified across 25 Director-graded tracks (MixPQ alone ROC-AUC=0.542 vs white-box critic ROC-AUC=0.812; SoulX-SVC had 0% WER + 8.064 MixPQ yet 10 audible glitch FAILs).",
    tags: ["wer", "whisper", "falsified", "blind-spot", "evaluation"],
  },
  {
    id: "PAT-004",
    source: "dogfood-vocals",
    sourceRef: "PAT-004 / Wave 19 Law IX (FALSIFIED)",
    domain: "svs-hygiene",
    status: "FALSIFIED",
    title: "Synthetic SVS Self-Bootstrap Collapse",
    summary:
      "Feeding an earlier synthetic SVS render back as the next reference prompt causes codec-of-a-codec plosive collapse, smeared consonants, and rising phoneme error rate.",
    actionableRule:
      "Always condition SVS directly on clean, dry studio speech or verified human reference prompts (never chain synthetic SVS outputs as prompts).",
    evidence:
      "Failed 2-for-2 blind auditions (Whisper PER degraded from 0.0% to 6.7-7.3%, flagged as robotic enunciation).",
    tags: ["self-bootstrap", "falsified", "sembridge", "svs", "prompting"],
  },
  {
    id: "PAT-006",
    source: "dogfood-vocals",
    sourceRef: "PAT-006 & PAT-007 / Wave 19 Law XII",
    domain: "vibrato-expression",
    status: "PROVEN",
    title: "Controlled Delayed-Bloom Vibrato Mastery ('Less Is More' Arc)",
    summary:
      "Human ballad singing launches sustained notes straight and blooms into 4.4-7.0 Hz vibrato at 8-48c extent; > 48c wide wobble sounds unsteady while < 8c dead-flat sustains sound robotic.",
    actionableRule:
      "Audit every sustained hold >= 0.70 s via auditVocalVibrato: target 4.4-7.0 Hz rate, 12-42c extent, delayed onset bloom ratio >= 1.15, 0 excessive wobble (> 48c), and 0 dead-flat (< 8c) holds.",
    evidence:
      "Verified across the 12-recording Clean-Room Human A Cappella Shape Atlas and Waves 18-26 StudioVocalScorecard.",
    tags: ["vibrato", "bloom", "wobble", "expression", "law-xii"],
  },
  {
    id: "PAT-011",
    source: "dogfood-vocals",
    sourceRef: "PAT-010 (FALSIFIED) & PAT-011 / PAT-034 / PAT-035 / PAT-042",
    domain: "glitch-forensics",
    status: "PROVEN",
    title: "Zero Audible Synthetic Noise Breaths — Inter-Phrase & Mid-Phrase <SP> Swoosh Gate",
    summary:
      "Looping synthetic noise breaths or leaving unvoiced flow-matching swooshes inside >= 110 ms mid-phrase <SP> catch-breath rests creates periodic rhythmic whooshing artifacts.",
    actionableRule:
      "Reject audible synthetic noise breaths (PAT-034 falsified); gate inter-phrase silence cleanly AND cosine-duck intra-phrase unvoiced <SP> runs >= 110 ms by -32 dB preserving 45 ms trailing and 55 ms leading consonant margins (auditVocalExpressiveness breathSwooshEvents).",
    evidence:
      "Wave 26 blind A/B eliminated 4 periodic breath swooshes (0:34, 1:06, 1:39, 2:10 -> 0 swooshes, -120.0 dBFS gap floor).",
    tags: ["breath", "swoosh", "unvoiced", "pat-035", "pat-042", "hygiene"],
  },
  {
    id: "PAT-019",
    source: "dogfood-vocals",
    sourceRef: "PAT-019 & PAT-020",
    domain: "harmony-voicing",
    status: "PROVEN",
    title: "Strict <= 15c Sustained Cadence Pitch Gate & Zero-Clash Bar-Aligned Preflight",
    summary:
      "Listeners forgive passing-note expressiveness but immediately hear > 15c pitch drift on sustained cadence anchors or chord-melody semitone rubs.",
    actionableRule:
      "Run vocal_score_preflight before synthesis to eliminate chord clashes, and hold sustained cadence anchors within <= 15 cents of concert A4=440 Hz.",
    evidence:
      "Proven across S01-S04 standards and Original Song #1 v4.1 Official Director PASS.",
    tags: ["intonation", "cadence", "preflight", "harmony"],
  },
  {
    id: "PAT-021",
    source: "dogfood-vocals",
    sourceRef: "PAT-017 & PAT-021",
    domain: "svs-hygiene",
    status: "PROVEN",
    title: "Whole-Word Slurs, Coda Consonant Preservation & 130 ms Punctuation Micro-Rests",
    summary:
      "Hyphenated sub-word splits corrupt BPE G2P ('pre-cious' -> 'preach-ees'), while inserting 130 ms micro-rests at explicit punctuation/sibilant boundaries preserves crisp coda consonants without clipping legato '-ing' or 't/d' joins.",
    actionableRule:
      "Pass intact whole words with note_type=3 continuation for slurs, ban < 0.425 s single-syllable scoop splits, and insert 130 ms codec-frame micro-rests at explicit comma/semicolon and sibilant-to-vowel seams.",
    evidence:
      "Monograph II Law VI (0.0% Whisper WER) and Wave 20-21 Original Song compiler rules.",
    tags: ["g2p", "diction", "slurs", "micro-rest", "consonants"],
  },
  {
    id: "PAT-028",
    source: "dogfood-vocals",
    sourceRef: "PAT-028 · glitch_forensics.py",
    domain: "glitch-forensics",
    status: "PROVEN",
    title: "Agogic Ballad Micro-Timing & Rubato-Aware Alignment Tolerance",
    summary:
      "Expressive ballad vocals lean behind the grid by 80-220 ms; rigid score-boundary windows falsely classify expressive agogic phrasing as articulation glitches.",
    actionableRule:
      "Pass maxRubatoLagMs (e.g. 120-200 ms) into auditVocalGlitches when auditing rubato ballads so boundary plosive/transition guards track real expressive phrasing.",
    evidence:
      "Implemented in dogfood-vocals #49 (--max-rubato-lag-ms) eliminating false-positive boundary glitches on rubato ballad takes.",
    tags: ["rubato", "agogic", "alignment", "glitch-scan", "ballad"],
  },
  {
    id: "PAT-032",
    source: "dogfood-vocals",
    sourceRef: "PAT-022 & PAT-032 · expression.py & scorecard.py",
    domain: "vibrato-expression",
    status: "PROVEN",
    title: "Pre-Contour Per-Phrase RMS Leveling & Adjacent-Phrase RMS Cliff Guard (<= 5.5 dB)",
    summary:
      "Multi-phrase SVS assembly can splice adjacent phrases with sudden > 5.5 dB loudness jumps that break vocal intimacy and continuity.",
    actionableRule:
      "Measure max_adjacent_rms_step_db across consecutive phrases and penalize/level any step > 5.5 dB before applying macro stanza dynamics.",
    evidence:
      "Codified in dogfood-vocals #50 (StudioVocalScorecard deducts 4 pts/dB above 5.5 dB, capped at -25 pts).",
    tags: ["rms", "continuity", "leveling", "expression", "pat-032"],
  },
  {
    id: "PAT-036",
    source: "dogfood-vocals",
    sourceRef: "PAT-030 & PAT-036 · expression.py",
    domain: "accompaniment-dsp",
    status: "PROVEN",
    title: "Sparse Acoustic Duo Pocket (+2.5..+4.0 dB), 2.6-3.8 kHz De-Glare & Wooden Chamber",
    summary:
      "Harsh 2.6-3.8 kHz vocal presence glare (-10 dB or hotter relative to 180-650 Hz warmth) fatigues listeners; dynamic de-glaring inside a short 1.25 s pre-delayed wooden chamber keeps vocals warm and forward at +2.5 to +4.0 dB over sparse accompaniment.",
    actionableRule:
      "Keep vocal glare_to_warmth_db <= -10.0 dB (target -16 dB for full expression score), seat dry vocals +2.5..+4.0 dB over sparse acoustic beds, and prefer short velvet-noise wooden chambers over boomy L2 plates (PAT-043).",
    evidence:
      "Verified in dogfood-vocals #56 (apply_wooden_chamber_deglare) and Original Song #1 v4.1 Director PASS.",
    tags: ["de-glare", "pocket", "chamber", "warmth", "pat-036", "pat-043"],
  },
  {
    id: "PAT-038",
    source: "dogfood-vocals",
    sourceRef: "PAT-038, PAT-039 (FALSIFIED), PAT-040 & PAT-041",
    domain: "rhythm-pocket",
    status: "PROVEN",
    title: "Swung Jazz Vocal Pocket (1.54x-1.87x Bounce), Blue-Note Curl & Expressive Tail Fall-Off",
    summary:
      "Real jazz singing swings at 1.54x-1.87x bounce with +58..+81c microtonal blue-note onset curls, -135..-184c phrase-end tail fall-offs, and 0.14-0.21 s pocket catch-breaths; generative SVS bebop scat vocables fail human staccato pocket metrics (PAT-039 falsified).",
    actionableRule:
      "Use rest-preserving phrase pitch evaluation on swung clauses, allow expressive blue-note curls and tail fall-offs without flagging them as flat singing, and avoid synthetic SVS bebop scat syllables.",
    evidence:
      "Measured on public-domain jazz reference studies REF-007/REF-008 in dogfood-vocals #52-#56.",
    tags: ["jazz-vocals", "swing", "blue-note", "tail-falloff", "scat", "pat-038", "pat-040"],
  },
  {
    id: "PAT-044",
    source: "dogfood-vocals",
    sourceRef: "PAT-044 · Wave 26",
    domain: "arrangement-breath",
    status: "PROVEN",
    title: "Mandatory Arrangement Breathing Space vs. Wall-to-Wall 4-to-the-Bar Comping",
    summary:
      "Continuous Bar-1-to-end 4-to-the-bar walking bass plus rhythmic Charleston stabs and inter-phrase fills suffocates vocal phrasing and removes room to breathe.",
    actionableRule:
      "Preserve sparse intros, un-filled inter-phrase pauses, and intimate final-verse pullbacks rather than running dense comping and gap fills wall-to-wall.",
    evidence:
      "Director audition of Original Song #2 ('too much without room to breathe') vs Official Director PASS on sparse stanza-pyramid Original Song #1 v4.1.",
    tags: ["breathing-room", "arrangement", "comping", "density", "pat-044"],
  },
  {
    id: "PAT-045",
    source: "dogfood-vocals",
    sourceRef: "PAT-045 · Wave 26 · salamander_piano.py",
    domain: "accompaniment-dsp",
    status: "PROVEN",
    title: "SFZ Key-Release Sample Gate (>= 1.35 s) Prevents Periodic Comping Clicks",
    summary:
      "Triggering SFZ mechanical damper/key-return samples (rel*.wav) on short rhythmic comping chords (>= 0.28 s across 4 chord voices) creates audible periodic > 900 Hz clicking throughout piano tracks.",
    actionableRule:
      "Gate SFZ trigger=release damper samples strictly to long sustained holds (duration_sec >= 1.35 s) at <= 0.006 per-voice gain so short rhythmic chords never stack mechanical key-off clicks.",
    evidence:
      "Director audition traced quantitatively to 212 > 900 Hz spike frames on piano_L (0 on bass_L); fixed in dogfood-vocals v0.3.0 and ported to dogfood-jazz-sessions Session 009.",
    tags: ["salamander", "sfz", "piano", "click-artifact", "release-samples", "pat-045"],
  },
  {
    id: "PAT-046",
    source: "dogfood-vocals",
    sourceRef: "PAT-046 · Wave 26",
    domain: "prompting-casting",
    status: "PROVEN",
    title: "Placid Crooner Prompt Monotony Ceiling on High-Emote Blues & Jazz",
    summary:
      "Conditioning high-expressivity blues or jazz vocals on calm, sustained crooner reference spans achieves tight pitch and diction (5.6c MAE, 2.03% WER) but hits an emotional monotony ceiling.",
    actionableRule:
      "Reserve placid sustained crooner prompts for intimate lyric ballads; high-emote blues and jazz require genuinely contrasted multi-emote or gravelly reference audio.",
    evidence:
      "Director audition of Original Song #2 + blind Gemini 4 Carbon critique in Wave 26.",
    tags: ["prompting", "emotion", "monotony", "blues", "jazz", "pat-046"],
  },
  {
    id: "PAT-MON2-LAWS",
    source: "dogfood-vocals",
    sourceRef: "Monograph II Laws I-VIII · White-Box SVS v4.1",
    domain: "svs-hygiene",
    status: "PROVEN",
    title: "White-Box Flow-Matching SVS v4.1 Hygiene (FP32 RK2, Spherical Mode, 5-Gate Glitch Floor)",
    summary:
      "Single-stage native 44.1 kHz SemBridge with deterministic spherical prompt mode, 240 ms (-85 dBFS) silent tail padding, 14-step FP32 Explicit Midpoint RK2 + Tikhonov CFG-Zero* (lambda=6.4), pre-append EOS cutoff (<= 1.20x cap), and zero-phase sosfiltfilt RMS-Tilt coupling eliminates sub-50 ms flow-matching glitches.",
    actionableRule:
      "Require 0 FAIL events on 5-gate auditVocalGlitches (v_notch_hiccup, lpc_click, orphan_chirp, voicing_flicker/f0_accel_spike, octave_jump) and hard-cap composite StudioVocalScorecard <= 49.0 on any glitch FAIL.",
    evidence:
      "Monograph II shootout: 14 -> 0 glitch FAILs, 98.2% pitch match, 10.3c MAE, 0.0% WER, 8.5/10 Naturalness & 9.5/10 Intonation blind.",
    tags: ["monograph-ii", "rk2", "cfg-zero", "sembridge", "glitch-forensics", "zero-phase"],
  },
];

export function queryProductionLessons(options: QueryLessonsOptions = {}): ProductionLesson[] {
  const tagLower = options.tag?.trim().toLowerCase();
  const searchLower = options.search?.trim().toLowerCase();

  return PRODUCTION_LESSONS.filter((lesson) => {
    if (options.source && lesson.source !== options.source) return false;
    if (options.domain && lesson.domain !== options.domain) return false;
    if (options.status && lesson.status !== options.status) return false;
    if (tagLower && !lesson.tags.some((t) => t.toLowerCase() === tagLower)) return false;
    if (searchLower) {
      const haystack = [
        lesson.id,
        lesson.source,
        lesson.sourceRef,
        lesson.domain,
        lesson.title,
        lesson.summary,
        lesson.actionableRule,
        lesson.evidence,
        ...lesson.tags,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(searchLower)) return false;
    }
    return true;
  });
}

export function formatProductionLessonsBrief(lessons: readonly ProductionLesson[]): string {
  if (lessons.length === 0) {
    return "No production lessons matched your filter. Try omitting `domain` or `status`, or query `source: 'dogfood-jazz-sessions'` / `'dogfood-vocals'`.";
  }

  const proven = lessons.filter((l) => l.status === "PROVEN").length;
  const falsified = lessons.filter((l) => l.status === "FALSIFIED").length;
  const lines: string[] = [
    `# Studio Production Lessons (${lessons.length} matched · ${proven} PROVEN · ${falsified} FALSIFIED)`,
    "",
  ];
  for (const l of lessons) {
    lines.push(`## ${l.id} [${l.status}] — ${l.title}`);
    lines.push(`- **Source:** \`${l.source}\` (${l.sourceRef}) · **Domain:** \`${l.domain}\``);
    lines.push(`- **Rule:** ${l.actionableRule}`);
    lines.push(`- **Evidence:** ${l.evidence}`);
    lines.push("");
  }
  return lines.join("\n").trim();
}
