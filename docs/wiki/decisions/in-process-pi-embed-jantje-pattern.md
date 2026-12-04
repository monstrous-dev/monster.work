---
type: Decision
title: In-process pi embed (Jantje pattern) for backend intelligence
description: "ADR-0020 — Per user directive, the backend embeds pi in-process rather than as an external service, following the Jantje pattern from E:\.dev-patterns\pi-dev-in-process-ag"
tags: [pi, architecture, jantje, adr-0020]
resource: app/src/lib/server/pi.ts
timestamp: "2026-12-04T12:07:08.000Z"
---

# In-process pi embed (Jantje pattern) for backend intelligence

ADR-0020. Per user directive, the backend embeds pi in-process rather than as an external service, following the Jantje pattern from E:\.dev-patterns\pi-dev-in-process-agent-runtime. It must seamlessly connect to the online web surface.
