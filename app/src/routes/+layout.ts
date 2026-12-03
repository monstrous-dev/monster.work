import { isStaticBuild } from '$lib/adapter';

// Static build = the hosted SPA: one client-rendered shell (adapter-static's spa.html fallback)
// that talks REST to the local server. The local server (adapter-node) keeps SSR on. Nothing is
// prerendered in either mode.
export const prerender = false;
export const ssr = !isStaticBuild;
