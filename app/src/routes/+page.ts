import { redirect } from '@sveltejs/kit';
import type { PageLoad } from './$types';

// The root is the inbox. Universal load so it redirects on the server locally and in the browser
// in the hosted SPA alike.
export const load: PageLoad = () => {
	redirect(307, '/inbox');
};
