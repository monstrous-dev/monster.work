---
type: Rule
title: Align header and main to one symmetric content gutter
description: "The app header and `<main>` share one horizontal gutter — `--content-gutter`, set once on `.content-pane` in `+layout.svelte` (desktop `--sp-7` 28px, ≤860px `--sp-4` 16px), equal on both sides. Pages never pad the content column sideways."
tags: [frontend, layout, css]
resource: app/src/routes/+layout.svelte
timestamp: "2026-12-16T10:28:20.813Z"
---

# Align header and main to one symmetric content gutter

`<main>` is the single page container, and it shares its horizontal gutter with the app header above it: `+layout.svelte`'s own `<style>` sets `--content-gutter` on `.content-pane` (desktop `--sp-7` = 28px, `≤860px` `--sp-4` = 16px) and both `.app-header` and `main` pad left and right with it. The line is symmetric — same gutter both sides — so header text and page content start on one vertical line, and nothing per page may pad the content column sideways. Pages render content blocks only — no `.page` wrapper, no per-page padding or grid shell.

Applies whenever adding or refactoring a page region: the leading edge is `canvas + --content-gutter`; fix drift in the shared layout default, never in the page. The Chief transcript keeps its 14px turn-bar gutter inside the scroller via a `-14px` margin/padding bleed (rules/match-chief-s-gutter-via-page-inset-wrap-all) so its text sits on that same line.

History: the 2026-12-16 first shell round carried a 58px asymmetric inset (`sp-7 + 30px`, the "x=114 shared content line"); the symmetric-gutter round replaced it — the user asked for equal gutters managed by the global layout file, and the x=114 line is retired (rules/content-gutters-equal-both-sides-global-layout).
