---
type: Learning
title: winexe helpers must avoid Console APIs when server-spawned
description: "Child processes spawned by the server (e.g. `FolderPicker.exe`, a `-target:winexe`) run with piped stdio and **no console**; any call to `Console.OutputEncoding"
tags: [windows, folder-picker, gotcha]
timestamp: "2026-12-15T14:00:01.919Z"
---

# winexe helpers must avoid Console APIs when server-spawned

Child processes spawned by the server (e.g. `FolderPicker.exe`, a `-target:winexe`) run with piped stdio and **no console**; any call to `Console.OutputEncoding` (or similar console APIs) throws `IOException: The handle is invalid` (exit `0xE0434352`). Always write results via `OpenStandardOutput()` + raw UTF-8 bytes instead of console APIs — works with or without a console and preserves non-ASCII paths.
