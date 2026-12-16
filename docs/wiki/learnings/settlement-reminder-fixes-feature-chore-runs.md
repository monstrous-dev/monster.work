---
type: Learning
title: Settlement reminder fixes feature/chore runs; the bugfix investigator's plan JSON is the remaining fragile edge
description: "Follow-up to the settlement-mismatch findings (2026-12-15, fresh-cycle test on a clean DB):"
tags: [structured-output, profiles, glm, fresh-cycle, bugfix-profile]
timestamp: "2026-12-15T19:28:54.395Z"
---

# Settlement reminder fixes feature/chore runs; the bugfix investigator's plan JSON is the remaining fragile edge

Follow-up to the settlement-mismatch findings (2026-12-15, fresh-cycle test on a clean DB):

**What worked:** appending a short "## FINAL MESSAGE (run settlement)" reminder to the TAIL of each bundled profile agent's `prompt.system` (worker/validator/investigator in app/src/lib/server/profiles/{feature,chore,bugfix}.json) fixed the structured_output_invalid failure mode for feature and chore runs — the same pomodoro item that failed twice settled **done** on the next run. Recency matters: the schema contract zeroshot appends sits front-of-prompt and drowns after dozens of tool turns on glm.

**What still fails:** the **bugfix profile's investigator** failed with structured_output_invalid again even with the reminder — its failure is not the settlement block but the agent's own PLAN output JSON (`outputFormat: json` + `jsonSchema` on the agent config). Five consecutive structured failures today across the audit item. Leads for a fix: simplify the investigator's jsonSchema (it demands many required fields with long descriptions), bump its model level, or switch that profile's provider. Not yet fixed.

**Fresh-cycle test result (clean DB, new dummy project `pomodoro-timer`):** feature item → built and done (timer verified ticking in a real browser, zero console errors); chore item with deliveryLevel push → review gate → approve → commit + push to the project's bare remote → done; bugfix audit item → failed 1× on the investigator plan JSON (honest failure, retryable). The orphan-ledger mapping sweep works on fresh data too.

Task store gotcha confirmed again: zeroing the app means stopping the 47190 server AND any scratch review servers (47095) before deleting `~/.monster.work/monster.db` — a forgotten scratch server holds the DB ("Device or resource busy").
