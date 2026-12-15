// ─── Composition Panel (slice A) — human-audio blind A/B ──────────────────────
//
// Third header mode. No LLM-judge UI. Every clip is pre-rendered through the
// roll's voice path (panel-clip.ts) and loudness-matched before a trial starts.

import {
  DEFAULT_PANEL_SONGS,
  getPanelSong,
} from "../../../src/compose/human-audio-catalog.js";
import {
  ENGINE_UNAVAILABLE_MESSAGE,
  HUMAN_AUDIO_SYSTEMS,
  PANEL_RUNS_STORAGE_KEY,
  buildTrialList,
  detectSystems,
  emptyRunRecord,
  isFloorTrialPair,
  listenerCountLabel,
  parseEngineSpecArray,
  probeLocalModel,
  scoreHumanAudio,
  type EngineProbe,
  type HumanAudioRunRecord,
  type HumanAudioSystemId,
  type PairwiseVoteInput,
} from "../../../src/compose/human-audio-panel.js";
import {
  NO_ELIGIBLE_JUDGES_MESSAGE,
  comparePanelRankings,
  deserializeAllPanelRuns,
  eligibleJudges,
  emptyLlmRunRecord,
  isHumanAudioRun,
  isLlmRun,
  parseJudgeReply,
  parseOllamaTagNames,
  rankingChartModel,
  serializeAllPanelRuns,
  type JudgeSeat,
  type LlmPanelRunRecord,
  type PanelStoredRun,
} from "../../../src/compose/llm-panel.js";
import { aggregatePanel, interpretPanel, renderVoicingText, makeRng, shuffledOrder } from "../../../src/compose/bws.js";
import { buildJudgePrompt } from "../../../src/compose/bws-judge-text.js";
import { nearestToneRealization, rootPositionRealization, type ChordProgression } from "../../../src/compose/realize.js";
import { refineRealization } from "../../../src/compose/refine.js";
import { renderSpecRealization } from "../../../src/compose/voicing-spec.js";
import type { Realization } from "../../../src/compose/types.js";
import {
  clipLengthSec,
  clipNotesFor,
  createClipPlayer,
  matchPair,
  renderClipOffline,
  type ClipPlayer,
  type ClipRender,
} from "./panel-clip.js";
import { samplerHandlesVoice } from "./salamander-logic.js";
import {
  SESSION_SAVE_BLOCKED_MESSAGE,
  storageSaveFailureStatus,
  writeStorageItem,
} from "./platform-status.js";
import type { SamplerPack } from "./salamander-sampler.js";
import type { Synth, VoiceId } from "./synth.js";

export type CockpitUiMode = "instrument" | "vocal" | "panel";

export const DEFAULT_OLLAMA_CHAT_TIMEOUT_MS = 45_000;
export const RUN_CANCELLED_MESSAGE = "Run cancelled.";
export const OVERWRITE_RUN_CONFIRM_MESSAGE =
  "A human-audio run is still in progress. Start a new run and discard the unfinished trial progress?";

export function ollamaTimeoutMessage(timeoutMs = DEFAULT_OLLAMA_CHAT_TIMEOUT_MS): string {
  const secs = Math.max(1, Math.round(timeoutMs / 1000));
  return `Local Ollama request timed out after ${secs}s — check ollama ps or model load.`;
}

class RunCancelledError extends Error {
  constructor() {
    super(RUN_CANCELLED_MESSAGE);
    this.name = "RunCancelledError";
  }
}

class OllamaTimeoutError extends Error {
  readonly timeoutMs: number;
  constructor(timeoutMs: number) {
    super(ollamaTimeoutMessage(timeoutMs));
    this.name = "OllamaTimeoutError";
    this.timeoutMs = timeoutMs;
  }
}

export interface PanelHost {
  getSynth(): Synth;
  getSamplerPack(): SamplerPack | null;
  samplerReady(): boolean;
  ensureAudio(): Promise<AudioContext>;
  voiceId(): VoiceId;
  /** Per-request timeout ceiling (ms) for local Ollama /api/chat calls (default 45_000). */
  ollamaChatTimeoutMs?: number;
  /** Confirmation guard before overwriting an in-progress human A/B trial run (defaults to window.confirm). */
  confirmOverwriteRun?: (message: string) => boolean;
  /** Optional offline clip renderer override (defaults to renderClipOffline). */
  renderClip?: typeof renderClipOffline;
}

const $ = (id: string) => document.getElementById(id)!;

let host: PanelHost;
let run: HumanAudioRunRecord | null = null;
let trialIndex = 0;
let player: ClipPlayer | null = null;
let audition: "A" | "B" | "ref" | null = null;
let playhead = 0;
let pair: { a: ClipRender; b: ClipRender; ref: ClipRender; gainA: number; gainB: number } | null = null;
let realizations = new Map<string, Realization>();
let engineProbe: EngineProbe = { reachable: false, reason: "not probed" };
let lastScoreMode: "instrument" | "vocal" = "instrument";
let boundPanelRoot: HTMLElement | null = null;
let preparing = false;
let drilling = false;
let activeRunAbort: AbortController | null = null;
let subMode: "human" | "llm" = "human";
let llmRun: LlmPanelRunRecord | null = null;
let judgeSeats: JudgeSeat[] = [];

const ENGINE_URL = "http://127.0.0.1:11434";

function raceSignal<T>(
  promise: Promise<T>,
  signal: AbortSignal | undefined,
  onAbortError: () => Error,
): Promise<T> {
  if (!signal) return promise;
  if (signal.aborted) {
    void promise.catch(() => {});
    return Promise.reject(onAbortError());
  }
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => {
      reject(onAbortError());
    };
    signal.addEventListener("abort", onAbort, { once: true });
    promise.then(
      (val) => {
        signal.removeEventListener("abort", onAbort);
        resolve(val);
      },
      (err) => {
        signal.removeEventListener("abort", onAbort);
        if (signal.aborted) {
          reject(onAbortError());
        } else {
          reject(err);
        }
      },
    );
  });
}

function throwIfCancelled(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw new RunCancelledError();
  }
}

function syncCancelButton(active: boolean): void {
  const cancelBtn = document.getElementById("panel-cancel") as HTMLButtonElement | null;
  if (!cancelBtn) return;
  cancelBtn.hidden = !active;
  cancelBtn.disabled = !active;
}

