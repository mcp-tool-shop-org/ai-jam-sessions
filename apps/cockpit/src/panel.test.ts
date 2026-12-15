import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import indexHtml from "../index.html?raw";
import { PANEL_RUNS_STORAGE_KEY } from "../../../src/compose/human-audio-panel.js";
import {
  DEFAULT_OLLAMA_CHAT_TIMEOUT_MS,
  OVERWRITE_RUN_CONFIRM_MESSAGE,
  RUN_CANCELLED_MESSAGE,
  bindPanel,
  enterPanelMode,
  handlePanelKey,
  ollamaTimeoutMessage,
  type PanelHost,
} from "./panel.js";
import type { ClipRender } from "./panel-clip.js";
import { SESSION_SAVE_BLOCKED_MESSAGE } from "./platform-status.js";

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
  checked = false;
  value = "";
  href = "";
  download = "";
  dataset: Record<string, string> = {};
  readonly classList = new FakeClassList();
  private attrs = new Map<string, string>();
  private listeners = new Map<string, Listener[]>();
  private rawHtml = "";
  children: FakeElement[] = [];
  parentElement: FakeElement | null = null;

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
  set innerHTML(html: string) {
    this.rawHtml = html;
    this.children = [];
    // Materialize interactive children rendered dynamically by panel.ts
    // (song checkboxes, [data-drill] buttons, and [data-hist] history buttons).
    const inputRe = /<input\b([^>]*)>/gi;
    let m: RegExpExecArray | null;
    while ((m = inputRe.exec(html)) !== null) {
      const attrs = m[1] ?? "";
      const el = new FakeElement("input");
      const valMatch = /\bvalue="([^"]*)"/.exec(attrs);
      const typeMatch = /\btype="([^"]*)"/.exec(attrs);
      if (valMatch) el.value = valMatch[1]!;
      if (typeMatch) el.setAttribute("type", typeMatch[1]!);
      if (/\bchecked\b/.test(attrs)) el.checked = true;
      el.parentElement = this;
      this.children.push(el);
    }
    const btnRe = /<button\b([^>]*)>([\s\S]*?)<\/button>/gi;
    while ((m = btnRe.exec(html)) !== null) {
      const attrs = m[1] ?? "";
      const body = m[2] ?? "";
      const btn = new FakeElement("button");
      let plainText = "";
      let insideTag = false;
      for (const ch of body) {
        if (ch === "<") insideTag = true;
        else if (ch === ">") insideTag = false;
        else if (!insideTag) plainText += ch;
      }
      btn.textContent = plainText;
      const classMatch = /\bclass="([^"]*)"/.exec(attrs);
      if (classMatch) btn.className = classMatch[1]!;
      if (/\bdata-drill\b/.test(attrs)) {
        btn.setAttribute("data-drill", "");
        btn.dataset.drill = "";
      }
      const songMatch = /\bdata-drill-song="([^"]*)"/.exec(attrs);
      if (songMatch) {
        btn.setAttribute("data-drill-song", songMatch[1]!);
        btn.dataset.drillSong = songMatch[1]!;
      }
      const sysMatch = /\bdata-drill-sys="([^"]*)"/.exec(attrs);
      if (sysMatch) {
        btn.setAttribute("data-drill-sys", sysMatch[1]!);
        btn.dataset.drillSys = sysMatch[1]!;
      }
      const histMatch = /\bdata-hist="([^"]*)"/.exec(attrs);
      if (histMatch) {
        btn.setAttribute("data-hist", histMatch[1]!);
        btn.dataset.hist = histMatch[1]!;
      }
      btn.parentElement = this;
      this.children.push(btn);
    }
  }

  setAttribute(name: string, val: string): void {
    this.attrs.set(name, val);
    if (name === "hidden") this.hidden = true;
    if (name === "disabled") this.disabled = true;
  }

  getAttribute(name: string): string | null {
    return this.attrs.get(name) ?? null;
  }

  removeAttribute(name: string): void {
    this.attrs.delete(name);
    if (name === "hidden") this.hidden = false;
    if (name === "disabled") this.disabled = false;
  }

  addEventListener(type: string, fn: Listener): void {
    const list = this.listeners.get(type) ?? [];
    list.push(fn);
    this.listeners.set(type, list);
  }

  removeEventListener(type: string, fn: Listener): void {
    const list = this.listeners.get(type);
    if (!list) return;
    this.listeners.set(type, list.filter((x) => x !== fn));
  }

  dispatchEvent(type: string, eventInit?: Record<string, unknown>): void {
    const ev = { target: this, currentTarget: this, preventDefault() {}, ...eventInit };
    for (const fn of this.listeners.get(type) ?? []) {
      fn(ev);
    }
    if (this.parentElement && type === "click") {
      this.parentElement.dispatchBubbled(type, this);
    }
  }

  private dispatchBubbled(type: string, originalTarget: FakeElement): void {
    const ev = { target: originalTarget, currentTarget: this, preventDefault() {} };
    for (const fn of this.listeners.get(type) ?? []) {
      fn(ev);
    }
    if (this.parentElement) {
      this.parentElement.dispatchBubbled(type, originalTarget);
    }
  }

  click(): void {
    if (this.disabled) return;
    this.dispatchEvent("click");
  }

  closest(selector: string): FakeElement | null {
    if (selector === "[data-drill]") {
      let cur: FakeElement | null = this;
      while (cur) {
        if (cur.getAttribute("data-drill") !== null || "drill" in cur.dataset) return cur;
        cur = cur.parentElement;
      }
    }
    return null;
  }

  querySelectorAll(selector: string): FakeElement[] {
    if (selector === "[data-hist]") {
      return this.children.filter((c) => "hist" in c.dataset);
    }
    if (selector === "[data-drill]") {
      return this.children.filter((c) => "drill" in c.dataset);
    }
    return [];
  }
}

