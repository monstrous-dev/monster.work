import { defineConfig, devices } from '@playwright/test';
import path from 'node:path';

// E2E for the local server (adapter-node build), per docs: the same journeys a user drives.
// The server under test is isolated from the real one:
//   • port 47290 — the real always-up server owns 47190;
//   • MONSTER_WORK_HOME → e2e/.ledger — a throwaway ledger, never ~/.monster.work;
//   • MONSTER_NO_PROCESSOR=1 — the built-in test seam; no run ever starts mid-test;
//   • MONSTER_LOCAL_UI=1 — the e2e journeys drive the pages; a real run is API-only;
//   • APP_ORIGIN=http://127.0.0.1:47291 — a deterministic "hosted SPA" origin for gate tests.
const PORT = 47290;
const BASE = `http://127.0.0.1:${PORT}`;

export default defineConfig({
	testDir: './e2e',
	timeout: 30_000,
	expect: { timeout: 5_000 },
	// One shared server + one ledger: sequential and deterministic beats parallel here.
	fullyParallel: false,
	workers: 1,
	retries: process.env.CI ? 2 : 0,
	reporter: [['list'], ['html', { open: 'never' }]],
	globalSetup: './e2e/global-setup.ts',
	use: {
		baseURL: BASE,
		trace: 'on-first-retry',
		screenshot: 'only-on-failure'
	},
	webServer: {
		command: 'node build/index.js',
		url: `${BASE}/healthz`,
		reuseExistingServer: !process.env.CI,
		timeout: 30_000,
		env: {
			PORT: String(PORT),
			HOST: '127.0.0.1',
			MONSTER_WORK_HOME: path.resolve('e2e/.ledger'),
			MONSTER_NO_PROCESSOR: '1',
			MONSTER_NO_DEMO: '1',
			// the e2e journeys drive the pages; a real run is API-only
			MONSTER_LOCAL_UI: '1',
			APP_ORIGIN: 'http://127.0.0.1:47291'
		}
	},
	projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }]
});
