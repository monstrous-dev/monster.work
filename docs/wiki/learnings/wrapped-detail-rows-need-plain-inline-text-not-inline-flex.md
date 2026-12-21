---
type: Learning
title: "Wrapped detail rows need plain inline text, not inline-flex"
description: "The \"What changed\" rows on the chief page used an `inline-flex` status span with `margin-left: 8px`. When details wrapped to their own line, the whole box wrapp"
tags: [css, chief-page, layout]
timestamp: "2026-12-21T15:53:23.212Z"
---

# Wrapped detail rows need plain inline text, not inline-flex

The "What changed" rows on the chief page used an `inline-flex` status span with `margin-left: 8px`. When details wrapped to their own line, the whole box wrapped as one rigid unit carrying the margin, so the description started 8px right of the title.

Fix (commit `0c6c155`): make the status span plain inline text; the title carries the gap via its own `margin-right` and the chip keeps independent spacing. Wrapped lines then reflow like prose, flush with the title x (verified 229 = 229px).
