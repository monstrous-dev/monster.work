---
type: Decision
title: "Planned Railway wiring: Doorway at apex, App at app.monster.work"
description: "Domain plan: `monster.work` apex → Doorway (site service), `app.monster.work` → App service. Note the App surface will deploy as a page that loads but cannot re"
tags: [railway, dns, architecture]
timestamp: "2026-12-03T13:03:13.015Z"
---

# Planned Railway wiring: Doorway at apex, App at app.monster.work

Domain plan: `monster.work` apex → Doorway (site service), `app.monster.work` → App service. Note the App surface will deploy as a page that loads but cannot reach the local monster.work server until W3 (CORS allowlist + pairing token, chief ADR-0017) lands in the rebuilt local server; Doorway ships fully day one.
