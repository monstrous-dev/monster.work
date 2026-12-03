---
type: Learning
title: "DOMException.code is numeric — only string codes may classify a connect error"
description: "A fetch AbortError's DOMException has a numeric .code (23 for TimeoutError). A start-up guard that accepted any truthy e.code classified a hung probe as `reason: 23`; only `cause.code` strings (ECONNREFUSED) may mean refused."
tags: [domexception, fetch, error-codes, node, monster.work]
timestamp: "2026-12-03T20:20:51.696Z"
resource: scripts/start.mjs
---

# DOMException.code is numeric — only string codes may classify a connect error

A fetch `AbortError` carries a `DOMException` whose own `.code` is **numeric** — `23` for TimeoutError. The first version of start.mjs's probe classifier accepted any truthy error code, so a port whose listener hangs (accepts nothing, never resets) was reported as `reason: 23` instead of "stuck" — meaningless for the foreign-process decision.

**The rule** (probeInstance in scripts/start.mjs): only **string** codes may classify an error, and the only string that means "refused" is `ECONNREFUSED`, which Node attaches as `e.cause.code`:

```js
const code = [e?.cause?.code, e?.code].find((c) => typeof c === 'string') ?? null;
return code === 'ECONNREFUSED' ? { kind: 'refused' } : { kind: 'stuck', reason: code ?? e?.name ?? 'error' };
```

A `refused` verdict is what lets the single-instance guard decide the port is free and serve; everything else must be treated as foreign or stuck, never as free.