const PANEL_IDS = [
  "mode-panel",
  "mode-instrument",
  "mode-vocal",
  "panel-view",
  "panel-sub-human",
  "panel-sub-llm",
  "panel-songs",
  "panel-systems",
  "panel-seed-value",
  "panel-seed",
  "panel-human-config",
  "panel-n-label",
  "panel-start",
  "panel-export",
  "panel-llm-config",
  "panel-llm-judges",
  "panel-llm-empty",
  "panel-llm-start",
  "panel-llm-export",
  "panel-history",
  "panel-cmp-human",
  "panel-cmp-llm",
  "panel-cmp-go",
  "panel-cmp-out",
  "panel-status",
  "panel-cancel",
  "panel-llm-view",
  "panel-trial",
  "panel-progress",
  "panel-song-name",
  "panel-ref",
  "panel-a",
  "panel-b",
  "panel-play",
  "panel-stop",
  "panel-restart",
  "panel-vote-a",
  "panel-vote-b",
  "panel-outcome",
];

function createPanelDom() {
  const byId = new Map<string, FakeElement>();
  for (const id of PANEL_IDS) {
    const tag = id.includes("cmp-human") || id.includes("cmp-llm") ? "select" : id.includes("seed-value") ? "input" : "div";
    const el = new FakeElement(tag, id);
    if (id === "panel-cancel" || id === "panel-llm-config" || id === "panel-llm-empty" || id === "panel-llm-view" || id === "panel-trial") {
      el.hidden = true;
    }
    if (id === "panel-cancel") {
      el.disabled = true;
    }
    byId.set(id, el);
  }
  const body = new FakeElement("body");
  const doc = {
    body,
    getElementById(id: string) {
      return byId.get(id) ?? null;
    },
    createElement(tag: string) {
      return new FakeElement(tag);
    },
    querySelectorAll(selector: string) {
      if (selector === "#panel-songs input[type=checkbox]") {
        return byId.get("panel-songs")?.children.filter((c) => c.tagName === "INPUT") ?? [];
      }
      return [];
    },
  };
  return { byId, doc };
}

function createMemoryStorage(opts?: { throwOnSet?: () => Error }) {
  const map = new Map<string, string>();
  let failSet: (() => Error) | null = opts?.throwOnSet ?? null;
  return {
    map,
    setFailure(fn: (() => Error) | null) {
      failSet = fn;
    },
    storage: {
      get length() {
        return map.size;
      },
      clear() {
        map.clear();
      },
      getItem(k: string) {
        return map.get(k) ?? null;
      },
      key(i: number) {
        return [...map.keys()][i] ?? null;
      },
      removeItem(k: string) {
        map.delete(k);
      },
      setItem(k: string, v: string) {
        if (failSet) throw failSet();
        map.set(k, v);
      },
    } satisfies Storage,
  };
}

