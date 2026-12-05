---
type: Learning
title: E2E delivery gate runs real git
description: "e2e/workflow.spec.ts tests the delivery gate against the engine's actual git: a scratch repo with a bare upstream, asserting the commit lands and upstream parit"
tags: [e2e, git, testing]
resource: app/e2e/workflow.spec.ts
timestamp: "2026-12-04T23:49:12.233Z"
---

# E2E delivery gate runs real git

e2e/workflow.spec.ts tests the delivery gate against the engine's actual git: a scratch repo with a bare upstream, asserting the commit lands and upstream parity after Approve at push level, and that Reject returns the run to queued with its reason. Don't mock git in these tests — the value is exercising the real path.
