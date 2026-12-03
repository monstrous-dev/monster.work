import type { PageLoad } from './$types';
import { api } from '$lib/client/api';
import type { BoardItem } from '$lib/types';

// The open items, for the "blocked by" picker. The form works without them.
export const load: PageLoad = async ({ fetch }) => {
	try {
		const r = await api.listItems({ status: 'open', fetch });
		return { open: r.items };
	} catch {
		return { open: [] as BoardItem[] };
	}
};
