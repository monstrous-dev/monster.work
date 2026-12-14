---
type: Learning
title: Boot-time schema migrations move direct sessions into pi's native store
description: On server start, if a pending schema migration exists it fires automatically. The schema 10 migration on boot moved 2 direct session files into pi's native sess
tags: [migrations, sessions]
timestamp: "2026-12-10T13:28:03.659Z"
---

# Boot-time schema migrations move direct sessions into pi's native store

On server start, if a pending schema migration exists it fires automatically. The schema 10 migration on boot moved 2 direct session files into pi's native session store, after which `/resume` in pi shows them.
