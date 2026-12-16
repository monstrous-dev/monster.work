---
type: Learning
title: MONSTER_NO_PROCESSOR=1 disables the boot sweep
description: Scratch servers started with MONSTER_NO_PROCESSOR=1 run no processor tick and therefore no mapping sweep — repairs won't happen there; dry-run the mapper agains
tags: [backend]
timestamp: "2026-12-15T19:29:30.134Z"
---

# MONSTER_NO_PROCESSOR=1 disables the boot sweep

Scratch servers started with MONSTER_NO_PROCESSOR=1 run no processor tick and therefore no mapping sweep — repairs won't happen there; dry-run the mapper against a DB copy (with WAL) instead.
