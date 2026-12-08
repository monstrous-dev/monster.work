---
type: Learning
title: HTTPS app cannot iframe a local http dev server
description: An https page can't iframe a local http server (mixed content), so the in-app server preview uses top-level loopback navigation to open the app in a real new br
tags: [preview, ux, browser]
timestamp: "2026-12-08T12:01:05.977Z"
---

# HTTPS app cannot iframe a local http dev server

An https page can't iframe a local http server (mixed content), so the in-app server preview uses top-level loopback navigation to open the app in a real new browser tab instead — this works everywhere. Document previews, by contrast, render in-app next to the chat via token-gated fetch and re-render when a turn touches the file.
