import type { PageLoad } from './$types';
import { api } from '$lib/client/api';
import type { BoardItem, ProjectWithInsights, ToolsState } from '$lib/types';

// The open items, for the "blocked by" picker; the registered projects, for the target select;
// the tools state, so the form knows whether the SFE tool auto-assigns the composition or the
// grilling session has to ask for it. The form works without any of them.
export const load: PageLoad = async ({ fetch }) => {
	const fallback = {
		open: [] as BoardItem[],
		projects: [] as ProjectWithInsights[],
		tools: null as ToolsState | null
	};
	try {
		const [items, projects] = await Promise.all([api.listItems({ status: 'open', fetch }), api.projects({ fetch })]);
		const tools = await api.tools({ fetch }).catch(() => null);
		return { open: items.items, projects: projects.projects, tools };
	} catch {
		return fallback;
	}
};
