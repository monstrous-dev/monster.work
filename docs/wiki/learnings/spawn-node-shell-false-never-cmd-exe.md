---
type: Learning
title: "Spawns run node + the resolved entry — never cmd.exe"
description: "Windows spawn hygiene, born in the zeroshot era and still the rule: resolve npm shims to the real JS entry and run `node <entry> ...args` with shell:false — cmd.exe + quoteForCmd split a multi-word prompt into multiple argv elements (the 2026-12-09 resume bug). With the engine gone (0.14.0) the surviving spawn surface is pirun.ts's script nodes (spawnSync, explicit argv, deadline-clamped timeout)."
tags: [spawn, windows, gotcha, argv]
resource: app/src/lib/server/pirun.ts
timestamp: "2026-12-11T10:55:22.504Z"
---

# Spawns run node + the resolved entry — never cmd.exe

> **Where this lives now:** the zeroshot engine was removed in 0.14.0, so `resolveZeroshotEntry`
> and its spawn paths are gone. The rule itself survived into what remains of the spawn surface:
> `pirun.ts`'s script nodes run `spawnSync(command, { shell: true })` **only** for a graph's own
> script-node command line (a shell line is the feature there, deadline-clamped), while git and
> other tool invocations use explicit argv (`spawnSync('git', ['diff', 'HEAD'])`). The
> cmd-shim-reading recipe below is the canonical fix whenever a new spawn of an npm-shimmed CLI
> is added — never `shell:true` for argument-carrying calls on Windows.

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
