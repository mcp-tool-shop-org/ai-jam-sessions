# OpenSSF Best Practices (#17728) — Silver Evidence & Justification Matrix

This document collects the stable public URLs and technical justifications submitted on **2026-12-11** for **AI Jam Sessions** ([project #17728](https://www.bestpractices.dev/projects/17728)) — currently certified **Passing (100%)** and **80% Silver (`180%` tiered)** on the OpenSSF Best Practices Badge Program.

## 1. Test Invocation (`test_invocation` — Clears Active URL Warning)

- **Status:** Met
- **Public URLs:**
  - `https://github.com/mcp-tool-shop-org/ai-jam-sessions#testing`
  - `https://mcp-tool-shop-org.github.io/ai-jam-sessions/handbook/getting-started/#testing`
- **Details:** Standard package-manager invocations (`pnpm test`, `pnpm test:coverage`, `pnpm smoke`, `pnpm verify`, and `pnpm --dir apps/cockpit test`) execute 4,590+ Vitest unit, integration, dataset provenance, and seeded `fast-check` property fuzz tests (`src/parsers.fuzz.test.ts`), enforced on every pull request and push via `.github/workflows/ci.yml`.

## 2. Automated Test Coverage (`test_statement_coverage80`, `test_branch_coverage80`)

- **Status:** Met
- **Evidence:** `vitest.config.ts` enforces local V8 coverage floors of **90% statements, 92% lines, 93% functions, and 80% branches** (measured >94% lines / >82.8% branches), backed by tokenless OIDC Codecov blocking gates (`codecov.yml`, 90% project and patch target).

## 3. Cryptography & Transport Security (`crypto_used_network`, `crypto_tls12`, `crypto_certificate_verification`)

- **Status:** N/A for default MCP/CLI runtime; Met for opt-in source fetching
- **Justification:**
  - The core MCP server (`ai-jam-sessions-mcp`) and CLI (`ai-jam-sessions`) operate exclusively over local `stdio` IPC with **zero network listeners, zero network egress, and zero telemetry**.
  - When a user explicitly invokes `ai-jam-sessions library fetch --accept-source-terms`, downloads use Node.js 22+ built-in `fetch` (OpenSSL 3 / TLS 1.2+ with full certificate verification where HTTPS is supported by upstream archives) and enforce **fail-closed SHA-256 content verification** (`src/songs/fetch.ts`, `src/songs/provenance.ts`) against the audited hash recorded in each song's `provenance` block before writing any bytes to disk.

## 4. Web & Static Surface Hardening (`hardened_site`)

- **Status:** Met
- **Evidence:**
  - `apps/cockpit/index.html` and `site/astro.config.mjs` ship explicit `Content-Security-Policy` headers restricting script execution, disallowing plugins (`object-src 'none'`), locking `base-uri 'self'`, and bounding `connect-src` to `'self'` (plus optional local `127.0.0.1:11434` Ollama judge probing in Cockpit Panel mode).
  - Deployed via GitHub Pages HTTPS (`https://mcp-tool-shop-org.github.io/ai-jam-sessions/`).

## 5. Supply-Chain, Static Analysis & Vulnerability Management

- **Commit-pinned workflows & Scorecards:** Every GitHub Actions workflow pins third-party actions to full 40-character commit SHAs with `permissions: contents: read` (or `permissions: {}`) and `persist-credentials: false`. Weekly OpenSSF Scorecard SARIF analysis runs in `.github/workflows/scorecard.yml`, alongside CodeQL (`actions`, `javascript-typescript`, `python`).
- **Subtree dependency auditing:** `.github/workflows/ci.yml` (`dep-audit`) enforces zero `high` or `critical` advisories across all three Node lockfiles (`pnpm-lock.yaml`, `apps/cockpit/pnpm-lock.yaml`, `site/package-lock.json`), and `.github/dependabot.yml` covers `/`, `/apps/cockpit`, `/site`, and `github-actions`.
- **Signed & immutable releases:** `.github/workflows/release.yml` publishes to npm using Node 24 OIDC Trusted Publishing (`npm publish --provenance`) and immutable draft-then-publish GitHub Releases.

## 6. Governance, Licensing & Architecture Documentation (`bus_factor`, `documentation_architecture`, `license_per_file`)

- **License & DCO/Contribution policy:** MIT License (`LICENSE`) for all source code; CC-BY-SA-3.0-DE (`datasets/*/LICENSE-DATASET.md`) for public datasets with byte-level provenance verification (`src/dataset/derived-content.test.ts`); contribution and security disclosure policies in `CONTRIBUTING.md` and `SECURITY.md`.
- **Architecture map:** Machine-verified architecture boundaries live in `atlas/` (checked on every CI push via `@dogfood-lab/atlas@1.28.0 check`) alongside the 15-chapter public handbook (`site/src/content/docs/handbook/`).
