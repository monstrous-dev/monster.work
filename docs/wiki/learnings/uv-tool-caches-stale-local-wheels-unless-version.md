---
type: Learning
title: uv tool caches stale local wheels unless version bumped
description: `uv tool install --with <local-dir>` reused the cached `0.1.0` wheel after `monsterlook` source changes, so renders silently used old code. Always bump the pack
tags: [uv, packaging, gotcha]
timestamp: "2026-12-06T10:02:49.493Z"
---

# uv tool caches stale local wheels unless version bumped

`uv tool install --with <local-dir>` reused the cached `0.1.0` wheel after `monsterlook` source changes, so renders silently used old code. Always bump the package version (or force reinstall) when editing `monsterlook`, then re-run the tool install.
