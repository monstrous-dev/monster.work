---
type: Learning
title: Machine-only push output yields empty feed text
description: When a push's output is entirely machine text (paths + hashes), the prose cleaner strips it and the feed row falls back to the generic "A note — open the item t
tags: [testing, feed]
resource: app/src/lib/prose.ts
timestamp: "2026-12-04T23:46:44.102Z"
---

# Machine-only push output yields empty feed text

When a push's output is entirely machine text (paths + hashes), the prose cleaner strips it and the feed row falls back to the generic "A note — open the item to read it" placeholder. This is expected behavior, not a bug.
