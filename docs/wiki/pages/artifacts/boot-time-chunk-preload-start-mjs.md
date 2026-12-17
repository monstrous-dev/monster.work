---
type: Artifact
title: Boot-time chunk preload (start.mjs)
description: `start.mjs` eagerly imports every server chunk at boot into the ESM cache, making the running adapter-node server immune to later `build/` rewrites. Shipped in 
tags: [deployment, reliability]
timestamp: "2026-12-17T13:27:57.104Z"
---

# Boot-time chunk preload (start.mjs)

`start.mjs` eagerly imports every server chunk at boot into the ESM cache, making the running adapter-node server immune to later `build/` rewrites. Shipped in 0.14.1 as the systemic fix for the route-500 corruption class; ~10 lines, no config, no Railway risk.
