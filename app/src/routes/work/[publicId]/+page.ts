import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import { ApiError, api } from '$lib/client/api';

export const load: PageLoad = async ({ params, fetch }) => {
	try {
		return { item: await api.item(params.publicId, { fetch }) };
	} catch (e) {
		// An unknown item is a 404 page, not a stack trace; anything else is a real failure.
		if (e instanceof ApiError) error(e.status, e.message);
		throw e;
	}
};
