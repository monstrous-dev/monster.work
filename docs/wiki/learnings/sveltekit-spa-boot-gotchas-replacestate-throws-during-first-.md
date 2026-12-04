---
type: Learning
title: "SvelteKit SPA boot gotchas: replaceState throws during first mount and the router blurs focus on every commit"
description: Found in monster.work while wiring the one-click pairing handoff (gauntlet r5, `app/src/routes/+layout.svelte`, `app/src/lib/client/pair.ts`).
tags: [sveltekit, spa, pairing, gauntlet, gotcha]
timestamp: "2026-12-04T14:56:24.615Z"
---

# SvelteKit SPA boot gotchas: replaceState throws during first mount and the router blurs focus on every commit

Found in monster.work while wiring the one-click pairing handoff (gauntlet r5, `app/src/routes/+layout.svelte`, `app/src/lib/client/pair.ts`).

**1. `$app/navigation`'s `replaceState()` must not be called from a component's first `onMount` in a client-rendered SPA (adapter-static, `ssr = false`).** The router has not assigned its root yet, so it throws `TypeError: Cannot read properties of undefined (reading '$set')`. The throw is swallowed by the mount, and every line of `onMount` after it silently never runs (the symptom was a pairing gate stuck on "Looking for the server…" with no re-probe).

**2. A raw `history.replaceState(null, …)` is also wrong**: it wipes `sveltekit:history` / `sveltekit:navigation` from that entry, and Back then degrades to a full reload.

**What works** — take a fragment out of the address bar while keeping the entry intact: `history.replaceState(history.state, '', location.pathname + location.search)` (same entry, same router state). Kit re-syncs its in-memory URL on its next navigation event.

**3. The router blurs the active element on every navigation commit** ("Remove focus before updating the component tree", kit #14575), and in an SPA its first commit lands ~1 ms after mount. So `onMount(() => input.focus())` never survives there. Focus once the first async answer has arrived instead (a `$effect` keyed on that state, then `tick()`), and re-focus after a refused attempt.

**4. A fragment-only navigation is not a load**: `/` → `/#token=…` in the same tab fires `hashchange`, never `onMount`. A boot-time hash handoff needs a `hashchange` listener as well.

Check: `app/src/lib/client/pair.test.ts` (`stripFragment` hands back the SAME state object, never null).
