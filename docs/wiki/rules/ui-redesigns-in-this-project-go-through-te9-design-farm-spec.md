---
type: Rule
title: "UI redesigns in this project go through te9-design-farm: Spec first, then code"
description: "When asked to redesign UI, read `E:\skills.te9.dev\te9-design-farm\SKILL.md` and follow its order: ground the audit in the actual current component + styles, wr"
timestamp: "2026-12-17T13:16:28.067Z"
---

# UI redesigns in this project go through te9-design-farm: Spec first, then code

When asked to redesign UI, read `E:\skills.te9.dev\te9-design-farm\SKILL.md` and follow its order: ground the audit in the actual current component + styles, write a **Spec**, then implement. The skill explicitly demands a Spec before implementation.

Practical consequence observed here: the audit is what surfaced the real root cause (tenant drift in a shared CSS class), so skipping it would have produced cosmetic restyling of a card whose container was the actual problem.
