import type { PageLoad } from './$types';
import { api } from '$lib/client/api';

// The homepage is the conductor chat (chat-first). Universal load so it runs on the server locally
// and in the browser in the hosted SPA alike; the board counts are a hint for the rail, refreshed
// live by the layout — the page never blocks on them, and null (never a fake zero) when the call
// fails: "A clean ledger" is only said after a load that answered.
export const load: PageLoad = async ({ fetch }) => {
	try {
		return { board: await api.board({ fetch }) };
	} catch {
		return { board: null };
	}
};
