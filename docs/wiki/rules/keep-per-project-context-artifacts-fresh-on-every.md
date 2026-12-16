---
type: Rule
title: Keep per-project context artifacts fresh on every lifecycle event and inject them everywhere
description: A generated project artifact like `.monster/sfe.json` is only useful if it stays current and reaches every prompt path. Refresh it on registration, intake, and 
tags: [conventions, context, projects]
timestamp: "2026-12-15T12:45:22.496Z"
---

# Keep per-project context artifacts fresh on every lifecycle event and inject them everywhere

A generated project artifact like `.monster/sfe.json` is only useful if it stays current and reaches every prompt path. Refresh it on registration, intake, and completed runs, then surface it in `list_projects`, grilling/classification context, item chats, direct-session prompts, and run specs — plus show its derived counts in the Projects table.

Use this checklist for any future per-project context file: (1) a deterministic writer/CLI, (2) refresh hooks at lifecycle boundaries, (3) injection into all context builders, (4) a UI-visible summary so staleness is noticeable.
