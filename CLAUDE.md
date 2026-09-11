# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Run from the repo root (npm workspaces; the only workspace is `apps/desktop`).

```bash
npm run check
```

`check` chains `validate:data` → `typecheck` → `test` → `build` and is the gate before committing.

- `npm run dev` — electron-vite dev server + Electron window (Windows: `Singapore Semiconductor Terminal.cmd` does install + dev).
- `npm run validate:data` — referential-integrity check over `data/*.json`; exits non-zero with a list of errors.
- `npm run test` — Vitest (happy-dom), covering `apps/desktop/electron/**/*.test.ts` and `apps/desktop/src/**/*.test.tsx`.
- Single test file / name: `npm test --workspace singapore-semiconductor-terminal-desktop -- src/pages/Pages.test.tsx -t 'name'`
- `npm run smoke --workspace singapore-semiconductor-terminal-desktop` — Playwright-driven Electron smoke test; requires a prior `npm run build`.

There is no generator for `data/`: the JSON files are hand-curated and are the source of truth. Edit them directly following `CURATION.md`.

## Architecture

Electron desktop app, three electron-vite bundles from `apps/desktop`:

- `electron/main.ts` — frameless window (`frame: false`, custom controls in the renderer's `TopBar`), `contextIsolation: true`, no node integration. In-app navigation is blocked (`will-navigate` prevented) and window-open requests are routed to `shell.openExternal` only for http/https.
- `electron/preload.ts` — exposes the whole `DesktopApi` on `window.api`; there is no other renderer→main path.
- `src/` — React 19 renderer. TanStack Query owns all remote state; `src/api/client.ts` declares the `window.api` global and the query keys.

`electron/shared/contract.ts` is the single source of truth shared by all three bundles (alias `@shared`, `@` → `src`). It holds every domain type, the `CHANNELS` map, `TABS`, and the `DesktopApi` interface. Adding an IPC operation means touching contract → `services/ipc.ts` handler → `preload.ts` binding, in that order.

**Envelope convention.** Every IPC call resolves to `Envelope<T>` = `{ data, meta: { source, freshness, fetchedAt }, errors[] }` (`electron/shared/envelope.ts`). Handlers never reject — failures come back as `freshness: 'failed'` with empty/partial data, and the renderer's `StatusBar` surfaces `meta`. Keep new handlers in that shape.

### Two data planes, deliberately separate

1. **Reviewed dataset** (`data/*.json`) is imported statically by `electron/services/dataset.ts` and bundled at build time — read-only, immutable at runtime, and the source of every fact in the UI. `buildSummary()` derives all dashboard counts from it (deep profiles older than 90 days count as `dueForReview`).
2. **Live RSS** (`electron/services/news.ts`) fetches feeds configured in `data/news-feeds.json` with a hand-rolled regex RSS parser, 30-min TTL, in-memory + on-disk cache under `%APPDATA%/SingaporeSemiconductorTerminal/news-cache.json`, and serves up to 24h-stale on failure. It matches articles to companies by name/alias substring, purely as discovery signals.

Live headlines must never mutate reviewed facts. Promoting a headline into the dataset is a manual curation step — see `CURATION.md`.

3. **User annotations** (`electron/services/annotations.ts`) are the only writable store: `%APPDATA%/SingaporeSemiconductorTerminal/prospects.json`, Zod-validated on read, serialized through a `writeChain` promise, persisted via temp-file + `rename`. Use the same atomic write pattern for any new store.

### Data invariants enforced by `scripts/validate-data.mjs`

IDs unique across each collection; every company/facility/round/metric carries `sourceIds` resolving into `sources.json`; every `prospectTag` needs non-empty `evidence` plus sources; floors of ≥120 companies and ≥30 deep profiles. Facilities additionally need: non-empty `categories` from the `FacilityCategory` enum, a valid `status` with a `YYYY-MM-DD` `statusAsOf` (optional `targetOperationalAt` as `YYYY`, `YYYY-MM`, or `YYYY-MM-DD`), a `coordinatePrecision`, coordinates inside Singapore's bounding box, a real address containing a six-digit Singapore postal code, the narrative fields (`siteType`, `role`, `activities`, `cleanroomEvidence`), and at least one source flagged `primary: true`. Sources must have http(s) URLs and well-formed `accessedAt`/`publishedAt` dates. Funding amounts keep their announced `currency` and are never auto-converted (`amount: null` means undisclosed).

## Conventions

- Tailwind v4, configured entirely through `@theme` tokens in `src/styles/theme.css` (dark terminal palette, `.num` for tabular figures, `.drag`/`.no-drag` for the custom title bar). No tailwind.config file — add design tokens to `@theme`.
- Shared primitives live in `src/components/ui.tsx` (`Panel`, `Button`, `Chip`, `MetricCard`, `Empty`). Seven of the eight tab pages are in the single `src/pages/Pages.tsx`; Fab Map lives in `src/pages/FabMapPage.tsx` (with `fabLocations()` and the North/West/Central/East bucketing in `src/lib/geo.ts`). `App.tsx` switches pages on `activeTab` via `openTab`, which also clears the selected company.
- Dense, single-line style with long lines and ternary chains rather than early returns; TS is `strict` with `noUnusedLocals`/`noUnusedParameters`.
- Renderer tests mock `react-leaflet` and `recharts` (see `src/pages/Pages.test.tsx`) and assert against the real dataset via `getIndustry()`, so dataset edits can break UI tests.
