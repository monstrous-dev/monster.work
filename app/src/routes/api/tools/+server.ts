import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { listTools } from '$lib/server/tools';
import { listProjectsWithInsights } from '$lib/server/projects';

// The Tools tab's one read: every toggleable tool with its on/off state, plus the registered
// projects with their composition-map summaries (for the per-project "Scan now" table).
export const GET: RequestHandler = async () => json({ tools: listTools(), projects: listProjectsWithInsights() });
