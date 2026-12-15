import { api } from '$lib/client/api';
import type { PageLoad } from './$types';

// The registry read: every registered folder with its ledger facts, plus whether the SFE tool is
// on (the row's Run SFE button shows only while it is). A lost local server is not a crash — the
// page says so and the register form still explains the gate.
export const load: PageLoad = async ({ fetch }) => {
	try {
		const [projects, tools] = await Promise.all([api.projects({ fetch }), api.tools({ fetch }).catch(() => null)]);
		return {
			projects: projects.projects,
			sfeEnabled: tools?.tools.find((t) => t.key === 'sfe')?.enabled ?? false,
			error: null as string | null
		};
	} catch {
		return {
			projects: [],
			sfeEnabled: false,
			error: 'Lost the local server — the registry is unreachable right now.'
		};
	}
};
