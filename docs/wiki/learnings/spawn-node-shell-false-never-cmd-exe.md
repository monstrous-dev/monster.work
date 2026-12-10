---
type: Learning
title: "Spawns run node + the resolved entry — never cmd.exe"
description: "Every zeroshot spawn resolves the npm shim to the CLI's real JS entry and runs `node <entry> ...args` with shell:false. cmd.exe + quoteForCmd split a multi-word prompt into multiple argv elements — the 2026-12-09 resume bug. Shell metacharacters in prompts are inert text now."
tags: [spawn, windows, zeroshot, gotcha, argv]
resource: app/src/lib/server/zeroshot.ts
timestamp: "2026-12-10T07:27:26.134Z"
---

# Spawns run node + the resolved entry — never cmd.exe

**The 2026-12-09 resume bug:** `zeroshot.cmd` was spawned through cmd.exe (`shell:true`) with a
hand-rolled `quoteForCmd`, so a **multi-word steering prompt arrived at zeroshot as several argv
elements** — only the first word was the prompt, the rest became stray args.

**The fix (2026-12-10):** every spawn path — `runZeroshot`, `defaultRunner`, `runProbe` — goes
through `resolveZeroshotEntry` and runs `process.execPath + [entry, ...args]` with `shell:false`.

- npm's shims wrap exactly one JS file: a cmd-shim says `"%~dp0%\...\cli\index.js" %*`, an
  sh-shim `$basedir/.../cli/index.js" "$@`. The resolver reads the shim text, takes the **last
  token ending in `.js`** (earlier `.js` mentions — the cmd-shim's PATHEXT fiddling — never end a
  token), expands `%~dp0` / `%dp0%` / `$basedir` to the shim's own directory, and verifies the
  entry is a real file.
- `locateShim` scans PATH with PATHEXT (Windows) and also tries the extension-less sh-shim —
  `zeroshot.cmd` may exist only as `zeroshot`.
- The result is memoized per bin path (`entryMemo`, the `probeMemo` precedent).
- When the shim or its entry cannot be resolved, every path fails **loud and shared**
  (`ENTRY_UNRESOLVED` — "is zeroshot installed on PATH?") — never a shell fallback.

With `shell:false` the argv is exact: a multi-word prompt is ONE argv element, and quotes, dashes
and `&` inside prompts are inert text. `quoteForCmd` is gone.
