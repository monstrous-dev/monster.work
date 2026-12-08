---
type: Entity
title: Monster Work MVP monorepo
description: "New project structure: `site/` (Doorway marketing site), `app/` (SvelteKit app, local API server on loopback port 47190, home dir `~/.monster.work`). Core loop is intake → zerosho"
tags: [monorepo, mvp, sveltekit]
timestamp: "2026-12-03T13:31:43.496Z"
---

# Monster Work MVP monorepo

New project structure: `site/` (Doorway marketing site), `app/` (SvelteKit app, local API server on loopback port 47190 — no local UI, 2026-12-08, home dir `~/.monster.work`). Core loop is intake → zeroshot run, with a pairing-token seam designed for later swap to a hosted build. Quality gates: svelte-check, vitest, both adapter builds.
