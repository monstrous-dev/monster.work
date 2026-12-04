---
type: Learning
title: import.meta.env.PUBLIC_* is never baked in SvelteKit — the hosted SPA's API origin was always empty
description: **What happened (gauntlet r4, 2026-12-04).** `app/src/lib/client/api.ts` read the hosted SPA's API origin from `import.meta.env.PUBLIC_API_ORIGIN`, and the Dock
tags: [sveltekit, vite, hosted-spa, pairing-gate, gauntlet]
timestamp: "2026-12-04T13:04:03.792Z"
---

# import.meta.env.PUBLIC_* is never baked in SvelteKit — the hosted SPA's API origin was always empty

**What happened (gauntlet r4, 2026-12-04).** `app/src/lib/client/api.ts` read the hosted SPA's API origin from `import.meta.env.PUBLIC_API_ORIGIN`, and the Dockerfile set `PUBLIC_API_ORIGIN` at build time. Every static build still baked `''`: SvelteKit's `PUBLIC_` prefix only feeds the `$env/*` modules — it does **not** set Vite's `envPrefix` (which stays `VITE_`), so `import.meta.env.PUBLIC_*` is silently `undefined`. The hosted app therefore called its own origin, every call failed, and the UI drew its empty states over it — the real root cause of J5 ("the hosted SPA fakes a ledger").

**Rule.** Bake build-time constants with `define` in `vite.config.ts` (the way `ADAPTER` already is): `'import.meta.env.PUBLIC_API_ORIGIN': JSON.stringify(process.env.PUBLIC_API_ORIGIN ?? '')`. Verify with `grep -o '"http://127.0.0.1:5190".replace' .svelte-kit/output/client/_app/immutable/chunks/*.js` after a static build. Never trust `import.meta.env.PUBLIC_*` (or `$env/static/public` for a var the local build does not set — that throws at build).

**Second gotcha, same session.** Never run `vite build` while the adapter-node server runs from `app/build/`: the build wipes the folder and the server dies on `build/client/_app/version.json.br`. Stop the server by verified PID first, build, then start it again. Likewise a static server on a folder you `rm -rf` crashes on the next request.

**Test-only override.** `?monster_api=<loopback origin>` (or that key in sessionStorage) points a hosted build at another loopback address — a closed port to photograph the "server down" gate, or a stub answering `/healthz` 200 + `/api/settings` 401 for "not paired yet". Loopback origins only: the pairing token is never sent to another machine.
