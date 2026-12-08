---
type: Learning
title: Self-hosted Geist fonts across app and doorway
description: app.monster.work serves Geist and Geist Mono via `@fontsource-variable` woff2 files emitted as hashed static assets by the SvelteKit build (adapter-static). No 
tags: [frontend, fonts, fonts-geist]
timestamp: "2026-12-08T22:46:20.907Z"
---

# Self-hosted Geist fonts across app and doorway

app.monster.work serves Geist and Geist Mono via `@fontsource-variable` woff2 files emitted as hashed static assets by the SvelteKit build (adapter-static). No Google Fonts or CDN requests; the browser downloads fonts from the app origin itself. The marketing doorway at monster.work separately self-hosts Geist behind nginx, keeping brand typography consistent with zero third-party font requests across the product.
