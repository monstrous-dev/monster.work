---
type: Learning
title: CSS comment markers vanish in minified prod bundle
description: "Verifying a deployed CSS change by grepping for a marker string that lived in a CSS comment fails: minification strips comments. Verify against a real rule sele"
tags: [css, deploy, verification]
timestamp: "2026-12-21T15:46:46.486Z"
---

# CSS comment markers vanish in minified prod bundle

Verifying a deployed CSS change by grepping for a marker string that lived in a CSS comment fails: minification strips comments. Verify against a real rule selector instead (e.g. `.m-user` carrying `align-items:flex-start`).
