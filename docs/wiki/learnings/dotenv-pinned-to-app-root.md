---
type: Learning
title: dotenv pinned to the app root via DOTENV_CONFIG_PATH
description: "dotenv would resolve `.env` relative to the current working directory, so both entry points (start.mjs, launch.mjs) pin `DOTENV_CONFIG_PATH` to `app/.env`"
tags: [env, config, server]
resource: app/scripts/launch.mjs
timestamp: "2026-12-08T12:44:14.392Z"
---

# dotenv pinned to the app root via DOTENV_CONFIG_PATH

dotenv resolves `.env` relative to the **current working directory**, not the repo root — the original trap. As of 2026-12-08 the trap is closed at the source: `launch.mjs`'s `loadDotEnv()` pins `process.env.DOTENV_CONFIG_PATH` to `path.join(APP_ROOT, '.env')` (APP_ROOT derived from launch.mjs's own location, so cwd-independent) before importing `dotenv/config`, and `start.mjs` reuses that same `loadDotEnv`. Environment vars for the server live in `app/.env` regardless of where the server was started from.

The root `.gitignore` covers `.env*` (`!.env.example`), and `app/.gitignore` also ignores `.env` directly — belt and braces; the runtime file is `app/.env` (copy from `app/.env.example`, all keys optional).
