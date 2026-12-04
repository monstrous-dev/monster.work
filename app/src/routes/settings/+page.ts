import type { PageLoad } from './$types';
import { api, type SettingsInfo } from '$lib/client/api';
import { parseSettingsTab } from '$lib/client/settings-url';
import type { HarnessInfo } from '$lib/types';

// Settings, one tab at a time (gauntlet r5, 2a): `?tab=` picks the tab — an unknown one is the
// default, never an error. Every read is caught: the page keeps its tab bar and shows one line
// with a Retry instead of an error page, so a server that is starting up or briefly away never
// turns Settings into a red screen.
export const load: PageLoad = async ({ url, fetch }) => {
	async function read<T>(p: Promise<T>): Promise<{ value: T | null; error: string | null }> {
		try {
			return { value: await p, error: null };
		} catch (e) {
			return { value: null, error: e instanceof Error ? e.message : String(e) };
		}
	}

	const settings = await read(api.settings({ fetch }));
	// the runtime is only worth asking for once the server has answered at all
	const harness = settings.value ? await read(api.harness({ fetch })) : { value: null, error: null };
	return {
		tab: parseSettingsTab(url.searchParams.get('tab')),
		info: settings.value as SettingsInfo | null,
		harness: harness.value as HarnessInfo | null,
		failure: settings.error ?? harness.error
	};
};
