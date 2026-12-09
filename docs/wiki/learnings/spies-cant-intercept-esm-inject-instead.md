---
type: Learning
title: Spies can't intercept ESM imports — inject side effects instead
description: A test spy (e.g. `vi.spyOn`) cannot intercept a function imported from an ESM module; the import binding is fixed at module load. When a module calls `process.k
tags: [testing, esm, devserver]
timestamp: "2026-12-08T13:30:52.479Z"
---

# Spies can't intercept ESM imports — inject side effects instead

A test spy (e.g. `vi.spyOn`) cannot intercept a function imported from an ESM module; the import binding is fixed at module load. When a module calls `process.kill` (or similar env side effects) directly, tests can't stub it.

Fix used in `devserver.ts`: make the side effect an injectable parameter/option (the `kill` function is passed in), so the flow test injects a no-op. Prefer injectable side-effect seams over module-level calls in code that needs flow tests.
