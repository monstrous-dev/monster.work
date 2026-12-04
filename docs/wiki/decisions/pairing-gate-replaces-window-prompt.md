---
type: Decision
title: Pairing gate replaces window.prompt — the hosted SPA renders no ledger until its server accepts it
description: **Decision (gauntlet r4, J5 — accepted).** The hosted SPA (adapter-static) no longer prompts for the pairing token with `window.prompt` inside `request()`. `req
tags: [pairing-gate, hosted-spa, j5, gauntlet, adr-0017]
status: accepted
timestamp: "2026-12-04T13:04:03.783Z"
---

# Pairing gate replaces window.prompt — the hosted SPA renders no ledger until its server accepts it

**Decision (gauntlet r4, J5 — accepted).** The hosted SPA (adapter-static) no longer prompts for the pairing token with `window.prompt` inside `request()`. `request()` simply throws `ApiError(401, 'pair')` and raises a `monster:unpaired` window event. The shell (`+layout.svelte`) probes the server with `connectionState()` / `probeConnection()` and, until it answers `'paired'`, renders a full-canvas **PairingGate** *instead of* the icon rail and the page — no ledger UI is ever drawn behind it, so the hosted app can never fake a working ledger.

**The probe's decision table.** No API prefix (the local server) → always `'paired'`, no gate. Hosted: `GET {prefix}/healthz` under 2.5 s — throw/timeout/non-2xx → `'server-down'`; then one authed `GET /api/settings` — 2xx → `'paired'`; 401 → `'unpaired'` (`detail: 'wrong-token'` when a token was tried); a 403 this page cannot read (no CORS headers — the browser reports a failed fetch) → `'unpaired'` with `detail: 'origin'`. Re-probed on focus, every 15 s while not paired, on a `storage` change of the token, and on every 401 (a regenerated token). The Pair button tries the entered token before storing it; a refused one never lands in localStorage; a successful pair calls `invalidateAll()` so the loads that were refused behind the gate run again.

**The gate's copy.** "Connect to your monster.work server" / "This app runs in your browser and talks to the server on this machine — nothing leaves it." / one state line above the field: *Can't reach the server* · *Not paired yet* · *Wrong token — try again* (or the origin-refused sentence) / "Get the token: open http://127.0.0.1:5190/settings on this computer → Pairing token → Copy." / server-down adds "The server isn't running. Start it with `node scripts/start.mjs` in the app folder, or Launch monster.work" (`monster://launch`).

**Alternatives considered.** Keep the prompt (blocked by browsers, unreachable for background calls, and the page still rendered fake empty states behind it); an inline banner on each page (the ledger still rendered behind it). A whole-canvas gate is the only shape that satisfies "never fake a ledger".

**Consequences.** The API origin must actually be baked (see the learning on `import.meta.env.PUBLIC_*`) — the Dockerfile's `PUBLIC_API_ORIGIN` now reaches the bundle via `vite.config.ts` `define`. Board counts everywhere go through `normalizeBoard()` (0, never NaN); the home says "A clean ledger" only after a load that answered zero.
