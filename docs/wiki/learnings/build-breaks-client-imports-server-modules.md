---
type: Learning
title: Build breaks when client code imports server modules
description: The build silently failed because a page's universal load imported a server module. Server-only code must stay out of files imported by client/universal loads —
tags: [build, sveltekit]
resource: app/src/lib/client/format.ts
timestamp: "2026-12-05T14:56:31.800Z"
---

# Build breaks when client code imports server modules

The build silently failed because a page's universal load imported a server module. Server-only code must stay out of files imported by client/universal loads — shared helpers belong in the shared format module.
