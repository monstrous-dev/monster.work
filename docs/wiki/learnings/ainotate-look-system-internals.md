---
type: Learning
title: AInotate look system internals
description: AInotate's `--look` flag accepts installed look packages; the `neat` look mentioned in docs is a hypothetical example name with no PyPI package. Per-mark `color
tags: [ainotate, styling]
timestamp: "2026-12-06T09:58:54.308Z"
---

# AInotate look system internals

AInotate's `--look` flag accepts installed look packages; the `neat` look mentioned in docs is a hypothetical example name with no PyPI package. Per-mark `color` accepts `#hex` or CSS colors. Badge boxes are sized `1.25u` and positioned by the planner — custom looks draw their own smaller shapes inside that box. Custom looks can be injected into the tool env with `uv --with` pointing at a local package, no publish needed.
