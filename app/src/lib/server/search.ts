import type { DatabaseSync, SQLOutputValue } from 'node:sqlite';
import { db } from '$lib/server/db';
import type { SearchHit, SearchResult, WorkItemStatus } from '$lib/types';

// ——— Search across work items ———
//
// One box, one query. Pure module: the database is injectable. Case-insensitive substring
// match on the fields a person actually searches: the spec, the title, and the publicId (a
// pasted id jumps straight to the item).

const LIMIT = 12;

export function search(query: string, database: DatabaseSync = db()): SearchResult {
	const q = query.trim().toLowerCase();
	if (q.length < 2) return { query, items: [], total: 0 };
	const like = `%${q.replace(/[!%_]/g, '!$&')}%`; // escape LIKE wildcards (and the escape char); ESCAPE '!' below
	const rows = database
		.prepare(
			`SELECT publicId, title, status, targetProject, profile FROM work_items
			 WHERE deletedAt IS NULL AND (lower(title) LIKE ? ESCAPE '!' OR lower(spec) LIKE ? ESCAPE '!' OR lower(publicId) LIKE ? ESCAPE '!')
			 ORDER BY updatedAt DESC LIMIT ${LIMIT}`
		)
		.all(like, like, like);
	const items = rows.map((r) => {
		const row = r as Record<string, SQLOutputValue>;
		const status = String(row.status) as WorkItemStatus;
		const profile = row.profile === null || row.profile === undefined ? null : String(row.profile);
		const target = row.targetProject === null || row.targetProject === undefined ? null : String(row.targetProject);
		const subtitle = [status, profile, target].filter(Boolean).join(' · ');
		return { publicId: String(row.publicId), title: String(row.title), subtitle, status } satisfies SearchHit;
	});
	return { query, items, total: items.length };
}
