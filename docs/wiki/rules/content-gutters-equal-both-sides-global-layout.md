---
type: Rule
title: Content gutters are equal on both sides and owned by the global layout file
description: "Convention: the content container's default horizontal gutter must be symmetric (same left and right), and that default is defined once in the global layout fil"
tags: [layout, design-system, css, user-preference]
resource: app/src/routes/+layout.svelte
timestamp: "2026-12-16T11:34:42.201Z"
---

# Content gutters are equal on both sides and owned by the global layout file

Convention: the content container's default horizontal gutter must be symmetric (same left and right), and that default is defined once in the global layout file — not patched per page. When a page looks off-center, fix the shared layout default and let pages inherit it.

Evidence: the user asked to make the gutters equal on both sides on one screenshot AND explicitly said "this needs to be managed by our global layout file that this is the default pattern for the gutter in the content container", then followed up asking for "the gutter needs to be same on both sides" on other pages.
