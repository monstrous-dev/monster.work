---
type: Rule
title: Fail-closed verdicts and capped repair loops
description: Walker verdicts must fail closed (no verdict = not accepted), and repair loops must be capped with a force-advance so agents can't spin forever. Verified as par
tags: [walker, reliability]
timestamp: "2026-12-17T10:43:10.537Z"
---

# Fail-closed verdicts and capped repair loops

Walker verdicts must fail closed (no verdict = not accepted), and repair loops must be capped with a force-advance so agents can't spin forever. Verified as part of the 0.13.0 gate; treat these as invariants when modifying the graph interpreter.
