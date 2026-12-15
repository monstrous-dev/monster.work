---
type: Learning
title: "FolderPicker winexe crash: Console.OutputEncoding throws without a console — write UTF-8 to the pipe"
description: "`FolderPicker.exe` is compiled `-target:winexe` and the server spawns it with piped stdio + `windowsHide` — a GUI-subsystem process has NO console, and `Console"
tags: [folder-picker, windows, native, winexe]
timestamp: "2026-12-15T13:59:13.911Z"
---

# FolderPicker winexe crash: Console.OutputEncoding throws without a console — write UTF-8 to the pipe

`FolderPicker.exe` is compiled `-target:winexe` and the server spawns it with piped stdio + `windowsHide` — a GUI-subsystem process has NO console, and `Console.OutputEncoding = Encoding.UTF8` calls `SetConsoleOutputCP`, which throws `IOException: The handle is invalid` there. Every successful pick died at the final write; the UI showed the exception instead of the folder. The dialog itself worked — only the result write crashed, so the bug looked like "can't select folders".

Fix: write the result as UTF-8 bytes straight onto the stdout pipe via `new StreamWriter(Console.OpenStandardOutput(), new UTF8Encoding(false))` — works with or without a console, and preserves non-ASCII paths. `WriteOut()` guards with a catch → `Environment.Exit(3)` if the pipe is unusable. Note the built-in `csc.exe` (Framework64\v4.0.30319) only speaks C# 5: no `using var`, no interpolation.

Server-side resilience (`folder-picker.ts`): `defaultRunner` now measures `durationMs`; `nativeExeFailure(code, stderr, durationMs)` returns null (fall through to the PowerShell Explorer-style picker) when the exe crashed within 3 s — no dialog could have opened — and the old 500 only for slow failures (a dialog WAS open; a second would be a ghost). Verified the mechanism headlessly by compiling patched copies (dialog bypassed) and running them under exact spawn conditions: old → exit 0xE0434352 + "handle is invalid"; new → exit 0 with `E:\dæta.münster` intact.
