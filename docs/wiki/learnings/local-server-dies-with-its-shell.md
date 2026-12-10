---
type: Learning
title: Local server dies with its shell
description: "The local dev/prod server on `127.0.0.1:47190` gets killed when its parent shell exits, causing `ERR_CONNECTION_REFUSED` failures that surface in the UI as "Fai"
tags: [dev-server, gotcha]
timestamp: "2026-12-10T11:19:52.434Z"
---

# Local server dies with its shell

The local dev/prod server on `127.0.0.1:47190` gets killed when its parent shell exits, causing `ERR_CONNECTION_REFUSED` failures that surface in the UI as "Failed to fetch" on buttons. Always check/restart the server before debugging such fetch errors.
