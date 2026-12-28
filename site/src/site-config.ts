import type { SiteConfig } from '@mcptoolshop/site-theme';

export const config: SiteConfig = {
  title: 'AI Jam Sessions',
  description:
    'Three public-domain hymns, sung by a synthetic voice on the beat and measured before they were called a mix, from an MCP server that teaches AI to play piano and guitar, and to sing.',
  logoBadge: '♪',
  brandName: 'AI Jam Sessions',
  handbookUrl: 'handbook/',
  handbookLabel: 'Handbook',
  repoUrl: 'https://github.com/mcp-tool-shop-org/ai-jam-sessions',
  packageUrl: 'https://www.npmjs.com/package/@mcptoolshop/ai-jam-sessions',
  packageLabel: 'npm',
  footerText:
    'MIT Licensed — built by <a href="https://github.com/mcp-tool-shop-org" style="color:var(--color-muted);text-decoration:underline">mcp-tool-shop-org</a>',

  hero: {
    badge: 'v2.14.0 · Listen first · MIT',
    headline: 'Three hymns, sung on the beat.',
    headlineAccent: 'Assembled from sixteen takes, measured, then heard.',
    description:
      'Amazing Grace, America the Beautiful, and the Battle Hymn of the Republic—sung by a synthetic voice over custom piano arrangements, warped onto the score, checked by two timing instruments and a pitch tracker, and passed by ear. Built on AI Jam Sessions, an MCP server that teaches AI to read, play, and sing music.',
    primaryCta: { href: '#listen', label: 'Listen' },
    secondaryCta: { href: 'handbook/', label: 'Read the Handbook' },
    previews: [
      { label: 'Install', code: 'npm install -g @mcptoolshop/ai-jam-sessions' },
      { label: 'Play', code: 'ai-jam-sessions play fur-elise --engine piano --speed 0.7' },
      { label: 'Sing', code: 'ai-jam-sessions sing america-the-beautiful --with-piano' },
    ],
  },

  sections: [
    {
      kind: 'features',
      id: 'features',
      title: 'What makes it tick',
      subtitle: 'Musical senses, 61 MCP tools, and a verifiable tool-use dataset.',
      features: [
        {
          title: 'Reading',
          desc: 'Real MIDI sheet music with deep musical annotations — parsed, analyzed, and explained rather than hand-approximated.',
        },
        {
          title: 'Hearing',
          desc: 'Six audio engines play through your speakers so the humans in the room become the model’s ears.',
        },
        {
          title: 'Seeing',
          desc: 'Piano rolls render as SVG the model can inspect, alongside interactive guitar tablature and a Browser Cockpit.',
        },
        {
          title: 'Remembering',
          desc: 'A persistent practice journal lets the AI pick up right where its previous session left off.',
        },
        {
          title: 'Singing',
          desc: 'Score-conditioned hymns aligned to the piano clock, vocal tract synthesis with 20 voice presets, and sing-along narration.',
        },
        {
          title: '61 MCP Tools + 4 Prompts',
          desc: 'Learn, play, sing, build, score, verify two-horn jazz frontlines, and run 3-engine Studio Vocal Scorecards — backed by jam-actions-v0 (57-record classical piano dataset, CC-BY-SA-3.0-DE) and exported dogfood-lab lessons.',
        },
      ],
    },
    {
      kind: 'code-cards',
      id: 'quick-start',
      title: 'Quick start',
      subtitle: 'Install globally, wire Claude Desktop or Claude Code over stdio, and play your first measure in seconds.',
      cards: [
        {
          title: 'Install globally',
          code: `npm install -g @mcptoolshop/ai-jam-sessions`,
        },
        {
          title: 'Claude Desktop config',
          code: `{
  "mcpServers": {
    "ai_jam_sessions": {
      "command": "npx",
      "args": [
        "-y", "-p",
        "@mcptoolshop/ai-jam-sessions",
        "ai-jam-sessions-mcp"
      ]
    }
  }
}`,
        },
        {
          title: 'Play & sing a song',
          code: `# Play Fur Elise at 70% speed
ai-jam-sessions play fur-elise --speed 0.7

# View piano roll as SVG
ai-jam-sessions view autumn-leaves --measures 1-16

# Sing along with piano
ai-jam-sessions sing imagine --with-piano`,
        },
        {
          title: 'Guitar tablature & discovery',
          code: `# View interactive guitar tab
ai-jam-sessions view-guitar greensleeves

# List folk songs and tunings
ai-jam-sessions list --genre folk`,
        },
      ],
    },
    {
      kind: 'features',
      id: 'training-dataset',
      title: 'jam-actions-v0 — a public training dataset',
      subtitle:
        'Multi-turn MCP tool-use traces over real classical piano. Grounded tool-use over symbolic music — not just text generation.',
      features: [
        {
          title: '57 records · 4 piano pieces',
          desc: 'Public subset 0.6.0: four piano-midi.de arrangements (Bach, Beethoven, Debussy, Mozart), 45 train and 12 held out, withdrawing 58 records whose arrangements lacked established licences.',
        },
        {
          title: '7-axis release gate',
          desc: 'Absolute floor, margin compound, tool-use rate, correct-after-tool, misinterpretation count, and stratum floor (all blocking), plus enriched-vs-non reporting.',
        },
        {
          title: 'Reproducible in under a minute',
          desc: 'pnpm install, run the 274-entry checksum verifier, and run the release-gate CLI against the canonical baseline on Windows, macOS, Linux, or WSL.',
        },
        {
          title: 'Slice 22 baseline PASSES',
          desc: 'The revised gate admits the canonical baseline cleanly while keeping the Slice 19 baseline as a failing regression diagnostic so the gate has teeth.',
        },
        {
          title: 'Cited and licensed end-to-end',
          desc: 'CITATION.cff, 13-field Zenodo deposition metadata, and CC-BY-SA-3.0-DE preserved across MIDI arrangements (Krueger) and traces/evals (mcp-tool-shop-org).',
        },
        {
          title: 'Fine-tuning receipts, three arcs',
          desc: 'Preregistered fine-tunes on sealed baselines: v0 (0.661 → 0.601 negative), v1 (+0.202, one shy of frozen bar), and B-1 (0.678 → 0.890, 29/36 wins); earlier seed adapters withdrawn cleanly after 0.6.0 provenance audit.',
        },
      ],
    },
    {
      kind: 'code-cards',
      id: 'dataset-quick-start',
      title: 'Use the dataset',
      cards: [
        {
          title: 'Verify the package',
          code: `git clone https://github.com/mcp-tool-shop-org/ai-jam-sessions.git
cd ai-jam-sessions && pnpm install

# 274 checksum entries; ~2 seconds.
pnpm exec tsx scripts/verify-public-package-checksums.ts`,
        },
        {
          title: 'Reproduce the canonical PASS',
          code: `pnpm exec tsx scripts/check-release-gate.ts \\
  datasets/jam-actions-v0-public/evals/slice21-fair-e3-baseline-results.json
# → "Aggregate: PASS" (exit 0)`,
        },
        {
          title: 'Read the dataset card',
          code: `# Full HF-format dataset card + YAML frontmatter
open datasets/jam-actions-v0-public/README.md

# Zenodo deposition metadata (13 fields)
cat datasets/jam-actions-v0-public/zenodo-metadata.json`,
        },
        {
          title: 'Cite it',
          code: `# Citation File Format (CFF)
cat datasets/jam-actions-v0-public/CITATION.cff

# Bernd Krueger (piano-midi.de) + mcp-tool-shop-org · CC-BY-SA-3.0-DE`,
        },
      ],
    },
    {
      kind: 'data-table',
      id: 'sound-engines',
      title: 'Sound engines',
      subtitle: 'Six engines plus a layered combinator that runs any two simultaneously.',
      columns: ['Engine', 'Type', 'Character'],
      rows: [
        ['Oscillator Piano', 'Additive synthesis', 'Multi-harmonic piano with hammer noise, 48-voice polyphony, stereo imaging'],
        ['Sample Piano', 'WAV playback', 'Salamander Grand Piano — 480 samples, 16 velocity layers, 88 keys (user-supplied samples)'],
        ['Vocal (Sample)', 'Pitch-shifted samples', 'Sustained vowel tones with portamento and legato mode'],
        ['Vocal Tract', 'Physical model', 'LF glottal waveform through 44-cell digital waveguide. Soprano, alto, tenor, bass'],
        ['Vocal Synth', 'Additive synthesis', '15 Kokoro voice presets with formant shaping, breathiness, vibrato'],
        ['Guitar', 'Additive synthesis', 'Physically-modeled plucked string — 4 presets, 8 tunings, 17 tunable parameters'],
        ['Layered', 'Combinator', 'Wraps two engines, dispatches every MIDI event to both'],
      ],
    },
    {
      kind: 'data-table',
      id: 'genres',
      title: 'Song library',
      subtitle: '109 annotated songs across 12 genres. Each genre carries a deeply annotated exemplar.',
      columns: ['Genre', 'Exemplar', 'Key', 'Teaches'],
      rows: [
        ['Blues', 'The Thrill Is Gone', 'B minor', 'Minor blues form, call-and-response'],
        ['Classical', 'Fur Elise', 'A minor', 'Rondo form, touch differentiation'],
        ['Film', "Comptine d'un autre ete", 'E minor', 'Arpeggiated textures, dynamic architecture'],
        ['Folk', 'America the Beautiful', 'F major', 'Tonic-dominant hymn harmony, patriotic phrasing, model-friendly range'],
        ['Jazz', 'Autumn Leaves', 'G minor', 'ii-V-I progressions, swing eighths'],
        ['Latin', 'The Girl from Ipanema', 'F major', 'Bossa nova rhythm, chromatic modulation'],
        ['New-Age', 'River Flows in You', 'A major', 'I-V-vi-IV recognition, flowing arpeggios'],
        ['Pop', 'Imagine', 'C major', 'Arpeggiated accompaniment, restraint'],
        ['Ragtime', 'The Entertainer', 'C major', 'Oom-pah bass, syncopation'],
        ['R&B', 'Superstition', 'Eb minor', '16th-note funk, percussive keyboard'],
        ['Rock', 'Your Song', 'Eb major', 'Piano ballad voice-leading'],
        ['Soul', 'Lean on Me', 'C major', 'Diatonic melody, gospel accompaniment'],
      ],
    },
    {
      kind: 'data-table',
      id: 'tools',
      title: 'MCP tools',
      subtitle:
        'A curated sample of the 61 tools and 4 prompt templates across eight categories: Learn, Play, Practice, Sing, Guitar, Build, Score, and Listen.',
      columns: ['Tool', 'Category', 'Description'],
      rows: [
        ['`list_songs`', 'Learn', 'Browse by genre, difficulty, or keyword'],
        ['`song_info`', 'Learn', 'Full musical analysis — structure, key moments, teaching goals'],
        ['`suggest_song`', 'Learn', 'Recommendation based on genre, difficulty, and play history'],
        ['`practice_setup`', 'Learn', 'Recommended speed, mode, voice settings for a song'],
        ['`compare_songs`', 'Learn', 'Cross-genre pattern recognition — key relationships, shared forms, teaching connections'],
        ['`play_song`', 'Play', 'Play through speakers — any engine, speed, mode, measure range'],
        ['`view_piano_roll`', 'Play', 'Render as SVG (hand color or pitch-class chromatic rainbow)'],
        ['`sing_along`', 'Sing', 'Singable text — note-names, solfege, contour, or syllables'],
        ['`view_guitar_tab`', 'Guitar', 'Render interactive guitar tablature as HTML'],
        ['`tune_guitar`', 'Guitar', 'Adjust any parameter of any guitar voice'],
        ['`annotate_song`', 'Build', 'Write musical language for a raw song and promote it'],
        ['`save_practice_note`', 'Build', 'Journal entry with auto-captured session data'],
        ['`tune_keyboard`', 'Build', 'Adjust any parameter of any keyboard voice'],
        ['`score_performance`', 'Score', 'Score a MIDI play-along — pitch accuracy, timing, graded feedback'],
        ['`score_annotation`', 'Score', 'Score annotation quality across 5 dimensions'],
        ['`annotation_progress`', 'Score', 'Track annotation quality across the library'],
      ],
    },
  ],
};