function beginRunFlight(triggerBtn?: HTMLButtonElement): AbortController {
  preparing = true;
  const ctrl = new AbortController();
  activeRunAbort = ctrl;
  const startBtn = $("panel-start") as HTMLButtonElement;
  const llmStartBtn = $("panel-llm-start") as HTMLButtonElement;
  startBtn.disabled = true;
  llmStartBtn.disabled = true;
  if (triggerBtn) {
    triggerBtn.setAttribute("aria-busy", "true");
  }
  syncCancelButton(true);
  return ctrl;
}

function endRunFlight(ctrl: AbortController): void {
  if (activeRunAbort === ctrl) {
    activeRunAbort = null;
  }
  preparing = false;
  const startBtn = $("panel-start") as HTMLButtonElement;
  const llmStartBtn = $("panel-llm-start") as HTMLButtonElement;
  startBtn.disabled = false;
  startBtn.removeAttribute("aria-busy");
  llmStartBtn.disabled = judgeSeats.length === 0;
  llmStartBtn.removeAttribute("aria-busy");
  syncCancelButton(false);
}

export function cancelActiveRun(): void {
  if (!preparing || !activeRunAbort) return;
  activeRunAbort.abort(new RunCancelledError());
}

function confirmOverwriteActiveRun(): boolean {
  if (!run || run.votes.length === 0 || trialIndex >= run.trials.length) {
    return true;
  }
  const confirmFn =
    host?.confirmOverwriteRun ??
    (typeof window !== "undefined" && typeof window.confirm === "function"
      ? (msg: string) => window.confirm(msg)
      : undefined);
  return confirmFn ? confirmFn(OVERWRITE_RUN_CONFIRM_MESSAGE) : true;
}

