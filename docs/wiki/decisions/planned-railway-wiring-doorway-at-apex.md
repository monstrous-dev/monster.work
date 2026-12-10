---
type: Decision
title: "Planned Railway wiring: Doorway at apex, App at app.monster.work"
description: "Domain plan: `monster.work` apex → Doorway (site service), `app.monster.work` → App service. Note the App surface will deploy as a page that loads but cannot re"
tags: [railway, dns, architecture]
timestamp: "2026-12-10T11:17:53.415Z"
---

# Railway wiring, live (2026-12-03): Doorway at monster.work apex, App surface at app.monster.work

LIVE: project [430e0d67](https://railway.com/project/430e0d67-a694-45fd-b416-eaffc63f03bd), services `site` (nginx, Doorway) and `app` (multi-stage Docker build of the adapter-static SPA, nginx, SPA fallback). Domains attached with **target port 80** (502 without it — Railway's router needs the explicit port) and GoDaddy DNS wired via the godaddy-railway-dns skill: apex CNAME **flattened to an A record** (GoDaddy rejects apex CNAMEs; GoDaddy also auto-restores the parked `A @` if cleared without a replacement — clear and put in one pass), CNAME `app`, TXT `_railway-verify` records. Verified + certs valid; both URLs serve 200.

The hosted SPA bakes `PUBLIC_API_ORIGIN=http://127.0.0.1:47190` at build time (Docker ARG in app/Dockerfile — moved from the old 5190 when the local server settled on 47190) — it calls the operator's local server with the pairing token (ADR-0017); nothing stateful lives on Railway (fail closed). The LOCAL server must run with `APP_ORIGIN=https://app.monster.work` for the allowlist to accept the hosted surface.
