---
type: Rule
title: "App layout rules: shared page grid, content-sized intake, regrouped Rail"
description: All pages must sit on the shared page grid — the settings island was found centered ~310px off it and was re-anchored. The intake Spec textarea must be content-
tags: [layout, svelte, rail]
timestamp: "2026-12-06T13:06:36.207Z"
---

# App layout rules: shared page grid, content-sized intake, regrouped Rail

All pages must sit on the shared page grid — the settings island was found centered ~310px off it and was re-anchored. The intake Spec textarea must be content-sized (a 744px viewport-stretch pushed actions below the fold); conductor empty states center with `margin-block: auto`; forms cap at 640px width.

The Rail groups reference → tools → live (Board, The Chief, Shortcuts, Composer keys, Runs, Recent activity), with the Board section suppressed via `showBoard` prop where it would duplicate tab counts (inbox). Empty states fold their processor line in rather than getting a separate card.
