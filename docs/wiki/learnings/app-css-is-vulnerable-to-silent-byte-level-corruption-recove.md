---
type: Learning
title: app.css is vulnerable to silent byte-level corruption; recover via git HEAD + selective re-apply
description: A working copy of `app.css` was found byte-corrupted across the whole file (e.g. `/*` comment openers lost, periods morphing into random letters), with no obvio
tags: [css, recovery, git]
timestamp: "2026-12-08T22:40:20.192Z"
---

# app.css is vulnerable to silent byte-level corruption; recover via git HEAD + selective re-apply

A working copy of `app.css` was found byte-corrupted across the whole file (e.g. `/*` comment openers lost, periods morphing into random letters), with no obvious cause. The fix: restore the clean copy from git HEAD (commit `7a937a2`) and re-apply only the intended round's deltas via precise edits, rather than patching the damaged file.
