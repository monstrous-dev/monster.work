---
type: Rule
title: "The shared content line: main carries the chief inset"
description: Chief's gutter is structural since the 2026-12-16 shell round — main's desktop padding-left seats the shared content line (sp-7 + 30px = 58px); transcripts bleed -14px so the turn-bar gutter hangs inside the scroller. The old `.page` wrapper mechanism is gone.
tags: [frontend, design, layout]
resource: app/src/app.css
timestamp: "2026-12-16T10:27:29.233Z"
---

# The shared content line: main carries the chief inset

Updated 2026-12-16 — the mechanism moved from a per-page `.page` wrapper into `main` itself; the frame it lives in is [[global-shell-lives-in-layout-svelte-crumb-bar]].

Chief's gutter is now structural: `main` is THE shared page container and its desktop `padding-left` seats the **shared content line** — `--sp-7` (28px canvas gutter) + 30px (the chief's old 14px turn-bar gutter + 16px greeting-card padding) = 58px from the canvas edge. Every surface's first column starts there, and `.crumb-bar` uses the same left padding so crumb text sits on the same line.

Transcripts keep the turn-bar gutter **inside the scroller**: `.home-log` / `.bench-log` bleed `margin-left: -14px; padding-left: 14px` so the 14px turn bars hang within the scroll box and never clip, and `.msg`'s own −14px pull is cancelled (`margin-left: 0`) so message text, greeting card, empty state, composer and page heads all start on the content line.

History: until 2026-12-15 the 30px inset was applied per page root via a shared `.page` container (`padding-left: 30px`), and every surface had to wrap its content in `.page` — work/settings/intake pages previously didn't, breaking the shared gutter. The 2026-12-16 shell round deleted the wrapper (13 route wrappers removed) and folded the inset into `main`. The rule's intent is unchanged: one gutter everywhere, no per-page bespoke padding.
