import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { env } from '$lib/server/env';
import { getPairingToken } from '$lib/server/pairing';
import { probeZeroshot } from '$lib/server/zeroshot';

// What /settings shows: the pairing token (same-origin local traffic needs no token to read it;
// the hosted SPA must already hold it), where state lives, and whether zeroshot answers.
export const GET: RequestHandler = () =>
	json({
		token: getPairingToken(),
		home: env.home,
		dbPath: env.dbPath,
		itemsDir: env.itemsDir,
		port: env.port,
		appOrigin: env.appOrigin,
		zeroshotVersion: probeZeroshot()
	});
