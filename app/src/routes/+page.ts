import type { PageLoad } from './$types';

// The homepage is the conductor chat (chat-first). Universal load so it runs on the server locally
// and in the browser in the hosted SPA alike; the board counts are a hint for the rail, refreshed
// live by the layout — the page never blocks on them.
export const load: PageLoad = async ({ fetch }) => {
	try {
		const board = await (await fetch('/api/board')).json();
		return { board };
	} catch {
		return { board: null };
	}
};
