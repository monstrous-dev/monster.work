import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { env } from '$lib/server/env';
import { getPairingToken } from '$lib/server/pairing';
import { piStatus } from '$lib/server/pi';
import { probeZeroshot } from '$lib/server/zeroshot';

// What /settings shows: the pairing token (same-origin local traffic needs no token to read it;
// the hosted SPA must already hold it), where state lives, whether zeroshot answers, and whether
// the in-process pi runtime has credentials.
export const GET: RequestHandler = async () =>
	json({
		token: getPairingToken(),
		home: env.home,
		dbPath: env.dbPath,
		itemsDir: env.itemsDir,
		port: env.port,
		appOrigin: env.appOrigin,
		zeroshotVersion: probeZeroshot(),
		pi: await piStatus()
	});
