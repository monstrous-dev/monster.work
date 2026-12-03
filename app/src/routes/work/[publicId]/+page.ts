import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import { ApiError, api } from '$lib/client/api';
import type { BoardItem } from '$lib/types';

// The item, whole; and the open items for its dependencies editor (the page works without them).
export const load: PageLoad = async ({ params, fetch }) => {
	let item;
	try {
		item = await api.item(params.publicId, { fetch });
	} catch (e) {
		// An unknown item is a 404 page, not a stack trace; anything else is a real failure.
		if (e instanceof ApiError) error(e.status, e.message);
		throw e;
	}
	let open: BoardItem[] = [];
	try {
		open = (await api.listItems({ status: 'open', fetch })).items.filter((i) => i.publicId !== params.publicId);
	} catch {
		/* the editor simply offers nothing to pick */
	}
	return { item, open };
};
