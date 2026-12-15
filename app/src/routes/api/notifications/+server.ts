import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { listNotifications } from '$lib/server/notifications';
import { activeSfeJobs } from '$lib/server/sfe-jobs';

// The sidebar's notification tray: recent notifications (newest first), the unread count, and
// any background SFE scans queued or running right now.
export const GET: RequestHandler = async () => json({ ...listNotifications(), jobs: activeSfeJobs() });
