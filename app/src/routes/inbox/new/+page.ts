import type { PageLoad } from './$types';
import { api } from '$lib/client/api';
import type { BoardItem, ProjectWithInsights } from '$lib/types';

// The open items, for the "blocked by" picker; the registered projects, for the target select.
// The form works without either.
export const load: PageLoad = async ({ fetch }) => {
	const fallback = { open: [] as BoardItem[], projects: [] as ProjectWithInsights[] };
	try {
		const [items, projects] = await Promise.all([api.listItems({ status: 'open', fetch }), api.projects({ fetch })]);
		return { open: items.items, projects: projects.projects };
	} catch {
		return fallback;
	}
};