async function fetchOllamaChatJson<T>(body: unknown, runSignal?: AbortSignal): Promise<T | null> {
  throwIfCancelled(runSignal);
  const timeoutMs = host?.ollamaChatTimeoutMs ?? DEFAULT_OLLAMA_CHAT_TIMEOUT_MS;
  const reqCtrl = new AbortController();
  let timedOut = false;
  let cancelled = false;

  const abortError = (): Error =>
    cancelled || runSignal?.aborted
      ? new RunCancelledError()
      : timedOut
        ? new OllamaTimeoutError(timeoutMs)
        : new Error("Ollama request aborted");

  const onRunAbort = () => {
    cancelled = true;
    reqCtrl.abort(new RunCancelledError());
  };
  runSignal?.addEventListener("abort", onRunAbort, { once: true });

  const timer = setTimeout(() => {
    timedOut = true;
    reqCtrl.abort(new OllamaTimeoutError(timeoutMs));
  }, timeoutMs);

  try {
    const res = await raceSignal(
      fetch(`${ENGINE_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: reqCtrl.signal,
      }),
      reqCtrl.signal,
      abortError,
    );
    if (!res.ok) return null;
    return await raceSignal(res.json() as Promise<T>, reqCtrl.signal, abortError);
  } catch (err) {
    if (cancelled || runSignal?.aborted) {
      throw new RunCancelledError();
    }
    if (timedOut) {
      throw new OllamaTimeoutError(timeoutMs);
    }
    throw err;
  } finally {
    clearTimeout(timer);
    runSignal?.removeEventListener("abort", onRunAbort);
  }
}

export function getLastScoreMode(): "instrument" | "vocal" {
  return lastScoreMode;
}

export function rememberScoreMode(m: "instrument" | "vocal"): void {
  lastScoreMode = m;
}

export function bindPanel(h: PanelHost): void {
  host = h;
  run = null;
  trialIndex = 0;
  player = null;
  audition = null;
  playhead = 0;
  pair = null;
  realizations = new Map();
  engineProbe = { reachable: false, reason: "not probed" };
  preparing = false;
  drilling = false;
  activeRunAbort = null;
  subMode = "human";
  llmRun = null;
  judgeSeats = [];
  const root = $("panel-view");
  if (boundPanelRoot !== root) {
    boundPanelRoot = root;
    $("panel-start").addEventListener("click", () => { void startRun(); });
    $("panel-export").addEventListener("click", exportRun);
    const cancelBtn = document.getElementById("panel-cancel") as HTMLButtonElement | null;
    cancelBtn?.addEventListener("click", cancelActiveRun);
    $("panel-ref").addEventListener("click", () => { void playSide("ref"); });
    $("panel-a").addEventListener("click", () => { void playSide("A"); });
    $("panel-b").addEventListener("click", () => { void playSide("B"); });
    $("panel-play").addEventListener("click", () => { void togglePlay(); });
    $("panel-stop").addEventListener("click", stopPlayback);
    $("panel-restart").addEventListener("click", () => { void restartClip(); });
    $("panel-vote-a").addEventListener("click", () => vote("A"));
    $("panel-vote-b").addEventListener("click", () => vote("B"));
    $("panel-seed").addEventListener("click", rerollSeed);
    $("panel-sub-human").addEventListener("click", () => setSubMode("human"));
    $("panel-sub-llm").addEventListener("click", () => setSubMode("llm"));
    $("panel-llm-start").addEventListener("click", () => { void startLlmRun(); });
    $("panel-llm-export").addEventListener("click", exportLlmRun);
    $("panel-cmp-go").addEventListener("click", renderCompare);
    $("panel-llm-view").addEventListener("click", (e) => {
      const target = e.target as HTMLElement | null;
      const btn = target?.closest<HTMLButtonElement>("[data-drill]");
      if (btn && !btn.disabled) {
        void playDrillDown(btn.dataset.drillSong ?? "", btn.dataset.drillSys ?? "", btn);
      }
    });
  }
  syncCancelButton(false);
  ($("panel-seed-value") as HTMLInputElement).value = String((Math.random() * 1e9) | 0);
  renderConfigRail();
  renderHistory();
}

export function enterPanelMode(): void {
  document.body.classList.add("panel-mode");
  document.body.classList.remove("vocal-mode");
  $("mode-panel").classList.add("active");
  $("mode-instrument").classList.remove("active");
  $("mode-vocal").classList.remove("active");
  $("mode-panel").setAttribute("aria-pressed", "true");
  $("mode-instrument").setAttribute("aria-pressed", "false");
  $("mode-vocal").setAttribute("aria-pressed", "false");
  renderConfigRail();
  renderTrial();
  renderOutcome();
  renderHistory();
  void refreshJudgeRoster();
}

export function leavePanelMode(): void {
  document.body.classList.remove("panel-mode");
  $("mode-panel").classList.remove("active");
  $("mode-panel").setAttribute("aria-pressed", "false");
  stopPlayback();
}

/** @returns true when the event was handled (caller should preventDefault). */
export function handlePanelKey(e: KeyboardEvent): boolean {
  if (e.ctrlKey || e.metaKey || e.altKey) return false;
  if (preparing && e.key === "Escape") {
    cancelActiveRun();
    return true;
  }
  if (subMode === "llm") {
    if (e.key === "Escape") { stopPlayback(); return true; }
    return false;
  }
  if (e.code === "Digit1" || e.key === "1") { void playSide("A"); return true; }
  if (e.code === "Digit2" || e.key === "2") { void playSide("B"); return true; }
  if (e.code === "Space" || e.key === " ") { void togglePlay(); return true; }
  if (e.key === "Escape") { stopPlayback(); return true; }
  if (e.key === "Enter" && (audition === "A" || audition === "B")) { vote(audition); return true; }
  if (e.key.toLowerCase() === "r") { void playSide("ref"); return true; }
  return false;
}

function loadAllRuns(): PanelStoredRun[] {
  try {
    const raw = localStorage.getItem(PANEL_RUNS_STORAGE_KEY);
    return raw ? deserializeAllPanelRuns(raw) : [];
  } catch {
    return [];
  }
}

function saveStoredRun(rec: PanelStoredRun): boolean {
  let json: string;
  try {
    const prev = loadAllRuns().filter((r) => r.createdAt !== rec.createdAt);
    json = serializeAllPanelRuns([rec, ...prev].slice(0, 20));
  } catch {
    return false;
  }
  const ok = writeStorageItem((k, v) => localStorage.setItem(k, v), PANEL_RUNS_STORAGE_KEY, json);
  if (ok) renderHistory();
  return ok;
}

function saveCurrentRun(): boolean {
  return run ? saveStoredRun(run) : true;
}

function surfaceSaveFailure(saved: boolean): void {
  const warning = storageSaveFailureStatus(saved);
  if (!warning) return;
  const current = $("panel-status").textContent?.trim() ?? "";
  const combined = current && !current.includes(SESSION_SAVE_BLOCKED_MESSAGE)
    ? `${current} ${warning}`
    : warning;
  setStatus(combined, "failed");
}

function selectedSongIds(): string[] {
  const boxes = document.querySelectorAll<HTMLInputElement>("#panel-songs input[type=checkbox]");
  const ids = [...boxes].filter((b) => b.checked).map((b) => b.value);
  return ids.length > 0 ? ids : DEFAULT_PANEL_SONGS.map((s) => s.id);
}

function rerollSeed(): void {
  ($("panel-seed-value") as HTMLInputElement).value = String((Math.random() * 1e9) | 0);
}

function renderConfigRail(): void {
  const list = $("panel-songs");
  if (!list.dataset.ready) {
    list.innerHTML = DEFAULT_PANEL_SONGS.map((s) => (
      `<label class="panel-song" title="${s.title}"><input type="checkbox" value="${s.id}" checked> ` +
      `<span>${s.title}</span><em>${s.genre} · ${s.key}</em></label>`
    )).join("");
    list.dataset.ready = "1";
  }
  const systems = detectSystems(engineProbe.reachable);
  $("panel-systems").innerHTML = systems.map((id) => `<span class="panel-chip" title="${id}">${id}</span>`).join("")
    + (engineProbe.reachable ? "" : `<p class="panel-banner failed">${ENGINE_UNAVAILABLE_MESSAGE}. Start Ollama locally and open Panel again.</p>`);
  if (engineProbe.corsBlocked) {
    $("panel-systems").innerHTML += `<p class="panel-banner failed">This origin cannot reach the local model (CORS). Start Ollama, or run the cockpit from a same-origin page.</p>`;
  }
  $("panel-n-label").textContent = listenerCountLabel(countIndependentListeners());
}

function countIndependentListeners(): number {
  // One browser profile is one seat. Run count is NOT listener count — three
  // runs by one person are still one listener. The ≥3-independent robust
  // claim only materializes when separately exported runs from different
  // listeners are aggregated outside this cockpit.
  return 1;
}

async function startRun(): Promise<void> {
  if (preparing) return;
  if (!confirmOverwriteActiveRun()) return;
  const prevRun = run;
  const prevTrialIndex = trialIndex;
  const prevPair = pair;
  const prevRealizations = realizations;
  const ctrl = beginRunFlight($("panel-start") as HTMLButtonElement);
  try {
    setStatus("Probing the local model and building trials…", "loading");
    engineProbe = await raceSignal(
      probeLocalModel(fetch),
      ctrl.signal,
      () => new RunCancelledError(),
    );
    throwIfCancelled(ctrl.signal);
    const systems = detectSystems(engineProbe.reachable);
    const seed = Number(($("panel-seed-value") as HTMLInputElement).value) >>> 0;
    const songIds = selectedSongIds();
    const trials = buildTrialList({ songIds, systems, seed });
    run = emptyRunRecord({
      seed,
      createdAt: new Date().toISOString(),
      songIds,
      systems,
      engineTag: engineProbe.reachable ? "reachable" : "unavailable",
      engineProbe,
      trials,
    });
    trialIndex = 0;
    realizations = new Map();
    renderConfigRail();
    await prepareCurrentTrial(ctrl.signal);
    throwIfCancelled(ctrl.signal);
    const saved = saveCurrentRun();
    surfaceSaveFailure(saved);
  } catch (err) {
    if (err instanceof RunCancelledError) {
      run = prevRun;
      trialIndex = prevTrialIndex;
      pair = prevPair;
      realizations = prevRealizations;
      renderTrial();
      renderOutcome();
      setStatus(RUN_CANCELLED_MESSAGE, "failed");
    } else if (err instanceof OllamaTimeoutError) {
      pair = null;
      renderTrial();
      setStatus(err.message, "failed");
    } else {
      pair = null;
      renderTrial();
      setStatus(`Run halted: ${err instanceof Error ? err.message : String(err)}. Start a new run.`, "failed");
    }
  } finally {
    endRunFlight(ctrl);
  }
}

async function realize(songId: string, system: HumanAudioSystemId, runSignal?: AbortSignal): Promise<Realization> {
  throwIfCancelled(runSignal);
  const key = `${songId}:${system}`;
  const hit = realizations.get(key);
  if (hit) return hit;
  const song = getPanelSong(songId);
  if (!song) throw new Error(`unknown song ${songId}`);
  const progression: ChordProgression = { key: song.key, chords: song.chords };
  let real: Realization;
  if (system === "floor") real = rootPositionRealization(progression, 4);
  else if (system === "nearest") real = nearestToneRealization(progression, 4);
  else if (system === "refined") {
    real = refineRealization(nearestToneRealization(progression, 4), { voices: 4, style: "lead-sheet" }).realization;
  } else {
    // Never silently substitute another system for the engine — a faked
    // engine clip would poison the ranking. Failing loudly is the honest path,
    // and marking the engine unusable makes the next run's k=3 detection true.
    const engine = await realizeEngine(progression, runSignal);
    if (!engine) {
      engineProbe = { reachable: false, reason: "the local model answered but returned no usable voicing" };
      throw new Error(
        "the engine system did not return a usable voicing, so this trial cannot be presented honestly. Start a new run — it will continue without the engine system.",
      );
    }
    real = engine;
  }
  realizations.set(key, real);
  return real;
}

async function realizeEngine(progression: ChordProgression, runSignal?: AbortSignal): Promise<Realization | null> {
  if (!engineProbe.reachable) return null;
  // Ollama's format:"json" forbids a bare array, so the contract is a single
  // wrapper object the model can actually emit. One bounded retry for a flaky
  // emission — a partial or unusable answer is null, never a substitute.
  const measures = progression.chords.map((c) => c.measure);
  const user = [
    `# Voice this progression in ${progression.key} — 4 voices per chord, bass to soprano.`,
    "",
    "| Measure | Chord |",
    "|---------|-------|",
    ...progression.chords.map((c) => `| ${c.measure} | ${c.chordSymbol} |`),
    "",
    `Return ONE JSON object: {"specs": [{"measure": <n>, "degrees": [four chord-note numbers, low to high]}, ...]}`,
    `with exactly one entry for every measure in the table (measures ${Math.min(...measures)}–${Math.max(...measures)}).`,
  ].join("\n");
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const data = await fetchOllamaChatJson<{ message?: { content?: string } }>(
        {
          model: "qwen2.5:7b",
          stream: false,
          format: "json",
          messages: [
            { role: "system", content: 'You are a keyboard part-writer. Reply with ONE JSON object of the form {"specs": [{"measure": n, "degrees": [...]}, ...]} — one entry per measure, degrees are chord-tone indices low to high. No prose.' },
            { role: "user", content: user },
          ],
        },
        runSignal,
      );
      if (!data) continue;
      const specs = parseEngineSpecArray(data.message?.content ?? "");
      if (specs.length < progression.chords.length) continue;
      // The engine system is RefiningProposer(OllamaSpecRealizer): the model
      // proposes the voicing spec, then the part-at-a-time refiner repairs it
      // (the S2 finding — refine is what takes a raw proposal to valid).
      // Rendering the raw spec alone would be a weaker system than the one
      // the panel claims to rank.
      const proposed = renderSpecRealization(progression, specs, 4);
      return refineRealization(proposed, { voices: 4, style: "lead-sheet" }).realization;
    } catch (err) {
      if (err instanceof RunCancelledError || err instanceof OllamaTimeoutError) {
        throw err;
      }
      // fall through to the retry, then to null
    }
  }
  return null;
}

