# AGENTS.md — monster.work app checkout

## Never run `npm run build` in this checkout

`npm run build` writes `build/` — the exact directory the production server on port 47190 serves
from (it imports server chunks from that directory at request time). A build while prod runs
renames chunks the running server still imports, and not-yet-loaded routes start returning 500s
with no CORS header — the browser shows "Failed to fetch" / CORS errors that mask the real cause
(three incidents on 2026-12-17).

- Your verification gate is **`npm run check` + `npm run test`** only.
- Builds are the deploy flow's job: **stop prod → build → `node scripts/launch.mjs`** (never
  build while the server runs, never `nohup npm run start` — it dies with its parent shell).
- `start.mjs` eagerly pre-imports every server chunk at boot so a racing build cannot corrupt a
  running server mid-flight — but the on-disk build still goes stale until the next restart.

## Checks

- `npm run check` — svelte-kit sync + svelte-check (0 errors AND 0 warnings)
- `npm run test` — the full vitest suite (unit tests live beside their modules; tests get an
  isolated MONSTER_WORK_HOME)
- `npm run test:e2e` — Playwright on the isolated 47290 server (dev 47090, prod 47190)

## Conventions

- Svelte 5 runes everywhere; colocated unit tests; English in all code, comments and UI.
- Settings/work-type models: `defaultModel` lives in settings; work types carry an optional
  `model` (null = inherit); pi runs resolve type → settings default → pi's own default.
