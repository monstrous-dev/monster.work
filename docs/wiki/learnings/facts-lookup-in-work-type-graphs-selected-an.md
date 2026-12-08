---
type: Learning
title: FACTS lookup in work-type-graphs selected an unaliased column
description: The `FACTS` query in `work-type-graphs.ts` selected `version` without an `AS v` alias but the code read the row's `.v` property, so it always returned undefined
tags: [sql, work-type-graphs]
timestamp: "2026-12-06T10:53:43.418Z"
---

# FACTS lookup in work-type-graphs selected an unaliased column

The `FACTS` query in `work-type-graphs.ts` selected `version` without an `AS v` alias but the code read the row's `.v` property, so it always returned undefined → null, even though the id-branch (`BY_ID`) worked. One-character SQL alias fix.
