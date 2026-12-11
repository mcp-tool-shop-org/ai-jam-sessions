// Validates version parity across root package.json,
// plugin/.claude-plugin/plugin.json, and plugin/.claude-plugin/marketplace.json.
// Supports both array and object forms for marketplace.json's `plugins` field.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export interface ManifestVersionInput {
  pkg: unknown;
  plugin: unknown;
  marketplace: unknown;
}

export interface ManifestValidationResult {
  ok: boolean;
  version: string | null;
  errors: string[];
}

function readVersionField(obj: unknown): string | null {
  if (typeof obj !== "object" || obj === null) return null;
  const v = (obj as Record<string, unknown>).version;
  return typeof v === "string" && v.trim().length > 0 ? v : null;
}

function extractMarketplaceVersions(marketplace: unknown): Array<{ label: string; version: string | null }> {
  if (typeof marketplace !== "object" || marketplace === null) {
    return [{ label: "marketplace.json", version: null }];
  }
  const plugins = (marketplace as Record<string, unknown>).plugins;
  if (Array.isArray(plugins)) {
    if (plugins.length === 0) {
      return [{ label: "marketplace.json plugins[0].version", version: null }];
    }
    return plugins.map((entry, idx) => ({
      label: `marketplace.json plugins[${idx}].version`,
      version: readVersionField(entry),
    }));
  }
  if (typeof plugins === "object" && plugins !== null) {
    return [{
      label: "marketplace.json plugins.version",
      version: readVersionField(plugins),
    }];
  }
  return [{ label: "marketplace.json plugins", version: null }];
}

export function validatePluginManifests(input: ManifestVersionInput): ManifestValidationResult {
  const pkgVersion = readVersionField(input.pkg);
  if (!pkgVersion) {
    return {
      ok: false,
      version: null,
      errors: ["package.json is missing a valid string version"],
    };
  }

  const errors: string[] = [];
  const pluginVersion = readVersionField(input.plugin);
  if (pluginVersion !== pkgVersion) {
    errors.push(`plugin.json version (${String(pluginVersion)}) != package.json version (${pkgVersion})`);
  }

  for (const mp of extractMarketplaceVersions(input.marketplace)) {
    if (mp.version !== pkgVersion) {
      errors.push(`${mp.label} (${String(mp.version)}) != package.json version (${pkgVersion})`);
    }
  }

  return {
    ok: errors.length === 0,
    version: pkgVersion,
    errors,
  };
}

export function checkRepoPluginManifests(repoRoot: string): ManifestValidationResult {
  const pkg = JSON.parse(readFileSync(join(repoRoot, "package.json"), "utf8")) as unknown;
  const plugin = JSON.parse(readFileSync(join(repoRoot, "plugin", ".claude-plugin", "plugin.json"), "utf8")) as unknown;
  const marketplace = JSON.parse(readFileSync(join(repoRoot, "plugin", ".claude-plugin", "marketplace.json"), "utf8")) as unknown;
  return validatePluginManifests({ pkg, plugin, marketplace });
}

const isDirectRun = (() => {
  const entry = process.argv[1];
  if (!entry) return false;
  return fileURLToPath(import.meta.url) === entry || entry.endsWith("verify-plugin-manifests.ts");
})();

if (isDirectRun) {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const res = checkRepoPluginManifests(root);
  if (!res.ok) {
    console.error("Plugin manifest drift detected:");
    for (const err of res.errors) {
      console.error(` - ${err}`);
    }
    process.exit(1);
  }
  console.log(`Plugin manifests match package.json version ${res.version}`);
}
