---
type: Learning
title: ADR numbering for chief/new-project chain
description: FINAL mapping for the monster.work chain: ADR-0019 zeroshot core, ADR-0020 in-process pi embed, ADR-0021 zeroshot-native thin manager + named profiles
tags: [adr, numbering, adr-0019, adr-0020, adr-0021]
resource: docs/wiki/decisions/index.md
timestamp: "2026-12-15T12:10:19.942Z"
---

# ADR numbering for chief/new-project chain

FINAL mapping (2026-12-03, stamped on the decision records and docs/wiki/decisions/index.md):

- **ADR-0019** — monster.work app core: zeroshot execution core (zeroshot runs, native JSON graph profiles, fresh rebuild). Record: `docs/wiki/decisions/monster-work-app-core-zeroshot-execution.md`.
- **ADR-0020** — in-process pi embed (Jantje pattern) for backend intelligence. Record: `docs/wiki/decisions/in-process-pi-embed-jantje-pattern.md`; code ref: `app/src/lib/server/pi.ts` header.
- **ADR-0021** — zeroshot-native thin manager + named zeroshot profiles. Record: `docs/wiki/decisions/zeroshot-native-thin-manager-for-monster-work.md`; code ref: `app/src/lib/server/db.ts` (the `work_items.profile` column — migration v4's `ALTER TABLE`, and the fresh v4 table shape).

Earlier draft said 0019/0020 only, with 0021 belonging to another chain — superseded: 0021 here is the thin-manager ADR for this project's chain; scout's other-chain 0021/0023 hits were unrelated.
