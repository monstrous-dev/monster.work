---
type: Learning
title: Phantom scroll from viewport-height elements outside the top-level layout
description: An element sized to `100vh` that starts mid-page (below a header band) overshoots the fold by exactly its top offset, creating phantom page scroll with nothing 
tags: [css, layout, sidebar]
timestamp: "2026-12-15T11:14:44.450Z"
---

# Phantom scroll from viewport-height elements outside the top-level layout

An element sized to `100vh` that starts mid-page (below a header band) overshoots the fold by exactly its top offset, creating phantom page scroll with nothing visible to scroll to. On `/` and `/inbox` the right `.rail-col` did this, pushing the document 91–163px past the viewport.

Full-height sidebars must live in a grid whose row structure includes the page header, so the rail column spans from the app's top edge (y=0) to the bottom. Fixed in 0.7.3 for `/` and `/inbox` to match `/chief`'s geometry.
