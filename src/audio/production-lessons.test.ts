import { describe, expect, it } from "vitest";
import {
  PRODUCTION_LESSONS,
  formatProductionLessonsBrief,
  queryProductionLessons,
} from "./production-lessons.js";

describe("production-lessons — exported dogfood-jazz-sessions & dogfood-vocals catalog", () => {
  it("exports proven and falsified empirical lessons from both companion labs", () => {
    const jazz = queryProductionLessons({ source: "dogfood-jazz-sessions" });
    const vocals = queryProductionLessons({ source: "dogfood-vocals" });
    expect(jazz.length).toBeGreaterThanOrEqual(12);
    expect(vocals.length).toBeGreaterThanOrEqual(12);
    expect(jazz.length + vocals.length).toBe(PRODUCTION_LESSONS.length);

    // Every lesson has non-empty unique id, actionable rule, evidence, and tags
    const ids = new Set(PRODUCTION_LESSONS.map((l) => l.id));
    expect(ids.size).toBe(PRODUCTION_LESSONS.length);
    for (const l of PRODUCTION_LESSONS) {
      expect(l.actionableRule.length).toBeGreaterThan(20);
      expect(l.evidence.length).toBeGreaterThan(10);
      expect(l.tags.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("filters accurately by domain, status, tag, and free-text search", () => {
    const horns = queryProductionLessons({ domain: "two-horn-frontline" });
    expect(horns.some((l) => l.id === "JAZZ-002")).toBe(true);

    const falsified = queryProductionLessons({ status: "FALSIFIED" });
    expect(falsified.map((l) => l.id)).toContain("PAT-003");
    expect(falsified.map((l) => l.id)).toContain("PAT-004");

    const pat045 = queryProductionLessons({ tag: "pat-045" });
    expect(pat045.map((l) => l.id)).toEqual(["PAT-045"]);

    const amberSearch = queryProductionLessons({ search: "Amber on the Ledger" });
    expect(amberSearch.some((l) => l.id === "JAZZ-002")).toBe(true);
    expect(amberSearch.some((l) => l.id === "JAZZ-012")).toBe(true);

    expect(queryProductionLessons({ search: "nonexistent-xyz-term" })).toEqual([]);
  });

  it("formats markdown briefs cleanly for matched and empty queries", () => {
    const brief = formatProductionLessonsBrief(queryProductionLessons({ tag: "pat-045" }));
    expect(brief).toContain("PAT-045");
    expect(brief).toContain("1.35 s");
    expect(brief).toContain("PROVEN");

    const empty = formatProductionLessonsBrief([]);
    expect(empty).toContain("No production lessons matched");
  });
});
