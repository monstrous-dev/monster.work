---
type: Learning
title: "Midday gauntlet: the fetchable bar and the round-1 verdict"
description: "Gauntlet loop on the Midday restyle (2026-12-03). **Bar (fetchable):** Midday's live marketing site at 1440×900 (`C:/Users/PTW/ego/midday-bar/site-hero.png` — n"
tags: [design, gauntlet, midday, monster.work, vision]
timestamp: "2026-12-03T22:23:29.065Z"
---

# Midday gauntlet: the fetchable bar and the round-1 verdict

Gauntlet loop on the Midday restyle (2026-12-03). **Bar (fetchable):** Midday's live marketing site at 1440×900 (`C:/Users/PTW/ego/midday-bar/site-hero.png` — near-black `#0d0d0d`, white serif display, grey body, white primary button, bordered pill chips) and the embedded dashboard mock in the same page (`app-mock.png` — the app language: Geist sans, dark canvas, lighter card surfaces, hairline borders, sidebar icon rail, bordered square control pills, square tag chips with icons, tabular metrics, chat composer as hero). `app.midday.ai` itself is a dead Railway route behind a misrouted login — not usable as a bar.

**Round 1 verdict (harsh vision critic, blind-ish A/B): light 6/10, dark 7/10.** Hard requirements passed: light default, toggle in nav, Geist sans-only in the app, zinc monochrome. Failed: square tag badges (status rendered as coloured dots, not bordered chips). Ranked gaps: (1) canvas density — ours dies at ~45% height where Midday fills edge-to-edge with bordered modules in a tight repeated rhythm; (2) the hero interaction — conductor replies are bare paragraphs, composer flat, Send washed-out grey; (3) accent discipline — traffic-light green/amber/red dots on a zinc system that expresses status with square grey chips and mono type; plus radius inventory all over the place (4/6/8/10/12px) and inconsistent control heights.

**Method that worked:** capture OUR screens in both modes + the reference, hand both sets to the `vision-agent` with a strict output format (per-screen verdict, two scores with three grounded reasons each, biggest gap, next two ranked, every visible defect, hard-requirements PASS/FAIL). It found a real bug (toggle label disagreeing with the mode across screens) that code review had missed. Loop: builder closes ranked gaps → fresh critic on fresh screenshots → repeat until ≥9/10 both modes.
