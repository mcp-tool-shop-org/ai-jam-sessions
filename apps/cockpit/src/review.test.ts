import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import indexHtml from "../index.html?raw";
import { REVIEW_SCHEMA } from "../../../src/vocal/listening-review.js";
import { REVIEW_SAVE_BLOCKED_MESSAGE } from "./platform-status.js";
import { bindReview, enterReviewMode, handleReviewKey, openUrl, type ReviewHost } from "./review.js";

type Listener = (ev: unknown) => void;

class FakeClassList {
  private readonly set = new Set<string>();
  add(...tokens: string[]): void {
    for (const t of tokens) if (t) this.set.add(t);
  }
  remove(...tokens: string[]): void {
    for (const t of tokens) this.set.delete(t);
  }
  toggle(token: string, force?: boolean): boolean {
    const on = force !== undefined ? force : !this.set.has(token);
    if (on) this.set.add(token);
    else this.set.delete(token);
    return on;
  }
  contains(token: string): boolean {
    return this.set.has(token);
  }
  toString(): string {
    return [...this.set].join(" ");
  }
  resetFromString(raw: string): void {
    this.set.clear();
    for (const part of raw.split(/\s+/)) {
      if (part) this.set.add(part);
    }
  }
}

class FakeElement {
  id: string;
  tagName: string;
  textContent = "";
  hidden = false;
  disabled = false;
  checked = true;
  value = "";
  type = "";
  rows = 1;
  placeholder = "";
  href = "";
  download = "";
  width = 960;
  height = 120;
  dataset: Record<string, string> = {};
  readonly classList = new FakeClassList();
  children: FakeElement[] = [];
  onclick: ((ev?: unknown) => void) | null = null;
  oninput: ((ev?: unknown) => void) | null = null;
  onkeydown: ((ev?: unknown) => void) | null = null;
  private attrs = new Map<string, string>();
  private listeners = new Map<string, Listener[]>();
  private rawHtml = "";

  constructor(tagName = "div", id = "") {
    this.tagName = tagName.toUpperCase();
    this.id = id;
  }

  get className(): string {
    return this.classList.toString();
  }
  set className(val: string) {
    this.classList.resetFromString(val);
  }

  get innerHTML(): string {
    return this.rawHtml;
  }
  set innerHTML(val: string) {
    this.rawHtml = val;
    if (!val) this.children = [];
  }

  appendChild(child: FakeElement): FakeElement {
    this.children.push(child);
    if (this.tagName === "SELECT" && !this.value && child.value) {
      this.value = child.value;
    }
    return child;
  }

  add(opt: FakeElement): void {
    this.appendChild(opt);
  }

  focus(): void {}
  blur(): void {}

  setAttribute(name: string, val: string): void {
    this.attrs.set(name, val);
  }

  getAttribute(name: string): string | null {
    return this.attrs.get(name) ?? null;
  }

  addEventListener(type: string, fn: Listener): void {
    const list = this.listeners.get(type) ?? [];
    list.push(fn);
    this.listeners.set(type, list);
  }

  dispatchEvent(type: string, extra?: Record<string, unknown>): void {
    const ev = { target: this, currentTarget: this, preventDefault() {}, ...extra };
    for (const fn of this.listeners.get(type) ?? []) {
      fn(ev);
    }
    if (type === "click" && this.onclick) this.onclick(ev);
    if (type === "input" && this.oninput) this.oninput(ev);
  }

  click(): void {
    if (this.disabled) return;
    this.dispatchEvent("click");
  }

  getContext(_kind: string) {
    return {
      fillStyle: "",
      strokeStyle: "",
      lineWidth: 1,
      font: "",
      textBaseline: "alphabetic",
      clearRect() {},
      fillRect() {},
      fillText() {},
      getImageData: () => ({ data: new Uint8ClampedArray(4), width: 1, height: 1 }),
      putImageData() {},
      beginPath() {},
      moveTo() {},
      lineTo() {},
      stroke() {},
      setLineDash() {},
    };
  }

  getBoundingClientRect() {
    return { left: 0, top: 0, width: 960, height: 120 };
  }
}