async function prepareCurrentTrial(runSignal?: AbortSignal): Promise<void> {
  if (!run) return;
  const trial = run.trials[trialIndex];
  if (!trial) { renderTrial(); renderOutcome(); return; }
  setStatus("Rendering the reference, A, and B through the same piano the roll plays…", "loading");
  stopPlayback();
  pair = null;
  const ctx = await raceSignal(host.ensureAudio(), runSignal, () => new RunCancelledError());
  if (!player) player = createClipPlayer(ctx, ctx.destination);
  const song = getPanelSong(trial.songId);
  if (!song) { setStatus("This song is not in the catalog. Pick another song and start again.", "failed"); return; }
  let realA: Realization;
  let realB: Realization;
  try {
    [realA, realB] = await Promise.all([
      realize(trial.songId, trial.sideA, runSignal),
      realize(trial.songId, trial.sideB, runSignal),
    ]);
  } catch (err) {
    if (err instanceof RunCancelledError || err instanceof OllamaTimeoutError) {
      throw err;
    }
    setStatus(`Could not realize a voicing (${err instanceof Error ? err.message : String(err)}). Start a new run.`, "failed");
    renderTrial();
    return;
  }
  const notesA = clipNotesFor(song.melody, realA, song.beatsPerMeasure);
  const notesB = clipNotesFor(song.melody, realB, song.beatsPerMeasure);
  const notesR = clipNotesFor(song.melody, undefined, song.beatsPerMeasure);
  // Same door selection as the roll: the sampler only ever handles the sampled
  // voice — any other selected voice must sound synth here exactly as it does
  // when playing notes in the roll (parity is the acceptance test).
  const voiceId = host.voiceId();
  const pack = samplerHandlesVoice(voiceId) && host.samplerReady() ? host.getSamplerPack() : null;
  const dur = Math.max(
    clipLengthSec(notesA, song.beatsPerMeasure, song.measures, song.bpm),
    clipLengthSec(notesB, song.beatsPerMeasure, song.measures, song.bpm),
  );
  const renderFn = host.renderClip ?? renderClipOffline;
  let a: ClipRender;
  let b: ClipRender;
  let ref: ClipRender;
  try {
    [a, b, ref] = await raceSignal(
      Promise.all([
        renderFn({ notes: notesA, durationSec: dur, bpm: song.bpm, voiceId, pack }),
        renderFn({ notes: notesB, durationSec: dur, bpm: song.bpm, voiceId, pack }),
        renderFn({ notes: notesR, durationSec: dur, bpm: song.bpm, voiceId, pack }),
      ]),
      runSignal,
      () => new RunCancelledError(),
    );
  } catch (err) {
    if (err instanceof RunCancelledError || err instanceof OllamaTimeoutError) {
      throw err;
    }
    setStatus(`Could not realize a voicing (${err instanceof Error ? err.message : String(err)}). Start a new run.`, "failed");
    renderTrial();
    return;
  }
  const match = matchPair(a, b);
  if (!match.ok) {
    setStatus(`ANDON — ${match.reason}. This trial will not play. Start a new run.`, "failed");
    renderTrial();
    return;
  }
  pair = { a, b, ref, gainA: match.gainA, gainB: match.gainB };
  run.loudness = run.loudness.filter((l) => l.trialId !== trial.id);
  run.loudness.push({
    trialId: trial.id,
    rmsA: a.rms,
    rmsB: b.rms,
    offsetDbA: match.offsetDbA,
    offsetDbB: match.offsetDbB,
    gainA: match.gainA,
    gainB: match.gainB,
    voicePath: a.voicePath,
  });
  playhead = 0;
  audition = null;
  setStatus(`Trial ${trialIndex + 1} / ${run.trials.length} — ${song.title}. Hear A and B, then pick which backing fits.`);
  renderTrial();
  renderOutcome();
}

