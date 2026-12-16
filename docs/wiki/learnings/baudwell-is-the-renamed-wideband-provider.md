---
type: Learning
title: Baudwell is the renamed Wideband provider
description: "The provider previously known as `wideband` was renamed to `baudwell` around Dec 14. The base URL `https://wideband.dev/v1` still works, but the provider id and"
tags: [pi, provider, baudwell]
timestamp: "2026-12-16T08:22:07.034Z"
---

# Baudwell is the renamed Wideband provider

The provider previously known as `wideband` was renamed to `baudwell` around Dec 14. The base URL `https://wideband.dev/v1` still works, but the provider id and model names changed. `deepseek-v4.1-flash-1214` verified working; `deepseek-v4.1-flash-1017` and `deepseek-v4.1-flash` are configured as fallbacks. Stale session/model references to the old name cause apparent failures — start a fresh session instead of re-logging in.
