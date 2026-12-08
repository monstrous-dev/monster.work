import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll } from 'vitest';

// ——— A private home for every test run ———
// Nothing in a test may open, migrate or write the operator's real ~/.monster.work. Each run gets
// a fresh temp home; an explicit MONSTER_WORK_HOME from the caller still wins.
//
// ORDER IS THE WHOLE FIX (2026-12-03): $lib/server/env computes its exported `env` singleton from
// process.env the moment the module is evaluated, and $lib/server/db imports it. A STATIC import
// of db here was hoisted above the assignment below, so env.dbPath froze to the real
// ~/.monster.work/monster.db and every test that reached the db() singleton (home.test.ts → the
// conductor's file_work → createWorkItem) wrote junk rows into the production ledger — which the
// always-on processor then classified and auto-ran. So nothing from $lib may be imported at the
// top of this file; closeDb is imported dynamically inside afterAll, after the env is set.

const HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'monster-work-test-'));
process.env.MONSTER_WORK_HOME ??= HOME;
// The background processor is never started by a test (hooks.server.ts honours the seam).
process.env.MONSTER_NO_PROCESSOR ??= '1';
// the demo project never seeds under test — the suites assert on their own fixtures
process.env.MONSTER_NO_DEMO ??= '1';

afterAll(async () => {
	// Windows refuses to delete a file that is still open: close the singleton first, and never
	// fail a test file over a temp folder that would not go.
	try {
		const { closeDb } = await import('$lib/server/db');
		closeDb();
	} catch {
		/* already closed, or no test ever opened it */
	}
	try {
		fs.rmSync(HOME, { recursive: true, force: true, maxRetries: 3 });
	} catch {
		/* a leftover temp folder harms nothing */
	}
});
