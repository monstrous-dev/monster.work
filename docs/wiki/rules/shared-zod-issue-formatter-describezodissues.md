---
type: Rule
title: "Shared zod-issue formatter: import describeZodIssues from $lib/server/validation, never re-implement"
description: 400 error strings from zod safeParse failures must come from describeZodIssues in $lib/server/validation — never a local copy of the formatter.
tags: [backend, zod, deduplication, sveltekit]
resource: app/src/lib/server/validation.ts
timestamp: "2026-12-03T21:01:26.255Z"
---

# Shared zod-issue formatter: import describeZodIssues from $lib/server/validation, never re-implement

## Rule

Any route/server module that maps zod `safeParse` failures to a 400 error string MUST call `describeZodIssues` from `src/lib/server/validation.ts` — never define a local issue-formatting helper.

## Applies to

Every `$lib/server/*` module or route that parses request bodies with zod. Currently: intake.ts, grill.ts, chat.ts, home.ts, and the `/api/items/[publicId]` routes (blocked-by, classify, delivery, note) — future ones too.

## Rationale

Phase 2 originally copy-pasted a byte-identical `describe(issues: ZodIssue[]): string` into 3 server modules (validator-code rejection, run #43 iteration 3). Deduplicated into `validation.ts` (format: `path.segments: message`, joined with `'; '`), covered by `validation.test.ts` (5 tests). One 400 message format = consistent API surface, single place to change.
