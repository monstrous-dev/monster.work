---
type: Rule
title: Never rebuild under a live adapter-node server — stop, build, start
description: SvelteKit hashes every chunk with a per-build seed; the server lazy-imports route chunks from build/ and Node's ESM loader caches failed resolutions — building under a live server leaves unvisited routes 500-ing (ERR_MODULE_NOT_FOUND) even after the files come back.
tags: [sveltekit, adapter-node, build, deployment, windows]
resource: app/svelte.config.js
timestamp: "2026-12-03T21:01:26.255Z"
---

# Never rebuild under a live adapter-node server — stop, build, start

## Rule

Before `npm run build` (adapter-node) **or** `ADAPTER=static npm run build` (adapter-static) in
`app/`, stop the running server first. Build, then start. Never build under a live server.

## Why

1. SvelteKit hashes every chunk with a **per-build seed** (`version.json` changes per build), so a
   rebuild renames every hashed asset the running server may still reference.
2. The server **lazy-imports route chunks** from `build/` on first visit — a route nobody has hit
   yet resolves its specifier only when a request arrives.
3. Node's ESM loader **caches a failed `(referrer, specifier)` resolution**. If the files are mid-
   swap (or briefly gone) when the import happens, the failure is memoized: the route keeps 500-ing
   `ERR_MODULE_NOT_FOUND` **even after the build finishes and the files are back**. Only a restart
   clears it.

## Applies to

- `npm run build` (adapter-node local server)
- `ADAPTER=static npm run build` (the hosted SPA build)

Both write into the same `build/` directory the running server reads from.