const REVIEW_IDS = [
  "mode-review",
  "mode-instrument",
  "mode-vocal",
  "mode-panel",
  "review-view",
  "review-open",
  "review-folder",
  "review-entry",
  "review-who",
  "review-level",
  "review-device",
  "review-level-check",
  "review-level-ok",
  "review-level-note",
  "review-level-state",
  "review-start",
  "review-session",
  "review-export",
  "review-count",
  "review-status",
  "review-over",
  "review-zoom",
  "review-back",
  "review-play",
  "review-fwd",
  "review-mark",
  "review-pause",
  "review-clock",
  "review-loudness",
  "review-now",
  "review-marks",
];

function createReviewDom() {
  const byId = new Map<string, FakeElement>();
  for (const id of REVIEW_IDS) {
    const tag =
      id === "review-entry" || id === "review-level" || id === "review-device"
        ? "select"
        : id === "review-who" || id === "review-pause" || id === "review-folder"
          ? "input"
          : id === "review-over" || id === "review-zoom"
            ? "canvas"
            : "div";
    const el = new FakeElement(tag, id);
    if (id === "review-status") el.hidden = true;
    if (id === "review-entry") el.disabled = true;
    byId.set(id, el);
  }
  const body = new FakeElement("body");
  const documentElement = new FakeElement("html");
  const doc = {
    body,
    documentElement,
    getElementById(id: string) {
      return byId.get(id) ?? null;
    },
    createElement(tag: string) {
      return new FakeElement(tag);
    },
    querySelector(_selector: string) {
      return null;
    },
    querySelectorAll(_selector: string) {
      return [];
    },
  };
  return { byId, doc };
}

function createReviewAudioContext(): AudioContext {
  const sampleRate = 8000;
  return {
    state: "running",
    sampleRate,
    destination: {} as AudioDestinationNode,
    resume: async () => {},
    createGain() {
      const node = {
        gain: { value: 1 },
        connect() {
          return node;
        },
      };
      return node;
    },
    createMediaElementSource() {
      return {
        connect(target: unknown) {
          return target;
        },
      };
    },
    decodeAudioData: async () => ({
      numberOfChannels: 2,
      sampleRate,
      getChannelData: () => new Float32Array(sampleRate).fill(0.05),
    }),
    createBuffer(channels: number, length: number, sr: number) {
      const bufs = Array.from({ length: channels }, () => new Float32Array(length));
      return {
        numberOfChannels: channels,
        length,
        sampleRate: sr,
        getChannelData: (i: number) => bufs[i]!,
      };
    },
    createBufferSource() {
      return {
        buffer: null,
        connect() {},
        start() {},
        stop() {},
      };
    },
  } as unknown as AudioContext;
}

