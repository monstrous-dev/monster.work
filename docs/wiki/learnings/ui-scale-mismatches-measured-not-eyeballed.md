---
type: Learning
title: UI scale mismatches measured, not eyeballed
description: "The visual-hierarchy complaints were quantified in the live DOM: home transcript uses uniform 8px block gaps with headings at body size/weight (13.5px/400), so "
tags: [design, measurement, typography]
timestamp: "2026-12-04T11:04:09.303Z"
---

# UI scale mismatches measured, not eyeballed

The visual-hierarchy complaints were quantified in the live DOM: home transcript uses uniform 8px block gaps with headings at body size/weight (13.5px/400), so no block visually owns another; the inbox runs two scales in one shell (main 14px/66–86px rows vs rail 13px/26px rows). Fix targets were expressed as pixel numbers (heading 13px/600, gap-above 20 / gap-below 6; single 13px scale, ~50px rows, header ≤170px).
