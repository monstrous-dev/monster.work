---
type: Learning
title: Verify deployed bundle by content, not chunk names
description: Adapters hash chunk filenames differently between builds, so confirming a deploy landed requires comparing the served bundle's *content* (walk the entry manifes
tags: [deployment, verification, railway]
timestamp: "2026-12-10T10:33:11.358Z"
---

# Verify deployed bundle by content, not chunk names

Adapters hash chunk filenames differently between builds, so confirming a deploy landed requires comparing the served bundle's *content* (walk the entry manifest to the relevant chunk and grep for a known string) rather than matching chunk file names.