describe("Cockpit Listening Review PT0 Handler & Backend-Wiring Remediation (HW-02)", () => {
  let dom: ReturnType<typeof createReviewDom>;
  let failStorageSet: (() => Error) | null;
  let storedMap: Map<string, string>;

  beforeEach(() => {
    dom = createReviewDom();
    failStorageSet = null;
    storedMap = new Map<string, string>();

    vi.stubGlobal("document", dom.doc);
    vi.stubGlobal("window", {});
    vi.stubGlobal(
      "Option",
      class FakeOption extends FakeElement {
        constructor(label = "", val = "") {
          super("option");
          this.textContent = label;
          this.value = val;
        }
      },
    );
    vi.stubGlobal("getComputedStyle", () => ({
      getPropertyValue: () => "#ffffff",
    }));
    vi.stubGlobal("requestAnimationFrame", () => 1);
    vi.stubGlobal("cancelAnimationFrame", () => {});
    vi.stubGlobal("localStorage", {
      get length() {
        return storedMap.size;
      },
      clear() {
        storedMap.clear();
      },
      getItem(k: string) {
        return storedMap.get(k) ?? null;
      },
      key(i: number) {
        return [...storedMap.keys()][i] ?? null;
      },
      removeItem(k: string) {
        storedMap.delete(k);
      },
      setItem(k: string, v: string) {
        if (failStorageSet) throw failStorageSet();
        storedMap.set(k, v);
      },
    } satisfies Storage);

    const sampleBundle = {
      schema: REVIEW_SCHEMA,
      categories: ["pitch", "timing", "click"],
      levels: { listener: "Listener" },
      before: 1.5,
      after: 0.5,
      entries: [
        {
          key: "song-1-mix-a",
          song: "Autumn Leaves",
          variant: "take-a",
          duration: 12,
          files: { mix: "mix.flac", vocal: "vocal.flac" },
          peaks: [0.2, 0.4, 0.3],
          syllables: [{ start: 1, end: 2, lyric: "au", word: "autumn", take: "take-1" }],
          joins: [{ t: 2, switch: true }],
          phrases: [{ start: 0, end: 4, take: "take-1" }],
        },
      ],
    };

    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.endsWith("review.json")) {
          return new Response(JSON.stringify(sampleBundle), { status: 200 });
        }
        return new Response(new Uint8Array([1, 2, 3, 4]), { status: 200 });
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("wires aria-live='polite' on #review-status alongside #review-start, #review-mark, and #review-export in index.html", () => {
    for (const id of REVIEW_IDS) {
      expect(indexHtml).toContain(`id="${id}"`);
    }
    expect(indexHtml).toMatch(/id="review-status"[^>]*aria-live="polite"/);
  });

  it("HW-02: surfaces REVIEW_SAVE_BLOCKED_MESSAGE on #review-status when localStorage fails during #review-start or #review-mark / key M", async () => {
    const ctx = createReviewAudioContext();
    const host: ReviewHost = { ensureAudio: async () => ctx };
    bindReview(host);
    enterReviewMode();

    await openUrl("http://review.local/bundle/");

    // Complete session prerequisites: reviewer name, device, level check + confirm
    const who = dom.byId.get("review-who")!;
    who.value = "Listener A";
    who.dispatchEvent("input");

    const device = dom.byId.get("review-device")!;
    device.value = "headphones";
    device.dispatchEvent("change");

    dom.byId.get("review-level-check")!.click();
    await vi.waitFor(
      () => {
        expect(dom.byId.get("review-level-ok")!.disabled).toBe(false);
      },
      { timeout: 5_000, interval: 5 },
    );
    dom.byId.get("review-level-ok")!.click();

    const statusEl = dom.byId.get("review-status")!;
    expect(dom.byId.get("review-start")!.disabled).toBe(false);

    // 1. Fault localStorage on #review-start ("Start session") — warning must NOT be wiped by status("")
    failStorageSet = () => Object.assign(new Error("QuotaExceededError"), { name: "QuotaExceededError" });
    dom.byId.get("review-start")!.click();

    expect(statusEl.hidden).toBe(false);
    expect(statusEl.className).toBe("panel-banner failed");
    expect(statusEl.textContent).toBe(REVIEW_SAVE_BLOCKED_MESSAGE);
    expect(statusEl.textContent).toContain("Export marks");

    // 2. Restore storage briefly to clear status, then fault on #review-mark ("Mark (M)") and keyboard 'm'
    failStorageSet = null;
    statusEl.hidden = true;
    statusEl.textContent = "";

    failStorageSet = () => Object.assign(new Error("SecurityError"), { name: "SecurityError" });
    dom.byId.get("review-mark")!.click();

    expect(dom.byId.get("review-count")!.textContent).toBe("1 in this mix");
    expect(dom.byId.get("review-marks")!.children.length).toBe(1);
    expect(statusEl.hidden).toBe(false);
    expect(statusEl.className).toBe("panel-banner failed");
    expect(statusEl.textContent).toBe(REVIEW_SAVE_BLOCKED_MESSAGE);

    // Keyboard shortcut 'M' also routes through mark() -> setMarks() -> save() and surfaces warning
    statusEl.hidden = true;
    statusEl.textContent = "";
    const handled = handleReviewKey({
      key: "m",
      ctrlKey: false,
      metaKey: false,
      altKey: false,
      shiftKey: false,
    } as KeyboardEvent);
    expect(handled).toBe(true);
    expect(dom.byId.get("review-count")!.textContent).toBe("2 in this mix");
    expect(statusEl.hidden).toBe(false);
    expect(statusEl.className).toBe("panel-banner failed");
    expect(statusEl.textContent).toBe(REVIEW_SAVE_BLOCKED_MESSAGE);
  });
});
