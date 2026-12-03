// Which build this is. vite.config.ts replaces import.meta.env.ADAPTER at build time from the
// ADAPTER env var, so page options (+layout.ts) and the client can branch on it without a server import.
export type AdapterMode = 'node' | 'static';

export const ADAPTER: AdapterMode = import.meta.env.ADAPTER ?? 'node';

/** True for the hosted SPA build: no server, every page client-rendered, REST to the local server. */
export const isStaticBuild = ADAPTER === 'static';
