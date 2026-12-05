---
type: Decision
title: Pairing gate replaces window.prompt — the hosted SPA renders no ledger until its server accepts it
description: **Decision (gauntlet r4, J5 — accepted).** The hosted SPA (adapter-static) no longer prompts for the pairing token with `window.prompt` inside `request()`. `req
tags: [pairing-gate, hosted-spa, j5, gauntlet, adr-0017]
status: accepted
resource: app/src/lib/components/PairingGate.svelte
timestamp: "2026-12-04T15:17:53.535Z"
---

# Pairing gate replaces window.prompt — the hosted SPA renders no ledger until its server accepts it

**Decision (gauntlet r4, J5 — accepted).** The hosted SPA (adapter-static) no longer prompts for the pairing token with `window.prompt` inside `request()`. `request()` simply throws `ApiError(401, 'pair')` and raises a `monster:unpaired` window event. The shell (`+layout.svelte`) probes the server with `connectionState()` / `probeConnection()` and, until it answers `'paired'`, renders a full-canvas **PairingGate** *instead of* the icon rail and the page — no ledger UI is ever drawn behind it, so the hosted app can never fake a working ledger.

**The probe's decision table.** No API prefix (the local server) → always `'paired'`, no gate. Hosted: `GET {prefix}/healthz` under 2.5 s — throw/timeout/non-2xx → `'server-down'`; then one authed `GET /api/settings` — 2xx → `'paired'`; 401 → `'unpaired'` (`detail: 'wrong-token'` when a token was tried); a 403 this page cannot read (no CORS headers — the browser reports a failed fetch) → `'unpaired'` with `detail: 'origin'`. Re-probed on focus, every 15 s while not paired, on a `storage` change of the token, and on every 401 (a regenerated token). The Pair button tries the entered token before storing it; a refused one never lands in localStorage; a successful pair calls `invalidateAll()` so the loads that were refused behind the gate run again.

**The gate's copy** (gauntlet r5, one figure — a title, where the server is, one state line, one field, one primary). Title "Connect to your server"; lede names the address the app talks to (`monster.work runs on this computer; this app talks to it at 127.0.0.1:5190.`). The one state line is a polite live region: probing — "Looking for the server… Your browser may ask to access your local network — choose Allow." (a denied local-network permission looks exactly like a down server, so server-down says both); wrong-token — "That token wasn't accepted — regenerate it in Settings → Connection"; origin — "This server does not allow this app yet — set APP_ORIGIN on the server." Help shows only as needed: server-down adds how to start it (`node scripts/start.mjs`, or a `monster://launch` link); server-down or bare unpaired adds "Get it from this computer: 127.0.0.1:5190/settings → Connection". The field takes focus once the gate is here to stay — never at mount (the router's first commit blurs whatever was focused during boot) — and re-focuses with the refused token selected after a failed Pair.

**The one-click handoff (gauntlet r5, 1a).** `monster://launch/hosted` (see the launch decision) opens the hosted app with the token in the URL fragment (`#token=…`) — a fragment a browser never sends to any server. `pair.ts`'s `takeHandoffToken()` stores it and `stripFragment()` takes it out of the address bar without touching the history entry (never `null`, never kit's own replaceState). The shell then re-probes and, once paired, runs `invalidateAll()` so the loads that were refused behind the gate run again. Because a pairing link followed inside the same tab is a `hashchange`, not a load, the shell listens for `hashchange` too — `onMount` would never see a second handoff.

**Alternatives considered.** Keep the prompt (blocked by browsers, unreachable for background calls, and the page still rendered fake empty states behind it); an inline banner on each page (the ledger still rendered behind it). A whole-canvas gate is the only shape that satisfies "never fake a ledger".

**Consequences.** The API origin must actually be baked (see the learning on `import.meta.env.PUBLIC_*`) — the Dockerfile's `PUBLIC_API_ORIGIN` now reaches the bundle via `vite.config.ts` `define`. Board counts everywhere go through `normalizeBoard()` (0, never NaN); the home says "A clean ledger" only after a load that answered zero.
