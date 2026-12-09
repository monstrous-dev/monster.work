---
type: Learning
title: Dev/prod port split and background processor rule
description: "Prod owns port 47190 with `strictPort`; dev was moved to 47090 (e2e reserved 47290). Two gotchas: SvelteKit's dev server does not propagate vite's port into `pr"
tags: [devops, sveltekit, ports]
timestamp: "2026-12-09T00:11:24.607Z"
---

# Dev/prod port split and background processor rule

Prod owns port 47190 with `strictPort`; dev was moved to 47090 (e2e reserved 47290). Two gotchas: SvelteKit's dev server does not propagate vite's port into `process.env.PORT`, so any port gate must get `PORT` pinned in the vite config; and a second dev server must NOT start its own background processor — it would race prod's worker over the same queue. Dev defers run processing to prod.
