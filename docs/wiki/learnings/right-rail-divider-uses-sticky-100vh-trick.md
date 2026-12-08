---
type: Learning
title: Right rail divider uses sticky 100vh trick
description: "The right sidebar hairline (`.rail-col`) is made full-height by `position: sticky; height: 100vh` with a negative top margin pulling it over main's padding — a "
tags: [frontend, layout]
timestamp: "2026-12-08T21:01:40.830Z"
---

# Right rail divider uses sticky 100vh trick

The right sidebar hairline (`.rail-col`) is made full-height by `position: sticky; height: 100vh` with a negative top margin pulling it over main's padding — a plain 100% height is ~20px short at the bottom. Equal 28px grid gutters on both sides of the divider match main's left padding; closed state zeroes the gap.
