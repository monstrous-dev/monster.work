---
type: Rule
title: Default picker folder resolution order
description: "`defaultPickerDir()` resolves the initial folder as: `$MONSTER_WORKSPACE_ROOT` if set → `E:\data.monster` if that folder exists → user home directory. Apply thi"
tags: [picker, convention, config]
timestamp: "2026-12-10T09:28:06.694Z"
---

# Default picker folder resolution order

`defaultPickerDir()` resolves the initial folder as: `$MONSTER_WORKSPACE_ROOT` if set → `E:\data.monster` if that folder exists → user home directory. Apply this same precedence for any new entry point that needs to seed a directory.

Cancelling the dialog is a normal outcome (`{picked: null}`), never an error.
