import type { PageLoad } from './$types';
import { api } from '$lib/client/api';

export const load: PageLoad = ({ fetch }) => api.listItems({ fetch });
