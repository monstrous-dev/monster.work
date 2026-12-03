import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';

// The adapter mode reaches page options (ssr/prerender in +layout.ts) as a build-time constant.
const adapter = process.env.ADAPTER ?? 'node';

export default defineConfig({
	plugins: [sveltekit()],
	define: { 'import.meta.env.ADAPTER': JSON.stringify(adapter) },
	// Loopback only, and fail loudly when the port is taken — the Host check in hooks.server.ts
	// is pinned to PORT, so silently drifting to another port would 421 every request.
	server: { host: '127.0.0.1', port: 5190, strictPort: true },
	preview: { host: '127.0.0.1', port: 5190 },
	test: {
		include: ['src/**/*.{test,spec}.ts'],
		// A private temp home and a silent processor for every test: see the file for why.
		setupFiles: ['./src/vitest.setup.ts'],
		environment: 'node'
	}
});
