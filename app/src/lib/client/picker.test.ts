import { describe, expect, it } from 'vitest';
import { byRecency, folderName, matchesQuery, pickerProjects, PICKER_LIMIT } from '$lib/client/picker';
import type { ProjectWithInsights } from '$lib/types';

// The project picker's rules (the workbench spec §11.1): recency first, search-ahead on name
// and path, capped at ten chips; a picked folder's own name is the suggested project name.

function project(id: number, name: string, path: string, lastActivity: string | null): ProjectWithInsights {
	return {
		id,
		name,
		path,
		devCommand: null,
		createdAt: '2026-12-01T00:00:00Z',
		activeItems: 0,
		totalItems: 0,
		doneItems: 0,
		failedItems: 0,
		runs: 0,
		failedRuns: 0,
		lastActivity
	};
}

const REGISTRY = [
	project(1, 'monster.work', 'E:/monster.work/app', '2026-12-08T10:00:00Z'),
	project(2, 'leon-tycoon', 'E:/projects/leon-tycoon', '2026-12-07T09:00:00Z'),
	project(3, 'veendom', 'E:/veendam.nl', '2026-12-06T09:00:00Z'),
	project(4, 'data.monster', 'E:/data.monster', null)
];

describe("byRecency — the picker's order", () => {
	it('puts the most recently active project first; never-active ones sink', () => {
		const sorted = [...REGISTRY].sort(byRecency);
		expect(sorted.map((p) => p.id)).toEqual([1, 2, 3, 4]);
	});

	it('breaks a recency tie by name', () => {
		const tie = [project(9, 'zzz', 'E:/z', '2026-12-08T10:00:00Z'), project(8, 'aaa', 'E:/a', '2026-12-08T10:00:00Z')];
		expect([...tie].sort(byRecency).map((p) => p.id)).toEqual([8, 9]);
	});
});

describe('matchesQuery — the search-ahead', () => {
	it('matches name and path, case-insensitively; an empty query matches everything', () => {
		expect(matchesQuery('leon-tycoon', 'E:/projects/leon-tycoon', 'leon')).toBe(true);
		expect(matchesQuery('leon-tycoon', 'E:/projects/leon-tycoon', 'PROJECTS')).toBe(true);
		expect(matchesQuery('leon-tycoon', 'E:/projects/leon-tycoon', 'veendom')).toBe(false);
		expect(matchesQuery('anything', 'anywhere', '  ')).toBe(true);
	});
});

describe('pickerProjects — the chip list', () => {
	it('filters, sorts by recency, and caps at ten', () => {
		const many = Array.from({ length: 14 }, (_, i) => project(i + 10, `p${i}`, `E:/p${i}`, `2026-12-08T10:00:${String(14 - i).padStart(2, '0')}Z`));
		const picked = pickerProjects(many, '');
		expect(picked).toHaveLength(PICKER_LIMIT);
		expect(picked[0].name).toBe('p0'); // the newest activity first
	});

	it('finds by a path fragment and finds nothing for nonsense', () => {
		expect(pickerProjects(REGISTRY, 'veendam').map((p) => p.id)).toEqual([3]);
		expect(pickerProjects(REGISTRY, 'no-such-thing')).toEqual([]);
	});
});

describe("folderName — a picked folder's suggested name", () => {
	it('reads the last segment, either separator', () => {
		expect(folderName('E:/projects/leon-tycoon')).toBe('leon-tycoon');
		expect(folderName('E:\\projects\\leon-tycoon')).toBe('leon-tycoon');
		expect(folderName('E:/')).toBe('E:'); // a drive root names the drive
	});
});
