---
type: Rule
title: Restart the local server before live browser verification
description: "Applies to any release with server-side changes: when testing in the browser, first confirm the local server on 47190 is running the new build (restart it after"
tags: [testing, releases]
timestamp: "2026-12-10T14:05:19.622Z"
---

# Restart the local server before live browser verification

Applies to any release with server-side changes: when testing in the browser, first confirm the local server on 47190 is running the new build (restart it after building). Evidence: the 0.6.4 `/new` fix appeared broken in-browser until restart revealed the server was still on 0.6.2.
