import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';

// The adapter mode reaches page options (ssr/prerender in +layout.ts) as a build-time constant.
const adapter = process.env.ADAPTER ?? 'node';
// The hosted SPA's API origin is baked the same way. SvelteKit's PUBLIC_ prefix only feeds
// $env/* modules, never import.meta.env (Vite's envPrefix is VITE_), so reading it off
// import.meta.env silently gave '' — the hosted app then called its own origin and drew an empty
// ledger over it (gauntlet r4, the J5 root cause).
const publicApiOrigin = process.env.PUBLIC_API_ORIGIN ?? '';

export default defineConfig({
	plugins: [sveltekit()],
	define: {
		'import.meta.env.ADAPTER': JSON.stringify(adapter),
		'import.meta.env.PUBLIC_API_ORIGIN': JSON.stringify(publicApiOrigin)
	},
	// Loopback only, and fail loudly when the port is taken — the Host check in hooks.server.ts
	// is pinned to PORT, so silently drifting to another port would 421 every request.
	server: { host: '127.0.0.1', port: 47190, strictPort: true },
	preview: { host: '127.0.0.1', port: 47190 },
	test: {
		include: ['src/**/*.{test,spec}.ts'],
		// A private temp home and a silent processor for every test: see the file for why.
		setupFiles: ['./src/vitest.setup.ts'],
		environment: 'node'
	}
});