async function playSide(side: "A" | "B" | "ref"): Promise<void> {
  if (!pair || !player) return;
  const ctx = await host.ensureAudio();
  if (ctx.state === "suspended") await ctx.resume();
  const keep = audition === side || audition === "A" || audition === "B" ? player.currentOffset() : 0;
  if (side === "ref") {
    playhead = 0;
    player.play(pair.ref.buffer, 1, 0);
  } else {
    playhead = keep;
    const buf = side === "A" ? pair.a.buffer : pair.b.buffer;
    const gain = side === "A" ? pair.gainA : pair.gainB;
    player.play(buf, gain, playhead);
  }
  audition = side;
  renderTrial();
}

async function togglePlay(): Promise<void> {
  if (!player || !pair) return;
  if (player.playing()) {
    playhead = player.pause();
    renderTrial();
    return;
  }
  await playSide(audition === "ref" ? "ref" : audition ?? "A");
}

async function restartClip(): Promise<void> {
  playhead = 0;
  if (player) player.stop();
  if (audition) await playSide(audition);
}

function stopPlayback(): void {
  playhead = 0;
  player?.stop();
  renderTrial();
}

function vote(picked: "A" | "B"): void {
  if (!run || preparing) return;
  const trial = run.trials[trialIndex];
  if (!trial || !pair) return;
  run.votes.push({
    trialId: trial.id,
    picked,
    sideA: trial.sideA,
    sideB: trial.sideB,
    at: new Date().toISOString(),
  });
  stopPlayback();
  pair = null;
  trialIndex += 1;
  if (trialIndex >= run.trials.length) {
    renderTrial();
    renderOutcome();
    setStatus(`Run complete — ${run.votes.length} votes.`);
    const saved = saveCurrentRun();
    surfaceSaveFailure(saved);
    return;
  }
  const saved = saveCurrentRun();
  surfaceSaveFailure(saved);
  void advanceAfterVote(saved);
}

async function advanceAfterVote(initialSaved: boolean): Promise<void> {
  const ctrl = beginRunFlight();
  try {
    await prepareCurrentTrial(ctrl.signal);
    throwIfCancelled(ctrl.signal);
    if (!initialSaved) {
      surfaceSaveFailure(false);
    }
  } catch (err) {
    renderTrial();
    if (err instanceof RunCancelledError) {
      setStatus(RUN_CANCELLED_MESSAGE, "failed");
    } else if (err instanceof OllamaTimeoutError) {
      setStatus(err.message, "failed");
    } else {
      setStatus(`Could not realize a voicing (${err instanceof Error ? err.message : String(err)}). Start a new run.`, "failed");
    }
  } finally {
    endRunFlight(ctrl);
  }
}

function setStatus(msg: string, kind: "info" | "loading" | "empty" | "failed" = "info"): void {
  const el = $("panel-status");
  el.textContent = msg;
  el.className = kind === "info" ? "" : `panel-banner ${kind}`;
}

function renderTrial(): void {
  if (!run) {
    $("panel-trial").hidden = true;
    return;
  }
  $("panel-trial").hidden = false;
  const trial = run.trials[trialIndex];
  $("panel-progress").textContent = trial
    ? `Trial ${trialIndex + 1} of ${run.trials.length}`
    : `Run complete — ${run.votes.length} votes`;
  $("panel-song-name").textContent = trial ? (getPanelSong(trial.songId)?.title ?? trial.songId) : "—";
  $("panel-a").classList.toggle("active", audition === "A");
  $("panel-b").classList.toggle("active", audition === "B");
  $("panel-ref").classList.toggle("active", audition === "ref");
  $("panel-play").textContent = player?.playing() ? "Pause" : "Play";
  const ready = !!pair && !!trial;
  ($("panel-a") as HTMLButtonElement).disabled = !ready;
  ($("panel-b") as HTMLButtonElement).disabled = !ready;
  ($("panel-ref") as HTMLButtonElement).disabled = !ready;
  ($("panel-vote-a") as HTMLButtonElement).disabled = !ready;
  ($("panel-vote-b") as HTMLButtonElement).disabled = !ready;
}

function floorStats(r: HumanAudioRunRecord): { floorTrials: number; mis: number; validWins: number } {
  let floorTrials = 0;
  let mis = 0;
  let validWins = 0;
  for (const v of r.votes) {
    const t = r.trials.find((x) => x.id === v.trialId);
    if (!t || !isFloorTrialPair(t.sideA, t.sideB)) continue;
    floorTrials++;
    const picked = v.picked === "A" ? t.sideA : t.sideB;
    if (picked === "floor") mis++;
    else validWins++;
  }
  return { floorTrials, mis, validWins };
}

