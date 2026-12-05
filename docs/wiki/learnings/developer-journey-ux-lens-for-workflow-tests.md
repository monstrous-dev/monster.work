---
type: Learning
title: Developer-journey UX lens for workflow tests
description: "Tests are now expected to cover not just correctness of workflow execution but the developer experience: shipping features, fixing bugs, understanding implement"
tags: [testing, ux, workflow]
resource: app/e2e/workflow.spec.ts
timestamp: "2026-12-04T15:24:43.072Z"
---

# Developer-journey UX lens for workflow tests

Tests are now expected to cover not just correctness of workflow execution but the developer experience: shipping features, fixing bugs, understanding implementations, and seeing how each work type (feature/bugfix/chore) flows through the workflow with quality insights.

Realized 2026-12-04 in `app/e2e/workflow.spec.ts` — the developer-persona walk asserts the UX claims, not just the API: the profile chip explains what will run (its `title` names the recipe), the gate copy is honest per delivery level, the picker offers only wired levels, a rejected item lands back in the queue with the reason visible, and a done item's feed milestone exists.
