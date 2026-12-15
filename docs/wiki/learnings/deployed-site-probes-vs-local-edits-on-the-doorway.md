---
type: Learning
title: Deployed-site probes vs local edits on the Doorway/ego workbench
description: Browser probes of the live site measure the **deployed** CSS, not local edits — during the 0.6.5 row-layout fix, an injected-row probe on the running site repor
tags: [deploy, css, verification]
timestamp: "2026-12-10T14:28:38.753Z"
---

# Deployed-site probes vs local edits on the Doorway/ego workbench

Browser probes of the live site measure the **deployed** CSS, not local edits — during the 0.6.5 row-layout fix, an injected-row probe on the running site reported old styles because the fix was local-only. To verify local CSS changes visually, ship first (Railway deploy) or probe a locally served copy.
