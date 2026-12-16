---
type: Learning
title: "GUI audit without a vision model: Playwright DOM metrics found the real layout/UX defects"
description: When the vision models could not receive images (harness dropped attachments; the zai image MCP timed out at 60 s), a Playwright DOM audit against a scratch UI 
tags: [gui-audit, playwright, accessibility, contrast, css]
timestamp: "2026-12-15T16:26:25.360Z"
---

# GUI audit without a vision model: Playwright DOM metrics found the real layout/UX defects

When the vision models could not receive images (harness dropped attachments; the zai image MCP timed out at 60 s), a Playwright DOM audit against a scratch UI server (PORT=47095 MONSTER_LOCAL_UI=1 MONSTER_NO_PROCESSOR=1, real ledger) still produced actionable ground truth for monster.work, across 21 routes × 3 widths (1440/860/390):

What it measured, and what it found (fixed in 0.9.4):
- **element scrollWidth > clientWidth** → the board's Recently-done rows rendering raw recap markdown ("## Source prompt …") and squeezing titles; nested `.settings-section` (flex column, align-items:flex-start) sizing to max-content and pushing the Runtime runs table 23px past the panel at 390px; `.kv-select` without max-width; long inline `code` chips (`display:inline-block`) overflowing at 390px.
- **WCAG contrast computed from computed styles + nearest non-transparent background** → light `--tag: #878787` on `--tag-bg: #f2f1ef` = 3.18:1 at 11px (badges + proc-state). Dark `#8f8f8f` on `#1f1f1f` was 5.10 (fine). Fixed to `#666666` (5.09) — same as `--th`.
- **heading order** → markdown `headingBlock` rendered `<h5 class="lite-h">` under the page's `<h1>` (1→5 jump); changed to `<h2>` (styles are class-based, zero visual change).
- **unnamed interactive controls / tiny fonts / sub-24px targets** → found the run-toggle chevrons (48×21), version tabs (33×20), segment sides (23px), btn-link (14px), composer Send (21px); bumped to min-height 24px (WCAG 2.5.8). Tiny fonts left: rail-badge 9.5px, "!" 10px, "worker" 9px (bounded chip microtype).
- Checks that stayed clean throughout: zero horizontal overflow on every route/width; no focus-visible gaps.

Pattern notes:
- A wrapping `<label>` already names its `<select>` even though a naive unnamed-control scan flags it — verify the computed accessibility name before "fixing".
- `table` inside `.ui-table-scroll` legitimately has children wider than the viewport; skip elements whose ancestor is a scroll container before calling something overflow.
- On Windows, `mkdtempSync('p-a-')` is relative, so a registry-path lookup can't find it — tests use `fs.realpathSync(...)`.
- When the temp node script needs TS syntax, rename to `.ts` and run it directly — Node 24 strips types natively.
