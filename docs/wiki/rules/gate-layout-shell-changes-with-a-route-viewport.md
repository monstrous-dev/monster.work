---
type: Rule
title: Gate layout/shell changes with a route × viewport overflow sweep
description: For any change to the global shell, run a Playwright sweep over all 12 routes × 6 viewports (1440×900, 1440×1400, 1376×1000, 1376×700, 780×800, 400×800) asserti
tags: [testing, playwright, frontend]
timestamp: "2026-12-16T10:28:20.844Z"
---

# Gate layout/shell changes with a route × viewport overflow sweep

For any change to the global shell, run a Playwright sweep over all 12 routes × 6 viewports (1440×900, 1440×1400, 1376×1000, 1376×700, 780×800, 400×800) asserting: no horizontal overflow, the 56px icon rail present, `.app-header` + `<main>` present, and the section context chip naming the right destination. Add the closed-sidebar state (`scrollWidth === clientWidth`) and direct-mode checks, since edge-hugging overlays are what actually break overflow.

Practical: the local servers (prod 47190, dev 47090) can die mid-session — restart both and confirm prod `healthz` + preflight 204 before comparing screenshots.