function fakeClipRender(): ClipRender {
  const samples = new Float32Array([0.25, -0.25, 0.25, -0.25]);
  const buffer = {
    numberOfChannels: 1,
    length: samples.length,
    sampleRate: 48000,
    duration: 1.0,
    getChannelData: () => samples,
  } as unknown as AudioBuffer;
  return { buffer, rms: 0.25, voicePath: "synth", durationSec: 1.0 };
}

function createFakeAudioContext(): AudioContext {
  return {
    state: "running",
    currentTime: 0,
    destination: {} as AudioDestinationNode,
    resume: async () => {},
    createGain: () => ({ gain: { value: 1 }, connect() {}, disconnect() {} }),
    createBufferSource: () => ({
      buffer: null,
      onended: null,
      connect() {},
      start() {},
      stop() {},
      disconnect() {},
    }),
  } as unknown as AudioContext;
}

function createHost(overrides?: Partial<PanelHost>): PanelHost {
  const ctx = createFakeAudioContext();
  return {
    getSynth: () => ({}) as ReturnType<PanelHost["getSynth"]>,
    getSamplerPack: () => null,
    samplerReady: () => false,
    ensureAudio: async () => ctx,
    voiceId: () => "grand",
    renderClip: async () => fakeClipRender(),
    ...overrides,
  };
}

function selectSingleSong(byId: Map<string, FakeElement>): void {
  const boxes = byId.get("panel-songs")!.children;
  expect(boxes.length).toBeGreaterThanOrEqual(1);
  boxes.forEach((b, i) => {
    b.checked = i === 0;
  });
}

function eightMeasureEngineReply(): string {
  return JSON.stringify({
    specs: Array.from({ length: 8 }, (_, i) => ({
      measure: i + 1,
      degrees: [1, 3, 5, 7],
    })),
  });
}

function yieldMacrotask(): Promise<void> {
  return new Promise((resolve) => {
    const ch = new MessageChannel();
    ch.port1.onmessage = () => {
      ch.port1.close();
      resolve();
    };
    ch.port2.postMessage(null);
  });
}

async function waitUntil(assertion: () => void, maxTurns = 400): Promise<void> {
  if (!vi.isFakeTimers()) {
    await vi.waitFor(assertion, { timeout: 10_000, interval: 5 });
    return;
  }
  for (let i = 0; i < maxTurns; i++) {
    try {
      assertion();
      return;
    } catch {
      await yieldMacrotask();
    }
  }
  assertion();
}