function renderOutcome(): void {
  const box = $("panel-outcome");
  if (!run || run.votes.length === 0) {
    box.innerHTML = `<p class="panel-banner empty">No votes yet. Start a run, then pick which backing fits the tune.</p>`;
    return;
  }
  const { floorTrials, mis, validWins } = floorStats(run);
  const votes: PairwiseVoteInput[] = run.votes.map((v) => ({
    sideA: v.sideA, sideB: v.sideB, picked: v.picked, family: "cockpit-listener",
  }));
  const out = scoreHumanAudio({
    systems: run.systems,
    votes,
    seed: run.seed,
    floorTrials,
    floorMisPicks: mis,
    remainingFloorWinsForValid: validWins,
    remainingFloorTrials: floorTrials,
    listenerCount: countIndependentListeners(),
    enginePresent: run.engineTag === "reachable",
  });
  run.outcome = out;
  const tone = out.uninterpretable ? "danger" : out.provisional ? "amber" : "ok";
  const scores = out.result.scores.map((s) => (
    `<div class="panel-score">` +
    `<strong>${s.id}</strong>` +
    `<span class="mono">${s.bwsScore.toFixed(2)}  [${s.ci[0].toFixed(2)}, ${s.ci[1].toFixed(2)}]</span>` +
    `</div>`
  )).join("");
  const pairLines = Object.entries(out.pairLabels).map(([k, lab]) => `<li><span class="mono">${k}</span> — ${lab}</li>`).join("");
  const rankingLine = out.uninterpretable
    ? "Scores are shown for the record only — the floor gate failed, so this is not a system ranking."
    : `Ranking (best→worst): ${out.result.ranking.join(" > ") || "—"}`;
  box.innerHTML = `
    <div class="panel-verdict ${tone}">
      <h3>${out.rankingHeadline}</h3>
      ${floorGatePill(out.result.interpretable)}
      <p>${out.result.verdict}</p>
    </div>
    ${rankingChartHtml(out.result.scores)}
    <p class="panel-note">${out.nextStep}</p>
    <p class="panel-note">Listener framing: <strong>${out.listenerLabel}</strong>. ${
      out.screened ? "This listener is screened out — votes excluded from the published ranking." : ""
    }</p>
    <div class="panel-scores">${scores}</div>
    <p class="panel-note">${rankingLine}</p>
    <ul class="panel-pairs">${pairLines}</ul>
    <p class="panel-note">Scores carry bootstrap 95% confidence intervals — never a bare point estimate.</p>
  `;
}

