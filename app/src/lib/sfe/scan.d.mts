import type { SfeMap } from '$lib/types';

// The SFE scanner is plain ESM (scan.mjs) so the Node CLI and the SvelteKit server share one engine.
export declare const SFE_MAP_REL: string;
export declare const SFE_MAP_VERSION: number;
export declare function sfeMapPath(projectPath: string): string;
export declare function readSfeMap(projectPath: string): SfeMap | null;
export declare function writeSfeMap(projectPath: string, map: SfeMap): string;
export declare function scanProject(projectPath: string, opts?: { timeBudgetMs?: number; maxMs?: number }): SfeMap;
