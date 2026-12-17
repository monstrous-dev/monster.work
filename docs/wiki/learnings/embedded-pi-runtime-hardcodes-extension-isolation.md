---
type: Learning
title: Embedded pi runtime hardcodes extension isolation
description: "`buildSession` in `app/src/lib/server/pi.ts:363-367` always passes `noExtensions/noSkills/noContextFiles/noThemes: true`. Local `~/.pi/agent/` extensions and ta"
tags: [pi-runtime, security, extensions]
timestamp: "2026-12-17T16:24:37.789Z"
---

# Embedded pi runtime hardcodes extension isolation

`buildSession` in `app/src/lib/server/pi.ts:363-367` always passes `noExtensions/noSkills/noContextFiles/noThemes: true`. Local `~/.pi/agent/` extensions and target-project `.pi` folders never load — only `auth.json`, `models.json`, and the native session store are shared with terminal pi.

Sole carve-out: prompt templates (`noPromptTemplates: input.promptTemplates !== true`). Direct-mode sessions (line 567) load the *target project's* `.pi` templates so `/name` slash commands work in the Direct Workbench; global templates still never load.

Rationale: containment (prompt-injected spec text can't trigger extension-provided tools in conductor/run sessions) and app ownership (runtime configured from app's own `piPaths(home)` + in-memory `defaultProjectTrust: 'always'`). The unconditional `bindExtensions` call (line 389) is defensive plumbing; nothing binds given `noExtensions`.
