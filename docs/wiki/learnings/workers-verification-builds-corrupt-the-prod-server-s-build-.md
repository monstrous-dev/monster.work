---
type: Learning
title: Workers' verification builds corrupt the prod server's build/ directory
description: SvelteKit adapter-node lazy-loads route chunks from `build/` after boot. Workers running `npm run build` as a 'check' rewrite that directory while the prod serv
tags: [deployment, sveltekit]
timestamp: "2026-12-17T13:27:56.952Z"
---

# Workers' verification builds corrupt the prod server's build/ directory

SvelteKit adapter-node lazy-loads route chunks from `build/` after boot. Workers running `npm run build` as a 'check' rewrite that directory while the prod server is live, breaking unloaded routes (three 'Failed to fetch'/500 incidents all traced to one worker's vite dev server + build habit).
