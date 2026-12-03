---
type: Learning
title: "zeroshot 7.0.1 has no --profile flag: profiles are cluster configs via --config"
description: ADR-0019/0021 speak of named zeroshot profiles, but `zeroshot run --help` (7.0.1) has no `--profile`. A profile is a *cluster config*, selected with `--config <
tags: [zeroshot, monster-work, adr-0021]
timestamp: "2026-12-03T15:01:56.617Z"
---

# zeroshot 7.0.1 has no --profile flag: profiles are cluster configs via --config

ADR-0019/0021 speak of named zeroshot profiles, but `zeroshot run --help` (7.0.1) has no `--profile`. A profile is a *cluster config*, selected with `--config <name|path>` (default `conductor-bootstrap`, also `settings.defaultConfig`). `resolveConfigPath` (lib/start-cluster-config.js): an absolute path or `./`/`../` is taken as-is; a bare name resolves ONLY inside the package's own `cluster-templates/` (today just `conductor-bootstrap`); `zeroshot config list` shows them. monster.work's `profileConfigArg` (app/src/lib/server/zeroshot.ts) therefore: an authored `~/.monster.work/profiles/<name>.json` wins (passed as an absolute path, survives `zeroshot update`); `default` = no flag; otherwise the bare name, which fails honestly until that config exists. Names must match `^[a-z][a-z0-9-]*$` so nothing can read as a CLI option.

Also found: phase 1's gate 403'd every same-origin browser POST (browsers send `Origin` on same-origin POST/GET-with-mode-cors); `gate.ts` now passes `http://<loopback host>` as same-origin (`isSameOrigin`).
