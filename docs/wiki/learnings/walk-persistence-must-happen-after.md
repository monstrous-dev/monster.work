---
type: Learning
title: Walk persistence must happen after currentNode is set
description: "Persisting walk state at walk-start captured the state *before* `trackExecution` set `currentNode`, producing an unresumable persisted walk (null node). Fix: pe"
tags: [walker, persistence, resume]
timestamp: "2026-12-17T16:28:35.081Z"
---

# Walk persistence must happen after currentNode is set

Persisting walk state at walk-start captured the state *before* `trackExecution` set `currentNode`, producing an unresumable persisted walk (null node). Fix: persist per node-entry instead of once at start.

Rule of thumb: any resume snapshot must be taken after all identity/state fields are populated, not at the entry point.
