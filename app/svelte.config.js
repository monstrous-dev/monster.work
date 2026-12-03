import adapterNode from '@sveltejs/adapter-node';
import adapterStatic from '@sveltejs/adapter-static';

// One codebase, two shapes (ADR-0018). ADAPTER=node (default) is the local server on
// 127.0.0.1:5190; ADAPTER=static freezes the same app into the hosted SPA (app.monster.work)
// that remote-controls the local server through the seam in hooks.server.ts (ADR-0017).
// vite.config.ts mirrors this choice into +layout.ts (ssr off, prerender off in static mode).

const mode = process.env.ADAPTER ?? 'node';
if (mode !== 'node' && mode !== 'static') {
	throw new Error(`ADAPTER must be "node" or "static", got "${mode}"`);
}

/** @type {import('@sveltejs/kit').Config} */
const config = {
	// Svelte 5 runes everywhere — no legacy mode (stack prefs §8).
	compilerOptions: { runes: true },
	kit: {
		adapter:
			mode === 'static'
				? // The hosted SPA: one shell, every route client-rendered, REST to the local server.
					adapterStatic({ fallback: 'spa.html', strict: false })
				: adapterNode()
	}
};

export default config;
