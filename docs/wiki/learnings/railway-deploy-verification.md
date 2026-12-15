---
type: Learning
title: Railway deploy verification via live bundle content
description: After a Railway deploy succeeds, spot-check the hosted SPA by grepping the served bundle chunks for new feature strings (e.g. board copy at `nodes/2`) rather th
tags: [deploy, railway]
timestamp: "2026-12-15T10:15:52.519Z"
---

# Railway deploy verification via live bundle content

After a Railway deploy succeeds, spot-check the hosted SPA by grepping the served bundle chunks for new feature strings (e.g. board copy at `nodes/2`) rather than trusting the deploy status alone. Also expect the hosted SPA to show its 'running old code — reload' toast once after each ship.
