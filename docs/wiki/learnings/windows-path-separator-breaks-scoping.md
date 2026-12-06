---
type: Learning
title: Windows path separator mismatch breaks registry scoping
description: `path.resolve` in the registry stores project paths with backslashes on Windows, while item targets and test fixtures use forward slashes. SQL `IN` comparisons 
tags: [windows, paths, registry, sql]
timestamp: "2026-12-05T13:13:05.695Z"
---

# Windows path separator mismatch breaks registry scoping

`path.resolve` in the registry stores project paths with backslashes on Windows, while item targets and test fixtures use forward slashes. SQL `IN` comparisons and `isRegisteredProject` therefore silently miss matches.

Fix convention: normalize separators (replace `\\` with `/`) on BOTH sides before any path equality/`IN` compare in SQL or storage code. Any future query joining items to the registry must do the same.
