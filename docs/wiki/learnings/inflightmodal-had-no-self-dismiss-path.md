---
type: Learning
title: InflightModal had no self-dismiss path
description: `+layout.svelte` rendered `<InflightModal />` with no `onclose`, so the full-screen overlay never went away and every page button appeared dead. The modal now o
tags: [ui, svelte, modal]
timestamp: "2026-12-17T08:14:22.578Z"
---

# InflightModal had no self-dismiss path

`+layout.svelte` rendered `<InflightModal />` with no `onclose`, so the full-screen overlay never went away and every page button appeared dead. The modal now owns a `dismissed` flag; `onclose` remains an optional signal but is never the only exit. Rule of thumb: any blocking overlay must own its own visibility, not depend on the parent passing a close callback.
