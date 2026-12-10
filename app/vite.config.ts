import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';
import { execFileSync } from 'node:child_process';

// ——— The build stamp (2026-12-10) ———
// Every bundle carries the commit it was built from, so a page can tell whether the server it
// talks to is running different code: that difference is exactly "a new version is live — reload".
// git is read once, at build time; a checkout without git (a tarball) simply stamps "unknown".
function gitCommit(): string {
	try {
		return execFileSync('git', ['rev-parse', '--short=7', 'HEAD'], { encoding: 'utf8' }).trim() || 'unknown';
	} catch {
		return 'unknown';
	}
}

export const BUILD_COMMIT = gitCommit();
export const BUILD_TIME = new Date().toISOString();

// The adapter mode reaches page options (ssr/prerender in +layout.ts) as a build-time constant.
const adapter = process.env.ADAPTER ?? 'node';
// The hosted SPA's API origin is baked the same way. SvelteKit's PUBLIC_ prefix only feeds
// $env/* modules, never import.meta.env (Vite's envPrefix is VITE_), so reading it off
// import.meta.env silently gave '' — the hosted app then called its own origin and drew an empty
// ledger over it (gauntlet r4, the J5 root cause).
const publicApiOrigin = process.env.PUBLIC_API_ORIGIN ?? '';

// Dev runs on its own port (47090 — prod keeps 47190, e2e runs 47290). SvelteKit's dev server
// does NOT propagate vite's server.port into process.env.PORT, so the gate in hooks.server.ts
// would keep expecting 47190 and 421 every request on the dev port. Pin it here, before the
// sveltekit plugin resolves env.
process.env.PORT ??= '47090';
// Dev never starts its own background processor: the always-up production server owns the
// queue, and two processors polling one ledger would double-classify and race runs. Dev is
// for looking at the UI — work keeps flowing through 47190 while you develop.
process.env.MONSTER_NO_PROCESSOR ??= '1';

export default defineConfig({
	plugins: [sveltekit()],
	define: {
		'import.meta.env.ADAPTER': JSON.stringify(adapter),
		'import.meta.env.PUBLIC_API_ORIGIN': JSON.stringify(publicApiOrigin),
		'import.meta.env.BUILD_COMMIT': JSON.stringify(BUILD_COMMIT),
		'import.meta.env.BUILD_TIME': JSON.stringify(BUILD_TIME)
	},
	// Loopback only, and fail loudly when the port is taken — the Host check in hooks.server.ts
	// is pinned to PORT, so silently drifting to another port would 421 every request.
	// Dev owns 47090: the production server (scripts/start.mjs) keeps 47190, e2e runs 47290 —
	// `npm run dev` and the always-up server can run side by side without colliding.
	server: { host: '127.0.0.1', port: 47090, strictPort: true },
	preview: { host: '127.0.0.1', port: 47190 },
	test: {
		include: ['src/**/*.{test,spec}.ts'],
		// A private temp home and a silent processor for every test: see the file for why.
		setupFiles: ['./src/vitest.setup.ts'],
		environment: 'node'
	}
});
