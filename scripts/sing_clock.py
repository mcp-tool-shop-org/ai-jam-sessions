#!/usr/bin/env python3
"""Sing a song on the clock — the whole vocal route in one command.

    $PY scripts/sing_clock.py \
        --clock scores/amazing-grace.score-clock.v1.json \
        --bed tmp/vocal-clock/piano-bed.wav \
        --prompt-wav "$SOULX_ROOT/example/audio/en_prompt.mp3" \
        --prompt-meta "$SOULX_ROOT/example/audio/en_prompt.json" \
        --takes 8 --out-dir tmp/vocal-clock/sing

Build the clock (scripts/build-score-clock.mjs) and the bed
(scripts/render-piano-bed.mjs) first — they are the truth this measures
against. Then this runs: target export → N SoulX takes → verify each →
word-level pick → local placement (crossfaded joins) → verify → pitch →
mix. Every step leaves its receipt in --out-dir; the run stops at the first
FAIL and says which gate. Optional --transcribe uploads the placed stem to
Comfy Cloud for the order / one-voice checks (needs COMFY_CLOUD_API_KEY).

Run it with the SoulX venv's python: the exporter needs g2p_en and the pitch
gate needs librosa; the timing gate and placement need only numpy/scipy.
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
PY = sys.executable
sys.path.insert(0, HERE)
from soulx_take import sha256  # noqa: E402


def run(cmd: list[str], **kw) -> subprocess.CompletedProcess:
    print("+", " ".join(cmd), flush=True)
    return subprocess.run(cmd, **kw)


def stale_take(take_dir: str, target_sha: str) -> str | None:
    """Why a take already on disk cannot be used with this target, or None.

    sing_clock.py renders only the takes that are missing, which is what lets takes
    rendered elsewhere (soulx_batch.py on an offrig pod, docs/vocal-offrig.md) drop
    in. That reuse is only sound when the take was sung from the same target, so a
    take whose receipt names another target, or has no receipt, is refused rather
    than judged against a clock it was not sung to."""
    if not os.path.exists(os.path.join(take_dir, "take-48k.wav")):
        return None
    path = os.path.join(take_dir, "take.receipt.json")
    try:
        with open(path, encoding="utf-8") as fh:
            got = json.load(fh).get("target_sha256")
    except (OSError, ValueError):
        return f"{take_dir} has a take but no readable take.receipt.json"
    if got != target_sha:
        return f"{take_dir} was sung from target {str(got)[:12]}, not this one ({target_sha[:12]}); render it again or use another --out-dir"
    return None


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--clock", required=True)
    ap.add_argument("--bed", required=True)
    ap.add_argument("--prompt-wav", required=True)
    ap.add_argument("--prompt-meta", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--takes", type=int, default=8)
    ap.add_argument("--whole-words", action="store_true", help="sing multi-syllable words as one legato word (default: every syllable re-articulated so joins can fall between syllables)")
    ap.add_argument("--pitch-shift", type=int, default=0)
    ap.add_argument("--by-phrase", action="store_true", help="pick one take per phrase, ranked by a local listener's intelligibility, then timing, then pitch (phrase_scores.py)")
    ap.add_argument("--phrase-scores", help="reuse a phrase_scores.py output instead of scoring the takes (needs the local listener otherwise)")
    ap.add_argument("--aligner", action="store_true", help="cross-check the placed vocal's onsets with the singing forced aligner (onset_aligner.py, HubertFA)")
    ap.add_argument("--segment-gap", type=float, help="export the target in phrase segments split at rests of at least this many seconds (a whole song; must match how the takes were rendered)")
    ap.add_argument("--lead-pad", type=float, default=0.0, help="the target's lead pad (export_soulx_target.py --lead-pad); must match how the takes were rendered")
    ap.add_argument("--warp", action="store_true", help="place by time-warping each run of one take instead of cutting every syllable (vocal_clock.py place --warp)")
    ap.add_argument("--warp-min-anchor", type=float, default=None, help="under --warp, notes shorter than this (seconds) ride unpinned between surrounding anchors (default: vocal_clock.WARP_MIN_ANCHOR_S = 0.25 s)")
    ap.add_argument("--transcribe", action="store_true", help="also upload + transcribe the placed stem on Comfy Cloud (order / one-voice gates)")
    ap.add_argument("--no-voice-gate", action="store_true", help="skip the one-voice gate (voice_gate.py: voice in rests, two voices, silent notes); it runs by default when the pyannote environment ($PYANNOTE_PYTHON) exists")
    ap.add_argument("--vocal-over-bed-db", type=float, default=4.0)
    ap.add_argument("--bed-gain-db", type=float, default=-9.0)
    a = ap.parse_args()

    out = os.path.abspath(a.out_dir)
    os.makedirs(out, exist_ok=True)
    vc = os.path.join(HERE, "vocal_clock.py")
    clock = os.path.abspath(a.clock)
    bed = os.path.abspath(a.bed)

    target = os.path.join(out, "target.json")
    cmd = [PY, os.path.join(HERE, "export_soulx_target.py"), "--clock", clock, "--out", target]
    if not a.whole_words:
        cmd.append("--syllable-words")
    if a.segment_gap:
        cmd += ["--segment-gap", str(a.segment_gap)]
    if a.lead_pad:
        cmd += ["--lead-pad", str(a.lead_pad)]
    if run(cmd).returncode:
        return 2

    target_sha = sha256(target)
    candidates = []
    for i in range(1, a.takes + 1):
        tdir = os.path.join(out, f"take-{i:02d}")
        take = os.path.join(tdir, "take-48k.wav")
        receipt = os.path.join(tdir, "verify-energy.json")
        stale = stale_take(tdir, target_sha)
        if stale:
            print(f"STALE TAKE: {stale}")
            return 2
        if not os.path.exists(take):
            if run([PY, os.path.join(HERE, "soulx_take.py"), "--target", target, "--prompt-wav", a.prompt_wav, "--prompt-meta", a.prompt_meta,
                    "--out-dir", tdir, "--pitch-shift", str(a.pitch_shift)]).returncode:
                return 2
        if not os.path.exists(receipt):
            run([PY, vc, "verify", "--clock", clock, "--vocal", take, "--bed", bed, "--receipt", receipt], stdout=subprocess.DEVNULL)
        candidates.append(f"{take}={receipt}")

    plan = os.path.join(out, "plan.json")
    cmd = [PY, vc, "repin", "--clock", clock, "--out", plan]
    if a.by_phrase:
        scores = a.phrase_scores or os.path.join(out, "phrase-scores.json")
        if not a.phrase_scores:
            if run([PY, os.path.join(HERE, "phrase_scores.py"), "--clock", clock, "--run", out, "--out", scores, "--start-server"]).returncode:
                return 2
        cmd += ["--by-phrase", "--phrase-scores", scores]
    if not a.whole_words:
        cmd.append("--split-words")
    if a.aligner:
        cmd.append("--aligner-fill")      # the aligner also dates what the onset detector missed
    for c in candidates:
        cmd += ["--candidate", c]
    if run(cmd).returncode:
        print("PICK FAILED: no take sings every word tightly enough; add takes (--takes) or try --whole-words / default")
        return 1

    placed_info = os.path.join(out, "placed.json")
    place_cmd = [PY, vc, "place", "--local", "--plan", plan, "--out-dir", out, "--out-info", placed_info, "--out-graph", os.path.join(out, "graph.json")]
    if a.warp:
        place_cmd.append("--warp")
    if a.warp_min_anchor is not None:
        place_cmd += ["--warp-min-anchor", str(a.warp_min_anchor)]
    if run(place_cmd).returncode:
        return 1
    placed = json.load(open(placed_info, encoding="utf-8"))["path"]

    words = None
    if a.transcribe:
        up = subprocess.run([PY, vc, "upload", "--path", placed], capture_output=True, text=True)
        key = next((ln.split()[1] for ln in up.stdout.splitlines() if ln.startswith("KEY ")), None)
        if key:
            words = os.path.join(out, "placed-words.json")
            run([PY, vc, "transcribe", "--key", key, "--out", words, "--prefix", "jam/vocal-clock/sing-words"])

    receipt = os.path.join(out, "receipt.json")
    cmd = [PY, vc, "verify", "--clock", clock, "--vocal", placed, "--bed", bed, "--plan", plan, "--receipt", receipt]
    if words:
        cmd += ["--words", words]
    if a.aligner:
        cmd.append("--aligner")
    timing = run(cmd).returncode
    pitch = run([PY, vc, "pitch", "--clock", clock, "--vocal", placed, "--verify-receipt", receipt, "--receipt", os.path.join(out, "pitch.json")]).returncode
    voice = None
    default_pyannote_env = os.path.abspath(os.path.join(HERE, "..", "..", "envs", "pyannote"))
    default_pyannote_py = (
        os.path.join(default_pyannote_env, "Scripts", "python.exe")
        if os.name == "nt"
        else os.path.join(default_pyannote_env, "bin", "python")
    )
    pyannote_py = os.environ.get("PYANNOTE_PYTHON", default_pyannote_py)
    if not a.no_voice_gate and os.path.exists(pyannote_py):
        voice = run([pyannote_py, os.path.join(HERE, "voice_gate.py"),
                     "--clock", clock, "--vocal", placed, "--receipt", os.path.join(out, "voice-gate.json")]).returncode
    if timing or pitch or voice:
        print(f"NOT A MIX: timing {'PASS' if not timing else 'FAIL'}, pitch {'PASS' if not pitch else 'FAIL'}"
              + ("" if voice is None else f", one voice {'PASS' if not voice else 'FLAGGED'}")
              + ("" if words else " (order not checked: run with --transcribe)"))
        return 1
    if run([PY, vc, "mix", "--local", "--bed", bed, "--vocal", placed, "--plan", plan, "--out-dir", out, "--out-info", os.path.join(out, "mix.json"),
            "--vocal-over-bed-db", str(a.vocal_over_bed_db), "--bed-gain-db", str(a.bed_gain_db)]).returncode:
        return 1
    print(f"MIX {os.path.join(out, 'mix-local.wav')}  vocal {placed}  receipts in {out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
