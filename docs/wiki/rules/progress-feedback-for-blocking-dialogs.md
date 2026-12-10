---
type: Rule
title: Give progress feedback for any blocking native dialog launch
description: Whenever a UI action hands off to a blocking OS-native dialog (folder picker, file picker, print), immediately switch the trigger to a busy state and add a stat
tags: [frontend, ux, native-dialogs]
timestamp: "2026-12-10T09:03:14.861Z"
---

# Give progress feedback for any blocking native dialog launch

Whenever a UI action hands off to a blocking OS-native dialog (folder picker, file picker, print), immediately switch the trigger to a busy state and add a status hint telling the user where the dialog may be. Evidence: the Browse button appeared broken for minutes while the dialog was actually alive but hidden; the feedback line removed the ambiguity and is cheap insurance against focus/foreground quirks on Windows.
