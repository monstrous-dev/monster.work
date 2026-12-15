---
type: Entity
title: SFE sidebar notifications (bell, tray, toast)
description: The sidebar rail now carries a **notifications bell** with an unread badge. Opening it shows a tray of scan results and still-running jobs; a toast card appears
tags: [sfe, notifications, sidebar, ui]
timestamp: "2026-12-15T13:22:23.771Z"
---

# SFE sidebar notifications (bell, tray, toast)

The sidebar rail now carries a **notifications bell** with an unread badge. Opening it shows a tray of scan results and still-running jobs; a toast card appears beside the rail when a background scan finishes or fails. Pages listen for notifications and re-fetch their own counts when one arrives, so counts update without a manual refresh.

Notification noise is suppressed for *quiet* refreshes: a background re-scan only raises a notification when the resulting map actually changed. Note the **SFE tool is off by default** — enable it in Tools to get both the background scans and the projects-page controls.
