---
type: Learning
title: dotenv loads from cwd, not project root
description: The local server runs from `app/` via `scripts/start.mjs`, and `dotenv/config` resolves `.env` relative to the **current working directory**, not the repo root.
tags: [env, config, server]
resource: app/scripts/start.mjs
timestamp: "2026-12-04T10:45:00.000Z"
---

# dotenv loads from cwd, not project root

The local server runs from `app/` via `scripts/start.mjs`, and `dotenv/config` resolves `.env` relative to the **current working directory**, not the repo root. Environment vars for the server must live in `app/.env`.

The root `.gitignore` covers `.env*` (`!.env.example`), and as of 2026-12-04 `app/.gitignore` also ignores `.env` directly — belt and braces; the runtime file is `app/.env` (copy from `app/.env.example`, all keys optional).