function exportRun(): void {
  if (!run) {
    setStatus("No run to export yet. Finish at least one trial, then export.", "empty");
    return;
  }
  renderOutcome();
  const blob = new Blob([JSON.stringify(run, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `panel-run-${run.seed}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}

function setSubMode(next: "human" | "llm"): void {
  subMode = next;
  stopPlayback();
  $("panel-sub-human").classList.toggle("active", next === "human");
  $("panel-sub-llm").classList.toggle("active", next === "llm");
  $("panel-sub-human").setAttribute("aria-selected", String(next === "human"));
  $("panel-sub-llm").setAttribute("aria-selected", String(next === "llm"));
  $("panel-human-config").hidden = next !== "human";
  $("panel-llm-config").hidden = next !== "llm";
  $("panel-trial").hidden = next !== "human" || !run;
  $("panel-outcome").hidden = next !== "human";
  $("panel-llm-view").hidden = next !== "llm";
  if (next === "llm") {
    void refreshJudgeRoster();
    renderLlmView();
  } else {
    renderTrial();
    renderOutcome();
  }
}

function floorGatePill(passed: boolean): string {
  return `<span class="panel-pill ${passed ? "ok" : "danger"}">Floor gate ${passed ? "PASSED" : "FAILED"}</span>`;
}

function rankingChartHtml(scores: { id: string; bwsScore: number; ci: [number, number]; btStrength: number; best: number; worst: number; appearances: number }[]): string {
  const bars = rankingChartModel(scores);
  const rows = bars.map((b) => (
    `<div class="panel-chart-row">` +
    `<span title="${b.id}">${b.id}</span>` +
    `<div class="panel-chart-track" aria-hidden="true">` +
    `<i class="panel-chart-zero" style="left:${b.zeroPct}%"></i>` +
    `<i class="panel-chart-bar ${b.negative ? "neg" : "pos"}" style="left:${b.leftPct}%;width:${b.widthPct}%"></i>` +
    `<i class="panel-chart-wh" style="left:${Math.min(b.whiskerLoPct, b.whiskerHiPct)}%;width:${Math.max(0.5, Math.abs(b.whiskerHiPct - b.whiskerLoPct))}%"></i>` +
    `</div>` +
    `<span class="mono">${b.score.toFixed(2)}</span>` +
    `</div>`
  )).join("");
  return `<div class="panel-chart" role="img" aria-label="Bradley-Terry BWS scores from −1 to 1 with 95% confidence whiskers">${rows}</div>`;
}

async function refreshJudgeRoster(runSignal?: AbortSignal): Promise<void> {
  throwIfCancelled(runSignal);
  const empty = $("panel-llm-empty");
  const start = $("panel-llm-start") as HTMLButtonElement;
  const box = $("panel-llm-judges");
  const probe = await raceSignal(probeLocalModel(fetch), runSignal, () => new RunCancelledError());
  throwIfCancelled(runSignal);
  engineProbe = probe;
  renderConfigRail();
  if (!probe.reachable) {
    judgeSeats = [];
    box.innerHTML = "";
    empty.hidden = false;
    empty.className = "panel-banner failed";
    empty.textContent = ENGINE_UNAVAILABLE_MESSAGE + " Start Ollama locally, then open this tab again.";
    start.disabled = true;
    return;
  }
  try {
    const res = await raceSignal(
      fetch(`${ENGINE_URL}/api/tags`, runSignal ? { signal: runSignal } : undefined),
      runSignal,
      () => new RunCancelledError(),
    );
    const names = parseOllamaTagNames(await raceSignal(res.json(), runSignal, () => new RunCancelledError()));
    judgeSeats = eligibleJudges(names);
  } catch (err) {
    if (err instanceof RunCancelledError) throw err;
    judgeSeats = [];
  }
  if (judgeSeats.length === 0) {
    box.innerHTML = "";
    empty.hidden = false;
    empty.className = "panel-banner failed";
    empty.textContent = NO_ELIGIBLE_JUDGES_MESSAGE;
    start.disabled = true;
    return;
  }
  empty.hidden = true;
  start.disabled = preparing;
  box.innerHTML = judgeSeats.map((s) => `<span class="panel-chip" title="${s.model} (${s.family})">${s.model} <em>(${s.family})</em></span>`).join("");
}

async function startLlmRun(): Promise<void> {
  if (preparing) return;
  const prevLlmRun = llmRun;
  const ctrl = beginRunFlight($("panel-llm-start") as HTMLButtonElement);
  try {
    await refreshJudgeRoster(ctrl.signal);
    throwIfCancelled(ctrl.signal);
    if (judgeSeats.length === 0) {
      setStatus(NO_ELIGIBLE_JUDGES_MESSAGE, "failed");
      return;
    }
    const seed = Number(($("panel-seed-value") as HTMLInputElement).value) >>> 0;
    const songIds = selectedSongIds();
    const systems = detectSystems(engineProbe.reachable);
    llmRun = emptyLlmRunRecord({
      seed,
      createdAt: new Date().toISOString(),
      songIds,
      systems,
      engineTag: engineProbe.reachable ? "reachable" : "unavailable",
      engineProbe,
      judges: judgeSeats.map((s) => ({ ...s, status: "ok" })),
    });
    const failed = new Set<string>();
    let step = 0;
    const total = songIds.length * judgeSeats.length;
    llmRun.votesPossible = total;
    const reals: Record<string, Record<string, Awaited<ReturnType<typeof realize>>>> = {};
    for (const songId of songIds) {
      reals[songId] = {};
      for (const sys of systems) {
        throwIfCancelled(ctrl.signal);
        setStatus(`Realizing ${songId} / ${sys}…`, "loading");
        reals[songId][sys] = await realize(songId, sys, ctrl.signal);
      }
    }
    for (let si = 0; si < songIds.length; si++) {
      const songId = songIds[si];
      const song = getPanelSong(songId);
      const progression = song ? { key: song.key, chords: song.chords } : { key: "C major", chords: [] };
      for (let fi = 0; fi < judgeSeats.length; fi++) {
        throwIfCancelled(ctrl.signal);
        const seat = judgeSeats[fi];
        step++;
        setStatus(`Judging ${songId} with ${seat.model} (${step}/${total})…`, "loading");
        if (failed.has(seat.model)) {
          continue;
        }
        const order = shuffledOrder(systems.length, makeRng(1000 * (si + 1) + 31 * (fi + 1) + seed));
        const orderedIds = order.map((k) => systems[k]);
        const optionsText = orderedIds.map((id) => renderVoicingText(reals[songId][id]));
        const prompt = buildJudgePrompt(progression.key, optionsText);
        const vote = await askJudge(
          seat.model,
          prompt.system,
          prompt.user,
          seed + si * 10 + fi,
          systems.length,
          ctrl.signal,
        );
        if (!vote) {
          failed.add(seat.model);
          const rec = llmRun.judges.find((j) => j.model === seat.model);
          if (rec) {
            rec.status = "failed";
            rec.failReason = "unusable reply or unreachable — not asked again this run";
          }
          continue;
        }
        llmRun.votes.push({
          songId,
          judgeModel: seat.model,
          family: seat.family,
          options: order,
          best: vote.best,
          worst: vote.worst,
          tuple: orderedIds,
        });
        llmRun.bwsVotes.push({ options: order, best: vote.best, worst: vote.worst, family: seat.family });
        llmRun.tupleSystems.push(orderedIds);
      }
    }
    llmRun.votesCollected = llmRun.bwsVotes.length;
    const bare = systems.map((id) => HUMAN_AUDIO_SYSTEMS[id]);
    const agg = aggregatePanel(bare, llmRun.bwsVotes, llmRun.tupleSystems, { bootstrap: 200, seed });
    const engineId = systems.includes("engine") ? "engine" : "refined";
    llmRun.result = interpretPanel(agg, { floor: "floor", valid: "refined", engine: engineId });
    const saved = saveStoredRun(llmRun);
    renderLlmView();
    renderHistory();
    setStatus(`Local-model run complete — ${llmRun.votesCollected}/${llmRun.votesPossible} votes. Directional only.`);
    surfaceSaveFailure(saved);
  } catch (err) {
    if (err instanceof RunCancelledError) {
      llmRun = prevLlmRun;
      renderLlmView();
      setStatus(RUN_CANCELLED_MESSAGE, "failed");
    } else if (err instanceof OllamaTimeoutError) {
      llmRun = prevLlmRun;
      renderLlmView();
      setStatus(err.message, "failed");
    } else {
      setStatus(`Local-model run halted: ${err instanceof Error ? err.message : String(err)}. Start a new run.`, "failed");
    }
  } finally {
    endRunFlight(ctrl);
  }
}

async function askJudge(
  model: string,
  system: string,
  user: string,
  seed: number,
  k: number,
  runSignal?: AbortSignal,
): Promise<{ best: number; worst: number } | null> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const data = await fetchOllamaChatJson<{ message?: { content?: string } }>(
        {
          model,
          stream: false,
          format: "json",
          messages: [
            { role: "system", content: system },
            { role: "user", content: user },
          ],
          options: { seed: seed + attempt },
        },
        runSignal,
      );
      if (!data) continue;
      const parsed = parseJudgeReply(data.message?.content ?? "", k);
      if (parsed) return parsed;
    } catch (err) {
      if (err instanceof RunCancelledError || err instanceof OllamaTimeoutError) {
        throw err;
      }
      /* retry once */
    }
  }
  return null;
}

function renderLlmView(): void {
  const box = $("panel-llm-view");
  if (subMode !== "llm") {
    box.hidden = true;
    return;
  }
  box.hidden = false;
  if (!llmRun || !llmRun.result) {
    box.innerHTML = `<p class="panel-banner empty">No local-model run yet. Choose songs, confirm judges on the rail, then start. Eligible judges are locally installed chat models outside the qwen generator family.</p>`;
    return;
  }
  const r = llmRun.result;
  const tone = r.interpretable ? (r.verdict.startsWith("INCONCLUSIVE") ? "amber" : "ok") : "danger";
  const tiles = r.scores.map((s) => (
    `<div class="panel-score"><strong>${s.id}</strong>` +
    `<span class="mono">${s.bwsScore.toFixed(2)}  [${s.ci[0].toFixed(2)}, ${s.ci[1].toFixed(2)}]</span></div>`
  )).join("");
  const failed = llmRun.judges.filter((j) => j.status === "failed");
  const failNote = failed.length
    ? `<p class="panel-banner failed">Judges marked unusable this run: ${failed.map((j) => `${j.model} (${j.failReason ?? "failed"})`).join("; ")}. Votes they already cast stay in the record. Start a new run to retry them.</p>`
    : "";
  const drills = llmRun.songIds.map((songId) => {
    const title = getPanelSong(songId)?.title ?? songId;
    const btns = llmRun!.systems.map((sys) =>
      `<button type="button" data-drill data-drill-song="${songId}" data-drill-sys="${sys}">${title} · ${sys}</button>`,
    ).join("");
    return `<div class="panel-drill">${btns}</div>`;
  }).join("");
  box.innerHTML = `
    <div class="panel-verdict ${tone}">
      <h3>${r.verdict.split(" — ")[0]}</h3>
      ${floorGatePill(r.interpretable)}
      <p>${r.verdict}</p>
    </div>
    ${rankingChartHtml(r.scores)}
    <div class="panel-scores">${tiles}</div>
    <p class="panel-note">Ranking (best→worst): ${r.ranking.join(" > ")}</p>
    <p class="panel-note">Votes ${llmRun.votesCollected}/${llmRun.votesPossible}. Seed ${llmRun.seed}. Directional only.</p>
    ${failNote}
    <h2>Hear a voicing</h2>
    <p class="panel-note">Plays through the same piano as the roll. Nothing starts until you press a button.</p>
    ${drills}
  `;
}

async function playDrillDown(songId: string, sys: string, btn?: HTMLButtonElement): Promise<void> {
  if (drilling || preparing) return;
  const song = getPanelSong(songId);
  if (!song || !host) return;
  drilling = true;
  if (btn) {
    btn.disabled = true;
    btn.setAttribute("aria-busy", "true");
  }
  setStatus(`Rendering ${song.title} / ${sys}…`, "loading");
  try {
    const real = await realize(songId, sys as HumanAudioSystemId);
    const notes = clipNotesFor(song.melody, real, song.beatsPerMeasure);
    const ctx = await host.ensureAudio();
    if (ctx.state === "suspended") await ctx.resume();
    if (!player) player = createClipPlayer(ctx, ctx.destination);
    const pack = samplerHandlesVoice(host.voiceId()) && host.samplerReady() ? host.getSamplerPack() : null;
    const dur = clipLengthSec(notes, song.beatsPerMeasure, song.measures, song.bpm);
    const renderFn = host.renderClip ?? renderClipOffline;
    const clip = await renderFn({
      notes, durationSec: dur, bpm: song.bpm, voiceId: host.voiceId(), pack,
    });
    player.play(clip.buffer, 1, 0);
    setStatus(`Playing ${song.title} · ${sys}. Esc stops.`);
  } catch (err) {
    if (err instanceof OllamaTimeoutError) {
      setStatus(err.message, "failed");
    } else {
      const detail = err instanceof Error ? err.message : String(err);
      setStatus(`Could not render ${song.title} · ${sys}: ${detail}`, "failed");
    }
  } finally {
    drilling = false;
    if (btn) {
      btn.disabled = false;
      btn.removeAttribute("aria-busy");
    }
  }
}

function exportLlmRun(): void {
  if (!llmRun) {
    setStatus("No local-model run to export yet. Start a local-model run first.", "empty");
    return;
  }
  const blob = new Blob([JSON.stringify(llmRun, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `panel-llm-${llmRun.seed}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}

function renderHistory(): void {
  const box = $("panel-history");
  const humanSel = $("panel-cmp-human") as HTMLSelectElement;
  const llmSel = $("panel-cmp-llm") as HTMLSelectElement;
  const runs = loadAllRuns();
  if (runs.length === 0) {
    box.innerHTML = `<p class="panel-banner empty">No stored runs yet. Finish a by-ear or local-model run to see it here.</p>`;
    humanSel.innerHTML = "";
    llmSel.innerHTML = "";
    return;
  }
  box.innerHTML = runs.map((r) => {
    const kind = r.kind === "llm" ? "local-model" : "human-audio";
    const verdict = r.kind === "llm"
      ? (r.result?.verdict.split(" — ")[0] ?? "in progress")
      : (r.outcome?.rankingHeadline ?? "in progress");
    const label = `${kind} · ${r.songIds.join(", ")} · seed ${r.seed} · ${verdict}`;
    return `<button type="button" class="panel-history-item" data-hist="${r.createdAt}" title="${label}">` +
      `<span class="panel-kind">${kind}</span>${r.songIds.join(", ")} · seed ${r.seed} · ${verdict}</button>`;
  }).join("");
  box.querySelectorAll<HTMLButtonElement>("[data-hist]").forEach((btn) => {
    btn.addEventListener("click", () => openHistoryRun(btn.dataset.hist ?? ""));
  });
  const humans = runs.filter(isHumanAudioRun);
  const llms = runs.filter(isLlmRun);
  humanSel.innerHTML = humans.map((r) =>
    `<option value="${r.createdAt}">${r.createdAt.slice(0, 16)} · ${r.songIds.join(",")}</option>`,
  ).join("");
  llmSel.innerHTML = llms.map((r) =>
    `<option value="${r.createdAt}">${r.createdAt.slice(0, 16)} · ${r.songIds.join(",")}</option>`,
  ).join("");
}

function openHistoryRun(createdAt: string): void {
  const rec = loadAllRuns().find((r) => r.createdAt === createdAt);
  if (!rec) return;
  if (isHumanAudioRun(rec)) {
    run = rec;
    trialIndex = rec.votes.length;
    setSubMode("human");
    renderOutcome();
  } else {
    llmRun = rec;
    setSubMode("llm");
    renderLlmView();
  }
}

function renderCompare(): void {
  const out = $("panel-cmp-out");
  const humanId = ($("panel-cmp-human") as HTMLSelectElement).value;
  const llmId = ($("panel-cmp-llm") as HTMLSelectElement).value;
  const runs = loadAllRuns();
  const human = runs.find((r): r is HumanAudioRunRecord => isHumanAudioRun(r) && r.createdAt === humanId);
  const llm = runs.find((r): r is LlmPanelRunRecord => isLlmRun(r) && r.createdAt === llmId);
  if (!human || !llm) {
    out.innerHTML = `<p class="panel-banner empty">Need one stored human-audio run and one local-model run. Run both modes, then compare.</p>`;
    return;
  }
  const humanRanking = human.outcome?.result.ranking ?? [];
  const llmRanking = llm.result?.ranking ?? [];
  if (humanRanking.length === 0 || llmRanking.length === 0) {
    out.innerHTML = `<p class="panel-banner empty">Both runs need a ranking before they can be compared. Collect votes on the human side, or finish the local-model run.</p>`;
    return;
  }
  const cmp = comparePanelRankings({
    humanRanking,
    llmRanking,
    humanProvisional: !!human.outcome?.provisional,
    humanUninterpretable: !!human.outcome?.uninterpretable,
    humanListenerLabel: human.outcome?.listenerLabel ?? listenerCountLabel(1),
    llmVotesCollected: llm.votesCollected,
    llmVotesPossible: llm.votesPossible,
  });
  out.innerHTML = `<p class="panel-note"><strong>${cmp.headline}</strong></p><p class="panel-note">${cmp.detail}</p>`;
}
