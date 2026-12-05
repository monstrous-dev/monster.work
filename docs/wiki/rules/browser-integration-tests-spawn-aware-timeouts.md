---
type: Rule
title: Browser-integration tests need spawn-aware timeouts
description: Vitest's 5s default is too tight for tests that spawn real processes. `probeVersion` was flaky because it did four real spawns; giving it a 20s budget (assertio
timestamp: "2026-12-04T15:09:46.887Z"
---

# Browser-integration tests need spawn-aware timeouts

Vitest's 5s default is too tight for tests that spawn real processes. `probeVersion` was flaky because it did four real spawns; giving it a 20s budget (assertions unchanged) fixed it. Apply when a unit test touches child_process/spawn — raise the timeout rather than mocking, if the spawn is the behaviour under test.
