---
type: Learning
title: Rail modules are injected per page via an optional `before` snippet
description: `Rail.svelte` accepts an optional `before` snippet so a page can pin its own card at the top of the right rail. `chief/+page.svelte` renders `DirectSessionsPane
timestamp: "2026-12-16T08:45:02.872Z"
---

# Rail modules are injected per page via an optional `before` snippet

`Rail.svelte` accepts an optional `before` snippet so a page can pin its own card at the top of the right rail. `chief/+page.svelte` renders `DirectSessionsPanel` through it only in direct mode with a project armed.

When a rail panel needs to drive the main workbench (select/rename/new session), share state through a reactive module in `*.svelte.ts` (here `direct-sessions.svelte.ts` / `DirectSessionControl`) rather than duplicating logic in the panel and the workbench.
