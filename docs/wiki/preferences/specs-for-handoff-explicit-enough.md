---
type: Preference
title: Specs for handoff must be explicit enough for a weaker model
description: "The user sometimes asks for a spec only, with no code changes, written so a less capable LLM can carry it out. Such a spec should include:"
tags: [specs, workflow]
timestamp: "2026-12-08T10:52:50.892Z"
---

# Specs for handoff must be explicit enough for a weaker model

The user sometimes asks for a spec only, with no code changes, written so a less capable LLM can carry it out. Such a spec should include:

- the exact files to touch and the text to write
- the tests to add
- verification commands
- acceptance criteria
- what is out of scope
- an instruction not to start or stop any servers