describe("Cockpit Panel PT0 Handler & Backend-Wiring Remediations (HW-01, HW-03, HW-04, HW-05)", () => {
  let dom: ReturnType<typeof createPanelDom>;
  let memStorage: ReturnType<typeof createMemoryStorage>;

  beforeEach(() => {
    dom = createPanelDom();
    memStorage = createMemoryStorage();
    vi.stubGlobal("document", dom.doc);
    vi.stubGlobal("localStorage", memStorage.storage);
    vi.stubGlobal("window", { confirm: () => true });
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("offline", { status: 503 })),
    );
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("wires #panel-cancel, aria-live #panel-status, and [hidden] CSS rule in index.html", () => {
    for (const id of PANEL_IDS) {
      expect(indexHtml).toContain(`id="${id}"`);
    }
    expect(indexHtml).toMatch(/id="panel-status"[^>]*aria-live="polite"/);
    expect(indexHtml).toMatch(/id="panel-cancel"[^>]*hidden[^>]*disabled[^>]*>Cancel run<\/button>/);
    expect(indexHtml).toContain("#panel-cancel[hidden] { display: none; }");
  });

  it("HW-01: surfaces SESSION_SAVE_BLOCKED_MESSAGE with failed banner on #panel-start, #panel-vote-a/#panel-vote-b, and #panel-llm-start when localStorage throws", async () => {
    // 1. #panel-start storage QuotaExceededError
    memStorage.setFailure(() => Object.assign(new Error("QuotaExceededError"), { name: "QuotaExceededError" }));
    bindPanel(createHost());
    selectSingleSong(dom.byId);
    (dom.byId.get("panel-seed-value") as FakeElement).value = "42";

    dom.byId.get("panel-start")!.click();
    const startBtn = dom.byId.get("panel-start")!;
    const statusEl = dom.byId.get("panel-status")!;
    await waitUntil(() => {
      expect(startBtn.getAttribute("aria-busy")).toBeNull();
    });

    expect(statusEl.className).toBe("panel-banner failed");
    expect(statusEl.textContent).toContain("Trial 1 /");
    expect(statusEl.textContent).toContain(SESSION_SAVE_BLOCKED_MESSAGE);

    // 2. Intermediate vote (#panel-vote-a) + terminal vote (#panel-vote-b) under QuotaExceededError
    // First allow #panel-start to save cleanly, then fault on votes:
    memStorage.setFailure(null);
    bindPanel(createHost());
    selectSingleSong(dom.byId);
    dom.byId.get("panel-seed-value")!.value = "7";
    startBtn.click();
    await waitUntil(() => {
      expect(startBtn.getAttribute("aria-busy")).toBeNull();
      expect(dom.byId.get("panel-vote-a")!.disabled).toBe(false);
    });
    expect(statusEl.className).toBe("");

    memStorage.setFailure(() => Object.assign(new Error("QuotaExceededError"), { name: "QuotaExceededError" }));
    // Vote trial 1 (intermediate)
    dom.byId.get("panel-vote-a")!.click();
    await waitUntil(() => {
      expect(startBtn.disabled).toBe(false);
      expect(dom.byId.get("panel-vote-b")!.disabled).toBe(false);
    });
    expect(statusEl.className).toBe("panel-banner failed");
    expect(statusEl.textContent).toContain("Trial 2 /");
    expect(statusEl.textContent).toContain(SESSION_SAVE_BLOCKED_MESSAGE);

    // Vote remaining trials until run completes; terminal status must include BOTH Run complete and SESSION_SAVE_BLOCKED_MESSAGE
    for (let guard = 0; guard < 15; guard++) {
      if (dom.byId.get("panel-vote-b")!.disabled) break;
      dom.byId.get("panel-vote-b")!.click();
      await waitUntil(() => {
        expect(startBtn.disabled).toBe(false);
      });
    }
    expect(dom.byId.get("panel-progress")!.textContent).toMatch(/^Run complete — \d+ votes$/);
    expect(statusEl.className).toBe("panel-banner failed");
    expect(statusEl.textContent).toContain("Run complete —");
    expect(statusEl.textContent).toContain(SESSION_SAVE_BLOCKED_MESSAGE);

    // 3. #panel-llm-start storage SecurityError — distinguish realizeEngine vs askJudge by request body model
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.endsWith("/api/tags")) {
          return new Response(
            JSON.stringify({ models: [{ name: "qwen2.5:7b" }, { name: "mistral:7b" }] }),
            { status: 200 },
          );
        }
        const body = JSON.parse(String(init?.body ?? "{}")) as { model?: string };
        const content =
          body.model === "qwen2.5:7b"
            ? eightMeasureEngineReply()
            : JSON.stringify({ best: 1, worst: 2 });
        return new Response(JSON.stringify({ message: { content } }), { status: 200 });
      }),
    );

    bindPanel(createHost());
    selectSingleSong(dom.byId);
    memStorage.setFailure(() => Object.assign(new Error("SecurityError"), { name: "SecurityError" }));
    const llmStartBtn = dom.byId.get("panel-llm-start")!;
    dom.byId.get("panel-sub-llm")!.click();
    await waitUntil(() => {
      expect(dom.byId.get("panel-llm-judges")!.innerHTML).toContain("mistral:7b");
      expect(llmStartBtn.disabled).toBe(false);
    });

    llmStartBtn.click();
    await waitUntil(() => {
      expect(llmStartBtn.getAttribute("aria-busy")).toBeNull();
      expect(statusEl.className).toBe("panel-banner failed");
    });

    expect(statusEl.textContent).toContain("Local-model run complete — 1/1 votes.");
    expect(statusEl.textContent).toContain(SESSION_SAVE_BLOCKED_MESSAGE);
  });

  it("HW-03: enforces default 45s AbortSignal timeout on stalled Ollama /api/chat without retrying and recovers UI controls", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    let chatCalls = 0;
    let observedAbort = false;

    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.endsWith("/api/tags")) {
          return Promise.resolve(
            new Response(
              JSON.stringify({ models: [{ name: "qwen2.5:7b" }, { name: "mistral:7b" }] }),
              { status: 200 },
            ),
          );
        }
        chatCalls += 1;
        return new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener(
            "abort",
            () => {
              observedAbort = true;
              reject(new DOMException("Aborted", "AbortError"));
            },
            { once: true },
          );
        });
      }),
    );

    bindPanel(createHost());
    enterPanelMode();
    selectSingleSong(dom.byId);
    const llmStartBtn = dom.byId.get("panel-llm-start")!;
    const cancelBtn = dom.byId.get("panel-cancel")!;

    await waitUntil(() => {
      expect(dom.byId.get("panel-llm-judges")!.innerHTML).toContain("mistral:7b");
    });

    dom.byId.get("panel-sub-llm")!.click();
    await waitUntil(() => {
      expect(llmStartBtn.disabled).toBe(false);
    });

    llmStartBtn.click();
    await waitUntil(() => {
      expect(chatCalls).toBe(1);
    });

    // While /api/chat is stalled: start button is disabled + aria-busy, cancel button is visible + enabled
    expect(llmStartBtn.disabled).toBe(true);
    expect(llmStartBtn.getAttribute("aria-busy")).toBe("true");
    expect(cancelBtn.hidden).toBe(false);
    expect(cancelBtn.disabled).toBe(false);

    // Advance clock to the 45,000 ms ceiling
    await vi.advanceTimersByTimeAsync(DEFAULT_OLLAMA_CHAT_TIMEOUT_MS);
    await waitUntil(() => {
      expect(llmStartBtn.getAttribute("aria-busy")).toBeNull();
    });

    expect(observedAbort).toBe(true);
    // Must NOT retry a second 45s request after timing out
    expect(chatCalls).toBe(1);
    expect(llmStartBtn.disabled).toBe(false);
    expect(cancelBtn.hidden).toBe(true);
    expect(cancelBtn.disabled).toBe(true);
    expect(dom.byId.get("panel-status")!.className).toBe("panel-banner failed");
    expect(dom.byId.get("panel-status")!.textContent).toBe(
      "Local Ollama request timed out after 45s — check ollama ps or model load.",
    );
    expect(ollamaTimeoutMessage(DEFAULT_OLLAMA_CHAT_TIMEOUT_MS)).toBe(
      "Local Ollama request timed out after 45s — check ollama ps or model load.",
    );
  });

  it("HW-03: cancels in-flight #panel-llm-start and #panel-start runs immediately via #panel-cancel and Escape", async () => {
    let abortedSignals = 0;
    let inFlightChat = 0;

    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.endsWith("/api/tags")) {
          return Promise.resolve(
            new Response(
              JSON.stringify({ models: [{ name: "qwen2.5:7b" }, { name: "mistral:7b" }] }),
              { status: 200 },
            ),
          );
        }
        inFlightChat += 1;
        return new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener(
            "abort",
            () => {
              abortedSignals += 1;
              reject(new DOMException("Aborted", "AbortError"));
            },
            { once: true },
          );
        });
      }),
    );

    bindPanel(createHost());
    selectSingleSong(dom.byId);
    const llmStartBtn = dom.byId.get("panel-llm-start")!;
    const startBtn = dom.byId.get("panel-start")!;
    const cancelBtn = dom.byId.get("panel-cancel")!;

    dom.byId.get("panel-sub-llm")!.click();
    await waitUntil(() => {
      expect(dom.byId.get("panel-llm-judges")!.innerHTML).toContain("mistral:7b");
      expect(llmStartBtn.disabled).toBe(false);
    });

    // 1. Cancel #panel-llm-start via #panel-cancel click
    llmStartBtn.click();
    await waitUntil(() => {
      expect(inFlightChat).toBe(1);
      expect(cancelBtn.hidden).toBe(false);
      expect(cancelBtn.disabled).toBe(false);
    });

    cancelBtn.click();
    await waitUntil(() => {
      expect(llmStartBtn.getAttribute("aria-busy")).toBeNull();
    });

    expect(abortedSignals).toBe(1);
    expect(dom.byId.get("panel-status")!.className).toBe("panel-banner failed");
    expect(dom.byId.get("panel-status")!.textContent).toBe(RUN_CANCELLED_MESSAGE);
    expect(llmStartBtn.disabled).toBe(false);
    expect(cancelBtn.hidden).toBe(true);
    expect(cancelBtn.disabled).toBe(true);

    // 2. Cancel #panel-start via Escape key while probing/rendering
    const renderGate: { release?: () => void } = {};
    bindPanel(
      createHost({
        renderClip: () =>
          new Promise<ClipRender>((resolve) => {
            renderGate.release = () => resolve(fakeClipRender());
          }),
      }),
    );
    selectSingleSong(dom.byId);
    vi.stubGlobal("fetch", vi.fn(async () => new Response("offline", { status: 503 })));

    startBtn.click();
    await waitUntil(() => {
      expect(renderGate.release).toBeDefined();
    });
    expect(startBtn.disabled).toBe(true);
    expect(startBtn.getAttribute("aria-busy")).toBe("true");
    expect(cancelBtn.hidden).toBe(false);

    const handled = handlePanelKey({
      key: "Escape",
      ctrlKey: false,
      metaKey: false,
      altKey: false,
    } as KeyboardEvent);
    expect(handled).toBe(true);
    await waitUntil(() => {
      expect(startBtn.getAttribute("aria-busy")).toBeNull();
    });
    renderGate.release?.();

    expect(dom.byId.get("panel-status")!.className).toBe("panel-banner failed");
    expect(dom.byId.get("panel-status")!.textContent).toBe(RUN_CANCELLED_MESSAGE);
    expect(startBtn.disabled).toBe(false);
    expect(cancelBtn.hidden).toBe(true);
  });

  it("HW-04: disables #panel-start with aria-busy during flight and guards active mid-run trial progress before overwriting", async () => {
    let probeCalls = 0;
    let resolveProbe: ((res: Response) => void) | null = null;
    vi.stubGlobal(
      "fetch",
      vi.fn(() => {
        probeCalls += 1;
        return new Promise<Response>((resolve) => {
          resolveProbe = resolve;
        });
      }),
    );

    let allowOverwrite = false;
    const confirmSpy = vi.fn((msg: string) => {
      expect(msg).toBe(OVERWRITE_RUN_CONFIRM_MESSAGE);
      return allowOverwrite;
    });

    bindPanel(createHost({ confirmOverwriteRun: confirmSpy }));
    selectSingleSong(dom.byId);
    const startBtn = dom.byId.get("panel-start")!;

    // First click enters preparing state and disables #panel-start with aria-busy="true"
    startBtn.click();
    expect(startBtn.disabled).toBe(true);
    expect(startBtn.getAttribute("aria-busy")).toBe("true");

    // Second click while preparing is ignored (disabled + preparing lock)
    startBtn.click();
    expect(probeCalls).toBe(1);
    expect(confirmSpy).not.toHaveBeenCalled();

    // Finish initial probe -> Trial 1 ready
    resolveProbe!(new Response("offline", { status: 503 }));
    await waitUntil(() => {
      expect(startBtn.getAttribute("aria-busy")).toBeNull();
      expect(dom.byId.get("panel-vote-a")!.disabled).toBe(false);
    });
    expect(startBtn.disabled).toBe(false);
    expect(dom.byId.get("panel-progress")!.textContent).toMatch(/^Trial 1 of \d+$/);

    // Switch to fast offline fetch for subsequent operations
    const fastFetch = vi.fn(async () => new Response("offline", { status: 503 }));
    vi.stubGlobal("fetch", fastFetch);

    // Cast 1 vote so the run now has active recorded progress (votes.length === 1, trialIndex === 1 < trials.length)
    dom.byId.get("panel-vote-a")!.click();
    await waitUntil(() => {
      expect(startBtn.disabled).toBe(false);
      expect(dom.byId.get("panel-progress")!.textContent).toMatch(/^Trial 2 of \d+$/);
    });

    // Attempt accidental mid-run click on #panel-start -> user declines confirmation (synchronous return)
    allowOverwrite = false;
    startBtn.click();
    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(fastFetch).not.toHaveBeenCalled();
    expect(dom.byId.get("panel-progress")!.textContent).toMatch(/^Trial 2 of \d+$/);

    // Explicit confirm -> resets and starts fresh run at Trial 1
    allowOverwrite = true;
    startBtn.click();
    await waitUntil(() => {
      expect(startBtn.getAttribute("aria-busy")).toBeNull();
      expect(dom.byId.get("panel-progress")!.textContent).toMatch(/^Trial 1 of \d+$/);
    });
    expect(confirmSpy).toHaveBeenCalledTimes(2);
    expect(fastFetch).toHaveBeenCalledTimes(1);

    // Browser window.confirm fallback (when host.confirmOverwriteRun is omitted)
    const windowConfirmSpy = vi.fn(() => false);
    vi.stubGlobal("window", { confirm: windowConfirmSpy });
    bindPanel(createHost());
    selectSingleSong(dom.byId);
    startBtn.click();
    await waitUntil(() => {
      expect(startBtn.getAttribute("aria-busy")).toBeNull();
      expect(dom.byId.get("panel-vote-b")!.disabled).toBe(false);
    });
    dom.byId.get("panel-vote-b")!.click();
    await waitUntil(() => {
      expect(startBtn.disabled).toBe(false);
      expect(dom.byId.get("panel-progress")!.textContent).toMatch(/^Trial 2 of \d+$/);
    });

    startBtn.click();
    expect(windowConfirmSpy).toHaveBeenCalledTimes(1);
    expect(dom.byId.get("panel-progress")!.textContent).toMatch(/^Trial 2 of \d+$/);
  });

  it("HW-03: enforces configurable ollamaChatTimeoutMs ceiling on #panel-start realizeEngine /api/chat stall", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    let chatCalls = 0;

    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.endsWith("/api/tags")) {
          return Promise.resolve(
            new Response(JSON.stringify({ models: [{ name: "qwen2.5:7b" }] }), { status: 200 }),
          );
        }
        chatCalls += 1;
        return new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener(
            "abort",
            () => reject(new DOMException("Aborted", "AbortError")),
            { once: true },
          );
        });
      }),
    );

    const startBtn = dom.byId.get("panel-start")!;
    bindPanel(createHost({ ollamaChatTimeoutMs: 5_000 }));
    selectSingleSong(dom.byId);
    // Try seeds until Trial 1 exercises realizeEngine (/api/chat)
    for (const candidateSeed of [1, 2, 3, 4, 5, 6, 8, 9]) {
      dom.byId.get("panel-seed-value")!.value = String(candidateSeed);
      startBtn.click();
      await waitUntil(() => {
        expect(chatCalls > 0 || startBtn.getAttribute("aria-busy") === null).toBe(true);
      });
      if (chatCalls > 0) break;
      bindPanel(createHost({ ollamaChatTimeoutMs: 5_000 }));
      selectSingleSong(dom.byId);
    }
    expect(chatCalls).toBe(1);
    expect(startBtn.disabled).toBe(true);
    expect(dom.byId.get("panel-cancel")!.hidden).toBe(false);

    await vi.advanceTimersByTimeAsync(5_000);
    await waitUntil(() => {
      expect(startBtn.getAttribute("aria-busy")).toBeNull();
    });

    expect(chatCalls).toBe(1);
    expect(startBtn.disabled).toBe(false);
    expect(dom.byId.get("panel-cancel")!.hidden).toBe(true);
    expect(dom.byId.get("panel-status")!.className).toBe("panel-banner failed");
    expect(dom.byId.get("panel-status")!.textContent).toBe(
      "Local Ollama request timed out after 5s — check ollama ps or model load.",
    );
  });

  it("HW-05: catches [data-drill] ('Hear a voicing') realize and offline-render failures cleanly with zero unhandled rejections", async () => {
    const unhandled: unknown[] = [];
    const proc = (
      globalThis as unknown as {
        process?: {
          on(ev: string, fn: (reason: unknown) => void): void;
          off(ev: string, fn: (reason: unknown) => void): void;
        };
      }
    ).process;
    const onUnhandled = (reason: unknown) => {
      unhandled.push(reason);
    };
    proc?.on("unhandledRejection", onUnhandled);

    try {
      // Complete a 1-song local-model run so [data-drill] buttons are dynamically injected into #panel-llm-view
      vi.stubGlobal(
        "fetch",
        vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
          const url = String(input);
          if (url.endsWith("/api/tags")) {
            return new Response(
              JSON.stringify({ models: [{ name: "qwen2.5:7b" }, { name: "mistral:7b" }] }),
              { status: 200 },
            );
          }
          const body = JSON.parse(String(init?.body ?? "{}")) as { model?: string };
          const content =
            body.model === "qwen2.5:7b"
              ? eightMeasureEngineReply()
              : JSON.stringify({ best: 1, worst: 2 });
          return new Response(JSON.stringify({ message: { content } }), { status: 200 });
        }),
      );

      let shouldFailRender = false;
      bindPanel(
        createHost({
          renderClip: async () => {
            if (shouldFailRender) {
              throw new Error("offline synth produced no output node");
            }
            return fakeClipRender();
          },
        }),
      );
      selectSingleSong(dom.byId);
      const llmStartBtn = dom.byId.get("panel-llm-start")!;
      dom.byId.get("panel-sub-llm")!.click();
      await waitUntil(() => {
        expect(dom.byId.get("panel-llm-judges")!.innerHTML).toContain("mistral:7b");
        expect(llmStartBtn.disabled).toBe(false);
      });

      llmStartBtn.click();
      await waitUntil(() => {
        expect(llmStartBtn.getAttribute("aria-busy")).toBeNull();
        expect(dom.byId.get("panel-llm-view")!.querySelectorAll("[data-drill]").length).toBeGreaterThanOrEqual(4);
      });

      const drillBtns = dom.byId.get("panel-llm-view")!.querySelectorAll("[data-drill]");
      expect(drillBtns.length).toBeGreaterThanOrEqual(4);

      // Case A: Offline render failure on [data-drill] click
      shouldFailRender = true;
      const floorBtn = drillBtns.find((b) => b.dataset.drillSys === "floor")!;
      floorBtn.click();
      expect(floorBtn.disabled).toBe(true);
      expect(floorBtn.getAttribute("aria-busy")).toBe("true");
      await waitUntil(() => {
        expect(floorBtn.getAttribute("aria-busy")).toBeNull();
      });

      expect(floorBtn.disabled).toBe(false);
      expect(dom.byId.get("panel-status")!.className).toBe("panel-banner failed");
      expect(dom.byId.get("panel-status")!.textContent).toContain("Could not render");
      expect(dom.byId.get("panel-status")!.textContent).toContain("offline synth produced no output node");

      // Case B: Re-bind from stored history (uncached realizations) and fail Ollama /api/chat HTTP 500 on engine [data-drill]
      shouldFailRender = false;
      expect(memStorage.map.get(PANEL_RUNS_STORAGE_KEY)).toBeTruthy();

      vi.stubGlobal(
        "fetch",
        vi.fn(async (input: RequestInfo | URL) => {
          const url = String(input);
          if (url.endsWith("/api/tags")) {
            return new Response(JSON.stringify({ models: [{ name: "qwen2.5:7b" }] }), { status: 200 });
          }
          return new Response("Internal Server Error", { status: 500 });
        }),
      );

      bindPanel(createHost());
      const histBtns = dom.byId.get("panel-history")!.querySelectorAll("[data-hist]");
      expect(histBtns.length).toBe(1);
      histBtns[0]!.click();
      await waitUntil(() => {
        expect(dom.byId.get("panel-systems")!.innerHTML).toContain("engine");
      });

      const engineBtn = dom.byId
        .get("panel-llm-view")!
        .querySelectorAll("[data-drill]")
        .find((b) => b.dataset.drillSys === "engine")!;
      expect(engineBtn).toBeDefined();

      engineBtn.click();
      await waitUntil(() => {
        expect(engineBtn.getAttribute("aria-busy")).toBeNull();
      });

      expect(engineBtn.disabled).toBe(false);
      expect(dom.byId.get("panel-status")!.className).toBe("panel-banner failed");
      expect(dom.byId.get("panel-status")!.textContent).toContain(
        "the engine system did not return a usable voicing",
      );
      expect(unhandled).toHaveLength(0);
    } finally {
      proc?.off("unhandledRejection", onUnhandled);
    }
  });
});
