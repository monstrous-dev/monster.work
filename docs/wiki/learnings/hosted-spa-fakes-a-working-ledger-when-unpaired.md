---
type: Learning
title: Hosted SPA fakes a working ledger when unpaired
description: When unpaired, the hosted SPA (app.monster.work) renders a fake empty ledger — "A clean ledger. Nothing filed yet.", dead action chips, perpetual "Reconnecting…
tags: [j5, pairing, spa, bug]
timestamp: "2026-12-04T11:04:09.292Z"
---

# Hosted SPA fakes a working ledger when unpaired

When unpaired, the hosted SPA (app.monster.work) renders a fake empty ledger — "A clean ledger. Nothing filed yet.", dead action chips, perpetual "Reconnecting…", and `Open NaN` on the board — instead of saying the server isn't paired. Nothing tells a developer to pair.

Root cause: pairing is a `window.prompt` fired from inside `api()` on a 401, and every background call opts out (`pair: false`). Dismiss or never trigger the prompt and the page falls through to the fake empty state with NaN counts. Agreed fix direction: a real pairing gate in the layout (token field, where to find it, how to start the server) — never a browser prompt, never a fake ledger.
