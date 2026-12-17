---
type: Rule
title: Hide new rail-col children in the collapsed 56px sidebar strip
description: Elements appended inside `<aside class="rail-col">` must be explicitly hidden when the sidebar is collapsed to its 56px strip, via a `.work-types… .is-railcol-c
tags: [frontend, css, layout, sidebar]
resource: app/src/app.css
timestamp: "2026-12-16T12:31:00.691Z"
---

# Hide new rail-col children in the collapsed 56px sidebar strip

Elements appended inside `<aside class="rail-col">` must be explicitly hidden when the sidebar is collapsed to its 56px strip, via a `.work-types… .is-railcol-closed <selector> { display: none }` rule in `app.css`.

Evidence: `.rail-col-footer` pins to the bottom with `margin-top: auto` but is suppressed under `.is-railcol-closed`; verified live that it disappears when the sidebar is closed and causes no horizontal overflow.
