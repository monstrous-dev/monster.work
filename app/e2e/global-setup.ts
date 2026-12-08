import fs from 'node:fs';

// Fresh ledger for a fresh server. When Playwright reuses a server from a previous run
// (reuseExistingServer), its SQLite file is already open — never delete underneath it.
export default async () => {
	try {
		const r = await fetch('http://127.0.0.1:47290/healthz');
		if (r.ok) return; // reused server → keep its ledger
	} catch {
		// nothing listening → the dir is ours to wipe
	}
	fs.rmSync('e2e/.ledger', { recursive: true, force: true });
};
