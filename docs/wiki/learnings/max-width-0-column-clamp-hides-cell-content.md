---
type: Learning
title: "max-width: 0 column clamp hides cell content"
description: "The settings runtime page used `max-width: 0` on the RUN column (presumably with overflow/ellipsis) to force truncation, which clamps the cell to literally noth"
tags: [css, settings, truncation]
timestamp: "2026-12-08T18:19:03.480Z"
---

# max-width: 0 column clamp hides cell content

The settings runtime page used `max-width: 0` on the RUN column (presumably with overflow/ellipsis) to force truncation, which clamps the cell to literally nothing/ellipses — every value rendered as "#6…". Fix pattern: unclamp the column, show the short identifier (e.g. "#68") inline, and move long values (36-char uuids) into tooltips only.
