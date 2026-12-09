---
type: Learning
title: Collapsible sidebar padding/border leaves a sliver unless zeroed in closed state
description: "The right sidebar's width transition alone couldn't reach true 0px: its own padding + border-width kept a ~25px sliver visible when "closed". The fix was to als"
tags: [css, svelte, sidebar]
timestamp: "2026-12-08T19:28:44.721Z"
---

# Collapsible sidebar padding/border leaves a sliver unless zeroed in closed state

The right sidebar's width transition alone couldn't reach true 0px: its own padding + border-width kept a ~25px sliver visible when "closed". The fix was to also transition padding and border-width to 0 in the closed state.

General rule for this codebase: any collapsible panel whose visual weight comes from padding/border must zero those properties alongside width, and mobile swaps side hairlines for a top one.
