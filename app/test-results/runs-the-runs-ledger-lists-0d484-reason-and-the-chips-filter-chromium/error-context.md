# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: runs.spec.ts >> the runs ledger lists a seeded run with verdict, duration and reason, and the chips filter
- Location: e2e\runs.spec.ts:11:1

# Error details

```
Error: expect(locator).toBeHidden() failed

Locator:  getByRole('row', { name: /Runs seed item/ }).first()
Expected: hidden
Received: visible
Timeout:  5000ms

Call log:
  - Expect "toBeHidden" getByRole('row', { name: /Runs seed item/ }).first() with timeout 5000ms
  - waiting for getByRole('row', { name: /Runs seed item/ }).first()
    14 × locator resolved to <tr>…</tr>
       - unexpected value "visible"

```

```yaml
- 'row "Details of run #65 Runs seed item — the one the ledger shows bugfix failed 10 d ago 10 d ago 1m 00s — node ''build'' failed: type errors"':
  - 'cell "Details of run #65"'
  - cell "Runs seed item — the one the ledger shows"
  - cell "bugfix"
  - cell "failed"
  - cell "10 d ago"
  - cell "10 d ago"
  - cell "1m 00s"
  - cell "—"
  - 'cell "node ''build'' failed: type errors"'
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | import fs from 'node:fs';
  3  | import path from 'node:path';
  4  | import { DatabaseSync } from 'node:sqlite';
  5  | 
  6  | // The /runs ledger: a seeded run shows with its archetype, verdict, duration and reason; the
  7  | // status chips filter; chief parity for the cross-item overview.
  8  | 
  9  | const LEDGER = path.resolve('e2e/.ledger/monster.db');
  10 | 
  11 | test('the runs ledger lists a seeded run with verdict, duration and reason, and the chips filter', async ({ page }) => {
  12 | 	const publicId = `runs-seed-${Date.now()}`;
  13 | 	const db = new DatabaseSync(LEDGER);
  14 | 	try {
  15 | 		const item = db
  16 | 			.prepare(
  17 | 				`INSERT INTO work_items (publicId, title, spec, profile, status, deliveryLevel, blockedBy, createdAt, updatedAt)
  18 | 				 VALUES (?, 'Runs seed item — the one the ledger shows', 'Seeded for the /runs ledger spec.', 'bugfix', 'done', 'leave-local', '[]', ?, ?)`
  19 | 			)
  20 | 			.run(publicId, new Date().toISOString(), new Date().toISOString());
  21 | 		const started = new Date(Date.now() - 5 * 60_000).toISOString();
  22 | 		const finished = new Date().toISOString();
  23 | 		db.prepare(
  24 | 			`INSERT INTO runs (workItemId, runId, status, receipt, startedAt, finishedAt) VALUES (?, 'seed-runs-1', 'done', ?, ?, ?)`
  25 | 		).run(Number(item.lastInsertRowid), JSON.stringify({ summary: 'the cluster finished clean' }), started, finished);
  26 | 	} finally {
  27 | 		db.close();
  28 | 	}
  29 | 
  30 | 	await page.goto('/runs');
  31 | 	await expect(page.getByRole('heading', { name: 'Runs' })).toBeVisible();
  32 | 
  33 | 	const row = page.getByRole('row', { name: /Runs seed item/ }).first(); // newest = this run's seed
  34 | 	await expect(row).toBeVisible();
  35 | 	await expect(row).toContainText('bugfix');
  36 | 	await expect(row).toContainText('5m'); // duration ≈ the seeded 5 minutes
  37 | 	await expect(row).toContainText('the cluster finished clean');
  38 | 
  39 | 	// chips: counts include this run; the failed filter hides it
  40 | 	await expect(page.getByRole('button', { name: /all \d+/ })).toBeVisible();
  41 | 	await page.getByRole('button', { name: /^failed/ }).click();
> 42 | 	await expect(page.getByRole('row', { name: /Runs seed item/ }).first()).toBeHidden();
     |                                                                          ^ Error: expect(locator).toBeHidden() failed
  43 | 	await page.getByRole('button', { name: /^all/ }).click();
  44 | 	await expect(page.getByRole('row', { name: /Runs seed item/ }).first()).toBeVisible();
  45 | 
  46 | 	// a run with a failing verdict shows its reason, not its summary
  47 | 	const db2 = new DatabaseSync(LEDGER);
  48 | 	try {
  49 | 		const row = db2.prepare(`SELECT id FROM work_items WHERE publicId = ?`).get(publicId) as { id: number };
  50 | 		db2
  51 | 			.prepare(
  52 | 				`INSERT INTO runs (workItemId, runId, status, receipt, startedAt, finishedAt) VALUES (?, 'seed-runs-2', 'failed', ?, ?, ?)`
  53 | 			)
  54 | 			.run(
  55 | 				row.id,
  56 | 				JSON.stringify({ summary: 'the build ran', error: "node 'build' failed: type errors" }),
  57 | 				new Date(Date.now() - 60_000).toISOString(),
  58 | 				new Date().toISOString()
  59 | 			);
  60 | 	} finally {
  61 | 		db2.close();
  62 | 	}
  63 | 	await page.reload();
  64 | 	await expect(page.getByRole('row', { name: /Runs seed item/ }).first()).toContainText("node 'build' failed");
  65 | });
  66 | 
```