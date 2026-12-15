import { describe, expect, it } from "vitest";
import {
  AUDIO_BLOCKED_MESSAGE,
  MIDI_UNAVAILABLE_MESSAGE,
  REVIEW_SAVE_BLOCKED_MESSAGE,
  SESSION_SAVE_BLOCKED_MESSAGE,
  isAudioContextBlocked,
  midiUnavailableStatus,
  reviewSaveFailureStatus,
  storageSaveFailureStatus,
  writeStorageItem,
} from "./platform-status.js";

describe("cockpit platform-status helpers", () => {
  it("catches storage quota / private-mode exceptions in writeStorageItem", () => {
    const saved: Record<string, string> = {};
    expect(writeStorageItem((k, v) => { saved[k] = v; }, "k", "{}")).toBe(true);
    expect(saved.k).toBe("{}");

    expect(
      writeStorageItem(() => {
        throw new Error("QuotaExceededError");
      }, "k", "{}"),
    ).toBe(false);

    expect(storageSaveFailureStatus(true)).toBeNull();
    expect(storageSaveFailureStatus(false)).toBe(SESSION_SAVE_BLOCKED_MESSAGE);
    expect(reviewSaveFailureStatus(true)).toBeNull();
    expect(reviewSaveFailureStatus(false)).toBe(REVIEW_SAVE_BLOCKED_MESSAGE);
    expect(REVIEW_SAVE_BLOCKED_MESSAGE).toContain("Export marks");
  });

  it("flags non-running AudioContext states as blocked", () => {
    expect(isAudioContextBlocked("running")).toBe(false);
    expect(isAudioContextBlocked(null)).toBe(false);
    expect(isAudioContextBlocked(undefined)).toBe(false);
    expect(isAudioContextBlocked("suspended")).toBe(true);
    expect(isAudioContextBlocked("interrupted")).toBe(true);
    expect(isAudioContextBlocked("closed")).toBe(true);
    expect(AUDIO_BLOCKED_MESSAGE).toContain("Audio is blocked");
  });

  it("reports Web MIDI unavailability cleanly", () => {
    expect(midiUnavailableStatus(true)).toBeNull();
    expect(midiUnavailableStatus(false)).toBe(MIDI_UNAVAILABLE_MESSAGE);
  });
});
