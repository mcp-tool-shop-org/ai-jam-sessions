import { describe, expect, it } from "vitest";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkRepoPluginManifests, validatePluginManifests } from "./verify-plugin-manifests.js";

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

describe("verify-plugin-manifests", () => {
  it("passes on the live repository manifests", () => {
    const res = checkRepoPluginManifests(REPO_ROOT);
    expect(res.ok).toBe(true);
    expect(res.errors).toEqual([]);
    expect(res.version).toMatch(/^\d+\.\d+\.\d+/);
  });

  it("accepts matching versions in both array and object marketplace plugin schemas", () => {
    expect(
      validatePluginManifests({
        pkg: { version: "2.10.4" },
        plugin: { version: "2.10.4" },
        marketplace: { plugins: [{ name: "ai-jam-sessions", version: "2.10.4" }] },
      }),
    ).toEqual({ ok: true, version: "2.10.4", errors: [] });

    expect(
      validatePluginManifests({
        pkg: { version: "2.10.4" },
        plugin: { version: "2.10.4" },
        marketplace: { plugins: { name: "ai-jam-sessions", version: "2.10.4" } },
      }),
    ).toEqual({ ok: true, version: "2.10.4", errors: [] });
  });

  it("flags version drift across plugin.json and marketplace.json", () => {
    const res = validatePluginManifests({
      pkg: { version: "2.10.4" },
      plugin: { version: "2.10.3" },
      marketplace: { plugins: [{ version: "2.10.2" }] },
    });
    expect(res.ok).toBe(false);
    expect(res.errors).toEqual([
      "plugin.json version (2.10.3) != package.json version (2.10.4)",
      "marketplace.json plugins[0].version (2.10.2) != package.json version (2.10.4)",
    ]);
  });

  it("handles missing package version or malformed marketplace structures cleanly", () => {
    expect(
      validatePluginManifests({ pkg: {}, plugin: { version: "1.0.0" }, marketplace: {} }),
    ).toEqual({
      ok: false,
      version: null,
      errors: ["package.json is missing a valid string version"],
    });

    expect(
      validatePluginManifests({ pkg: { version: "1.0.0" }, plugin: null, marketplace: { plugins: [] } }).ok,
    ).toBe(false);

    expect(
      validatePluginManifests({ pkg: { version: "1.0.0" }, plugin: { version: "1.0.0" }, marketplace: null }).ok,
    ).toBe(false);

    expect(
      validatePluginManifests({ pkg: { version: "1.0.0" }, plugin: { version: "1.0.0" }, marketplace: {} }).ok,
    ).toBe(false);
  });
});
