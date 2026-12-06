---
type: Learning
title: SvelteKit resolve typing; pass base path instead
description: "SvelteKit's `resolve` is a generic function that TS won't unify with `(p: string) => string`; cleanest fix is to design APIs to take the plain `base` string fro"
tags: [sveltekit, typescript]
resource: app/src/lib/client/api.ts
timestamp: "2026-12-06T09:02:33.455Z"
---

# SvelteKit resolve typing; pass base path instead

SvelteKit's `resolve` is a generic function that TS won't unify with `(p: string) => string`; cleanest fix is to design APIs to take the plain `base` string from `$app/paths` and join paths manually rather than accepting a resolver function.
