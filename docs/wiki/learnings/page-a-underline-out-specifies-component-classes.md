---
type: Learning
title: `.page a` underline out-specifies component classes
description: "Global `app.css` styles like `.page a { text-decoration: underline }` beat flat component classes like `.work-card`; card titles rendered with underlines until "
tags: [css]
timestamp: "2026-12-15T10:09:15.985Z"
---

# `.page a` underline out-specifies component classes

Global `app.css` styles like `.page a { text-decoration: underline }` beat flat component classes like `.work-card`; card titles rendered with underlines until specificity was bumped (e.g. `.page .work-card a`). Watch for global link styles when styling card-links.
