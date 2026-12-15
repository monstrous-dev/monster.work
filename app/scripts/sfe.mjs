#!/usr/bin/env node
// The `sfe` CLI — scan a project's composition (Surfaces · Core Features · Entities) on demand
// and write its map to `<project>/.monster/sfe.json` in a few seconds.
//
//   node scripts/sfe.mjs [project] [--out <file>] [--stdout] [--time-ms <n>] [--help]
//
// From the app folder:  npm run sfe -- E:/path/to/project
// Without a path it scans the current directory. The same engine runs inside monster.work's
// Tools tab (namespace endpoint POST /api/projects/<id>/sfe).

import fs from 'node:fs';
import path from 'node:path';
import { scanProject, sfeMapPath, SFE_MAP_REL } from '../src/lib/sfe/scan.mjs';

function usage() {
	return [
		'Usage: node scripts/sfe.mjs [project] [options]',
		'',
		'Scans a project folder and maps its composition of surfaces, core features and entities.',
		`Writes <project>/${SFE_MAP_REL} (or --out <file>).`,
		'',
		'Options:',
		'  --out <file>     write the map to this path instead (default: <project>/.monster/sfe.json)',
		'  --stdout         print the full JSON map to stdout instead of writing',
		'  --time-ms <n>    scan time budget in milliseconds (default 6000)',
		'  -h, --help       show this help'
	].join('\n');
}

function parseArgs(argv) {
	const opts = { project: null, out: null, stdout: false, timeMs: null, help: false };
	for (let i = 0; i < argv.length; i++) {
		const a = argv[i];
		if (a === '-h' || a === '--help') opts.help = true;
		else if (a === '--stdout') opts.stdout = true;
		else if (a === '--out') {
			opts.out = argv[++i];
			if (!opts.out) throw new Error('--out needs a file path');
		} else if (a === '--time-ms') {
			const n = Number(argv[++i]);
			if (!Number.isFinite(n) || n <= 0) throw new Error('--time-ms needs a positive number');
			opts.timeMs = n;
		} else if (a.startsWith('-')) {
			throw new Error(`unknown option ${a}`);
		} else if (!opts.project) {
			opts.project = a;
		} else {
			throw new Error(`unexpected argument ${a}`);
		}
	}
	return opts;
}

function main() {
	let opts;
	try {
		opts = parseArgs(process.argv.slice(2));
	} catch (e) {
		console.error(`sfe: ${e instanceof Error ? e.message : String(e)}\n\n${usage()}`);
		process.exit(2);
	}
	if (opts.help) {
		console.log(usage());
		return;
	}
	const project = path.resolve(opts.project ?? process.cwd());
	if (!fs.existsSync(project) || !fs.statSync(project).isDirectory()) {
		console.error(`sfe: not a directory: ${project}`);
		process.exit(1);
	}
	const map = scanProject(project, { timeBudgetMs: opts.timeMs ?? undefined });
	if (opts.stdout) {
		console.log(JSON.stringify(map, null, 2));
		return;
	}
	const out = opts.out ? path.resolve(opts.out) : sfeMapPath(project);
	fs.mkdirSync(path.dirname(out), { recursive: true });
	const tmp = `${out}.${process.pid}.tmp`;
	fs.writeFileSync(tmp, JSON.stringify(map, null, 2) + '\n', 'utf8');
	fs.renameSync(tmp, out);
	const s = map.stats;
	console.log(
		`sfe: ${s.surfaces} surfaces · ${s.features} core features · ${s.entities} entities ` +
			`(${s.filesScanned} files, ${map.durationMs} ms) → ${opts.out ? out : SFE_MAP_REL}${map.stats.truncated ? ' [truncated]' : ''}`
	);
}

main();
