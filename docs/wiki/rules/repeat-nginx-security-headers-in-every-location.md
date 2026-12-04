---
type: Rule
title: Repeat nginx security headers in every location that sets add_header
description: nginx inherits the server block's `add_header` directives into a location **only when that location declares no `add_header` of its own**. A location that sets 
tags: [nginx, security-headers, deploy, railway, convention]
timestamp: "2026-12-03T22:12:31.242Z"
---

# Repeat nginx security headers in every location that sets add_header

nginx inherits the server block's `add_header` directives into a location **only when that location declares no `add_header` of its own**. A location that sets `Cache-Control` therefore silently drops `X-Frame-Options`, `X-Content-Type-Options` and `Referrer-Policy` — and the location that usually sets `Cache-Control` is `location ~* \.(?:html)$`, i.e. the HTML document itself, the one response that needs `X-Frame-Options: DENY` most.

## Rule

In every `location` that has an `add_header`, re-declare all the security headers next to it. Verify with `curl -sI https://host/` (not only a sub-asset): the document's headers must include `x-frame-options: DENY`, `x-content-type-options: nosniff` and `referrer-policy`.

## Evidence

Both `app/nginx.conf` and `site/nginx.conf` had this defect until 2026-12-03: `curl -I https://monster.work/` and `https://app.monster.work/` returned only `Cache-Control: no-cache`. Fixed in commit `da3f3b4` by repeating the three headers inside the `\.html$`, `/_app/` and `/fonts/` locations; confirmed live afterwards. `nginx -t` cannot catch this — it is a semantics trap, not a syntax error — so the `curl -I` check on the deployed document is the gate.

The same applies to any future nginx config in the monorepo (a `return`-only location such as `/healthz` is fine: it inherits).
