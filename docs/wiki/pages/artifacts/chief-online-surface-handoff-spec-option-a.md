---
type: Artifact
title: Chief online surface handoff spec (option A)
description: "Approved handoff spec for chief's two-surface architecture: static marketing homepage + hosted static SPA (`app.<domain>`) that serves chief's UI and calls the "
tags: [chief, handoff, spa, cors, security, local-first]
timestamp: "2026-12-03T12:38:51.567Z"
---

# Chief online surface handoff spec (option A)

Approved handoff spec for chief's two-surface architecture: static marketing homepage + hosted static SPA (`app.<domain>`) that serves chief's UI and calls the **local** chief server (adapter-node, loopback-only) for all APIs — no online processing. Build order: W1 doorway stopgap → W2 dual-adapter SPA build (env-selected `CHIEF_ADAPTER=static`, convert 4 superforms routes to REST) → W3 local-server hardening (CORS allowlist, preflight + `Access-Control-Allow-Private-Network`, Host/DNS-rebinding check, Jupyter-style pairing token `X-Chief-Token`) → W4 launcher/auto-start UX → W5 hosting/domain choice (Cloudflare Pages suggested).
