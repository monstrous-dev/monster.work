---
type: Rule
title: Match chief's gutter via .page inset, wrap all page roots
description: Chief's gutter = main padding + 30px extra inset inside .home-main children (14px log + 16px greeting card). Apply the equivalent inset via the shared `.page` c
tags: [frontend, design]
timestamp: "2026-12-15T19:29:30.201Z"
---

# Match chief's gutter via .page inset, wrap all page roots

Chief's gutter = main padding + 30px extra inset inside .home-main children (14px log + 16px greeting card). Apply the equivalent inset via the shared `.page` container at desktop widths, and ensure every surface uses `.page` as root — work/settings/intate pages previously didn't, breaking the shared gutter rule.
