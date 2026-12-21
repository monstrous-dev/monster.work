---
type: Learning
title: Python-script edits can be lost mid-batch when the script dies
description: During the batch-apply of audit fixes, a python script died partway through, silently losing the SFE-hide and BLOCKED-BY-hide edits to +page.svelte while other 
tags: [editing, verification, svelte]
timestamp: "2026-12-17T18:31:01.447Z"
---

# Python-script edits can be lost mid-batch when the script dies

During the batch-apply of audit fixes, a python script died partway through, silently losing the SFE-hide and BLOCKED-BY-hide edits to +page.svelte while other edits in the same batch survived. A batch of file edits applied via a single script is not atomic — partial application is possible and looks 'done' until you inspect the page.

After any scripted multi-edit batch, re-verify each individual edit landed (grep or browser-check) before declaring the batch complete.
