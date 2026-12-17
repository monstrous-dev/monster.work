---
type: Learning
title: "App version is sourced from CHANGELOG[0]"
description: "The app version has a single source of truth: the first entry of `CHANGELOG` (imported into `+layout.svelte`, derived as `appVersion`). Any UI that needs to dis"
tags: [frontend, versioning, changelog]
resource: app/src/lib/client/changelog.ts
timestamp: "2026-12-16T12:31:00.640Z"
---

# App version is sourced from CHANGELOG[0]

The app version has a single source of truth: the first entry of `CHANGELOG` (imported into `+layout.svelte`, derived as `appVersion`). Any UI that needs to display the version should read it from there rather than hardcoding a string, so it updates automatically when a new release entry is added.

Used by the right-sidebar footer, which renders `work in progress · v{appVersion}`.
