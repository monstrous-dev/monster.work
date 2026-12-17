---
type: Rule
title: Server tests that 5s-timeout in the parallel run are a known flake
description: `pnpm test` occasionally reports a couple of server tests hitting the 5s timeout when run in parallel; they pass solo and on an immediate full re-run. Treat a s
timestamp: "2026-12-17T07:42:11.141Z"
---

# Server tests that 5s-timeout in the parallel run are a known flake

`pnpm test` occasionally reports a couple of server tests hitting the 5s timeout when run in parallel; they pass solo and on an immediate full re-run. Treat a small cluster of 5s timeouts as environmental and re-run before investigating — don't attribute them to an unrelated frontend change.

Evidence: the 0.11.0 gate run (747 tests) showed two one-off server timeouts that cleared on re-run.
