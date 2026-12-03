import { DatabaseSync } from 'node:sqlite';
import { migrate } from '$lib/server/db';

/** A private in-memory database with the schema applied — every server-core test gets its own. */
export function freshDb(): DatabaseSync {
	const d = new DatabaseSync(':memory:');
	migrate(d);
	return d;
}
