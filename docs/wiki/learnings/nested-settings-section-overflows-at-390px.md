---
type: Learning
title: Nested .settings-section in a flex-start column overflows at 390px
description: "A `.settings-section` nested inside a flex container with `align-items: flex-start` sizes to max-content instead of the panel width, so wide content (e.g. the R"
tags: [css, mobile, frontend]
timestamp: "2026-12-15T16:27:03.897Z"
---

# Nested .settings-section in a flex-start column overflows at 390px

A `.settings-section` nested inside a flex container with `align-items: flex-start` sizes to max-content instead of the panel width, so wide content (e.g. the Runtime tab's "Recent runs" table) pokes ~23px past the panel at mobile width. Tables elsewhere were fine because they sit in intended scroll containers.

Fix: force sections to stretch within the flex column and cap wide selects (the *Runs at once* select) to its row.
