import type { PageLoad } from './$types';
import { api } from '$lib/client/api';
import type { HarnessInfo, UiPresence } from '$lib/types';

// Settings, plus the System view (what runs the work, the processor, the live runs, and whether
// this webapp counts as open). The system facts are refreshed by the page; the load only starts them.
export const load: PageLoad = async ({ fetch }) => {
	const info = await api.settings({ fetch });
	let harness: HarnessInfo | null = null;
	let presence: UiPresence | null = null;
	try {
		[harness, presence] = await Promise.all([api.harness({ fetch }), api.presence({ fetch })]);
	} catch {
		/* the System card shows the failure and a retry */
	}
	return { info, harness, presence };
};
