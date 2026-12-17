---
type: Learning
title: "Pairing in OpenBase Chromium: token-fragment handoff is the reliable path"
description: "The `monster://` handshake gets auto-suppressed in the automation browser, and OpenBase's Chromium enforces **Private Network Access** for public→loopback (fixe"
tags: [pairing, e2e, chromium]
timestamp: "2026-12-17T14:56:33.813Z"
---

# Pairing in OpenBase Chromium: token-fragment handoff is the reliable path

The `monster://` handshake gets auto-suppressed in the automation browser, and OpenBase's Chromium enforces **Private Network Access** for public→loopback (fixed by parity policy; the app already sends correct PNA headers). Token-fragment handoff works reliably — prefer it for e2e pairing.
