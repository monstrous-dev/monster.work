---
type: Learning
title: Orphan servers on the port defeat launch guards
description: "A launch guard found the port held by an orphan server from an earlier build (15:15) whose manifest chunks had been replaced by the current rebuild — a quick ne"
tags: [deploy, gotcha]
timestamp: "2026-12-17T16:28:35.404Z"
---

# Orphan servers on the port defeat launch guards

A launch guard found the port held by an orphan server from an earlier build (15:15) whose manifest chunks had been replaced by the current rebuild — a quick netstat probe missed it. Always do a proper stop (verify the listener is actually gone) before fresh build → start, not just a port probe.
