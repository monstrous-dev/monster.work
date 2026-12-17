---
type: Rule
title: "The content gutter: owned by the layout, equal on both sides"
description: "Chief's turn-bar gutter survives as a scroller-internal bleed: transcripts margin/pad -14px/+14px so the 14px turn bars hang inside the scroll box, while the page column's own gutter is the symmetric `--content-gutter` from the layout. The old `.page` wrapper and the +30px inset are gone."
tags: [frontend, design, layout]
resource: app/src/app.css
timestamp: "2026-12-16T10:27:29.233Z"
---

# The content gutter: owned by the layout, equal on both sides

Updated 2026-12-16, symmetric-gutter round — the frame it lives in is [[global-shell-lives-in-layout-svelte]].

- **The page column's gutter is symmetric and shared:** `--content-gutter` is set once on `.content-pane` in `+layout.svelte` (desktop `--sp-7` 28px, `≤860px` `--sp-4` 16px); `.app-header` and `main` both pad with it, equal on both sides (rules/content-gutters-equal-both-sides-global-layout, rules/align-every-surface-to-the-shared-content-line). The first shell round's 58px asymmetric inset (`sp-7 + 30px`) is retired.
- **Transcripts keep the turn-bar gutter inside the scroller:** `.home-log` / `.bench-log` bleed `margin-left: -14px; padding-left: 14px` so the 14px turn bars hang within the scroll box and never clip, and `.msg`'s own −14px pull is cancelled (`margin-left: 0`) so message text, greeting card, empty state, composer and page heads start on the shared gutter line.

History: until 2026-12-15 the 30px inset was applied per page root via a shared `.page` container (`padding-left: 30px`). The 2026-12-16 shell round deleted the wrapper (13 route wrappers removed) and folded the inset into `main`; the symmetric-gutter round then replaced the inset with the layout-owned equal gutter. The rule's intent is unchanged: one gutter everywhere, no per-page bespoke padding.
