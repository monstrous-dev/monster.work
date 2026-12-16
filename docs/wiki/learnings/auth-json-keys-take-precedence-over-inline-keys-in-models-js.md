---
type: Learning
title: auth.json keys take precedence over inline keys in models.json
description: "In `~/.pi/agent/`, a key stored in `auth.json` overrides an inline `apiKey` in `models.json` for the same provider. Convention adopted: keep all secrets in `aut"
tags: [pi, config, secrets]
timestamp: "2026-12-16T08:22:07.084Z"
---

# auth.json keys take precedence over inline keys in models.json

In `~/.pi/agent/`, a key stored in `auth.json` overrides an inline `apiKey` in `models.json` for the same provider. Convention adopted: keep all secrets in `auth.json`, never inline in `models.json`. Verification pattern: hit each provider's `/models` endpoint and expect 200 before declaring keys valid.
