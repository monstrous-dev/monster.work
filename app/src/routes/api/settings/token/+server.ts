import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { regeneratePairingToken } from '$lib/server/pairing';

/** Replace the pairing token. The old one stops working at once. */
export const POST: RequestHandler = () => json({ token: regeneratePairingToken() });
