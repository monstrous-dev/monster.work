import type { PageLoad } from './$types';
import { api } from '$lib/client/api';
import type { ProjectWithInsights, ToolInfo } from '$lib/types';

// The Tools tab: every toggleable tool + the registered projects with their composition-map
// summaries (the SFE tool's per-project scan table). A lost server is a message, not a crash.
export const load: PageLoad = async ({ fetch }) => {
	try {
		const state = await api.tools({ fetch });
		return { tools: state.tools, projects: state.projects, error: null as string | null };
	} catch {
		return {
			tools: [] as ToolInfo[],
			projects: [] as ProjectWithInsights[],
			error: 'Lost the local server — tools are unreachable right now.'
		};
	}
};
