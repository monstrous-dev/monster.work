---
type: Learning
title: E2E server serves built output, not dev source
description: The e2e server serves the built app output — CSS/DOM changes (e.g. new board caps, card link styles) only appear after rebuilding, even though the DOM may alrea
tags: [e2e, build]
timestamp: "2026-12-15T10:09:15.811Z"
---

# E2E server serves built output, not dev source

The e2e server serves the built app output — CSS/DOM changes (e.g. new board caps, card link styles) only appear after rebuilding, even though the DOM may already reflect fresh source. A 11980px screenshot that shrank to 1228px after rebuild was the tell. Always rebuild before visual review via the e2e server.
