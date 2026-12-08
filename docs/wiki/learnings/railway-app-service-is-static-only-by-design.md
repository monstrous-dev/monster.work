---
type: Learning
title: Railway app service is static-only by design
description: "The Railway `app` service serves static files via nginx and takes **no app vars** — the API deliberately never leaves loopback (`127.0.0.1:5190`). Runtime confi"
tags: [railway, architecture, pairing]
timestamp: "2026-12-04T09:49:43.690Z"
---

# Railway app service is static-only by design

The Railway `app` service serves static files via nginx and takes **no app vars** — the API deliberately never leaves loopback (`127.0.0.1:47190`). Runtime configuration belongs on the local server's `.env`, not Railway.

After setting `APP_ORIGIN`, the pairing gate distinguishes origins: the configured origin returns 401 ("pair first"), any other origin returns 403 (refused).
