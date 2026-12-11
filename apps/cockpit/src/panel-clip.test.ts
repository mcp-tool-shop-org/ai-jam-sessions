import { describe, expect, it } from "vitest";
import {
  clipLengthSec,
  clipNotesFor,
  createClipPlayer,
  matchPair,
  rmsOfBuffer,
  type ClipRender,
} from "./panel-clip.js";

function fakeAudioBuffer(channels: Float32Array[], sampleRate = 48000): AudioBuffer {
  const length = channels[0]?.length ?? 0;
  return {
    numberOfChannels: channels.length,
    length,
    sampleRate,
    duration: sampleRate > 0 ? length / sampleRate : 0,
    getChannelData: (ch: number) => channels[ch]!,
  } as unknown as AudioBuffer;
}

describe("cockpit panel-clip helpers", () => {
  it("builds clip notes and computes tail-padded clip duration in seconds", () => {
    const notes = clipNotesFor(
      [{ midi: 64, startBeat: 0, durationBeats: 2, velocity: 90 }],
      undefined,
      4,
    );
    expect(notes.length).toBeGreaterThanOrEqual(1);
    // 1 measure * 4 beats @ 120 BPM = 2.0 s + 0.4 s tail = 2.4 s
    expect(clipLengthSec(notes, 4, 1, 120)).toBeCloseTo(2.4, 5);
  });

  it("computes multi-channel RMS and loudness-matching gains for an A/B pair", () => {
    const loud = fakeAudioBuffer([new Float32Array([0.5, -0.5, 0.5, -0.5])]);
    const quiet = fakeAudioBuffer([new Float32Array([0.25, -0.25, 0.25, -0.25])]);
    expect(rmsOfBuffer(loud)).toBeCloseTo(0.5, 5);
    expect(rmsOfBuffer(quiet)).toBeCloseTo(0.25, 5);
    expect(rmsOfBuffer(fakeAudioBuffer([]))).toBe(0);

    const match = matchPair(
      { buffer: loud, rms: rmsOfBuffer(loud), voicePath: "synth", durationSec: 1 } as ClipRender,
      { buffer: quiet, rms: rmsOfBuffer(quiet), voicePath: "synth", durationSec: 1 } as ClipRender,
    );
    expect(match.ok).toBe(true);
    if (match.ok) {
      // Quiet clip receives ~2x linear gain relative to loud clip so playback loudness matches.
      expect(match.gainB / match.gainA).toBeCloseTo(2, 2);
    }
  });

  it("tracks play, pause, offset clamping, and stop lifecycle in createClipPlayer", () => {
    let now = 10;
    let lastStartedOffset = -1;
    const endedHook: { fire: (() => void) | null } = { fire: null };
    const ctx = {
      get currentTime() {
        return now;
      },
      createGain() {
        return {
          gain: { value: 1 },
          connect() {},
          disconnect() {},
        };
      },
      createBufferSource() {
        const src = {
          buffer: null as AudioBuffer | null,
          onended: null as (() => void) | null,
          connect() {},
          start(_when: number, offset: number) {
            lastStartedOffset = offset;
            endedHook.fire = () => src.onended?.();
          },
          stop() {},
          disconnect() {},
        };
        return src;
      },
    } as unknown as AudioContext;

    const buf = fakeAudioBuffer([new Float32Array(48000)], 24000); // 2.0 s duration
    const player = createClipPlayer(ctx, {} as AudioNode);

    expect(player.playing()).toBe(false);
    player.play(buf, 0.8, 0.5);
    expect(player.playing()).toBe(true);
    expect(lastStartedOffset).toBeCloseTo(0.5, 5);

    now = 10.75;
    expect(player.currentOffset()).toBeCloseTo(1.25, 5);

    const pausedAt = player.pause();
    expect(pausedAt).toBeCloseTo(1.25, 5);
    expect(player.playing()).toBe(false);

    // Offset beyond buffer duration clamps to duration - 0.01
    player.play(buf, 1.0, 99);
    expect(lastStartedOffset).toBeCloseTo(1.99, 5);
    endedHook.fire?.();
    expect(player.playing()).toBe(false);
    expect(player.currentOffset()).toBeCloseTo(2.0, 5);

    player.stop();
    expect(player.currentOffset()).toBe(0);
  });
});
