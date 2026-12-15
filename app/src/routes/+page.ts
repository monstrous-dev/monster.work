import type { PageLoad } from './$types';
import { api } from '$lib/client/api';

// The homepage is the work board: every ticket that is not closed, grouped by what it asks of
// you — needs you, in flight, filed, recently done. Universal load so it runs on the server
// locally and in the browser in the hosted SPA alike. Both answers are hints the 3 s poll
// replaces: null (never a fake zero) when a call fails, so "the board is clear" is only ever
// said after a load that answered.
export const load: PageLoad = async ({ fetch }) => {
	const [board, ledger] = await Promise.allSettled([api.board({ fetch }), api.listItems({ fetch })]);
	return {
		board: board.status === 'fulfilled' ? board.value : null,
		items: ledger.status === 'fulfilled' ? ledger.value.items : null
	};
};
