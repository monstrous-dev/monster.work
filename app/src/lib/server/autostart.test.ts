// scripts/install-autostart.mjs + uninstall-autostart.mjs — the Startup-folder .vbs that keeps
// monster.work always-up (ADR-0022), written into a temp folder so the real Startup folder is
// never touched. (vitest only collects src/**, so the test lives here and imports the scripts
// by relative path.)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
	AUTOSTART_NAME,
	autostartPath,
	install,
	readInstalled,
	report,
	startupDir,
	uninstall,
	vbsSource
} from '../../../scripts/install-autostart.mjs';
import { report as reportUninstall } from '../../../scripts/uninstall-autostart.mjs';

let TMP = '';
beforeEach(() => {
	TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'monster-autostart-'));
});
afterEach(() => {
	fs.rmSync(TMP, { recursive: true, force: true });
});

describe('startupDir / autostartPath', () => {
	it('is the per-user Startup folder under APPDATA, and null without it', () => {
		expect(startupDir({ APPDATA: 'C:\\Users\\x\\AppData\\Roaming' })).toBe(
			path.join('C:\\Users\\x\\AppData\\Roaming', 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup')
		);
		expect(startupDir({})).toBeNull();
		expect(autostartPath({ APPDATA: 'C:\\R' })).toBe(
			path.join('C:\\R', 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup', AUTOSTART_NAME)
		);
		expect(autostartPath({})).toBeNull();
	});
});

describe('vbsSource', () => {
	it('runs the running node and the absolute start.mjs hidden, from the app folder — the BrowserClaw .vbs shape', () => {
		const src = vbsSource({
			execPath: 'C:\\Program Files\\nodejs\\node.exe',
			appRoot: 'E:\\monster.work\\app',
			startScript: 'E:\\monster.work\\app\\scripts\\start.mjs'
		});
		expect(src).toContain('Set sh = CreateObject("WScript.Shell")');
		expect(src).toContain('sh.CurrentDirectory = "E:\\monster.work\\app"');
		expect(src).toContain(
			'sh.Run """C:\\Program Files\\nodejs\\node.exe"" ""E:\\monster.work\\app\\scripts\\start.mjs""", 0, False'
		);
		// pure ASCII + CRLF: Windows Script Host reads .vbs as ANSI
		expect([...src].every((ch) => ch.charCodeAt(0) < 128)).toBe(true);
		expect(src.endsWith('\r\n')).toBe(true);
	});
	it('defaults to this process and this repo, with backslashes', () => {
		expect(vbsSource()).toContain(`sh.Run """${process.execPath.replace(/\//g, '\\')}""`);
	});
});

describe('install / uninstall', () => {
	const file = () => path.join(TMP, AUTOSTART_NAME);
	const launcherAt = (appRoot: string) =>
		vbsSource({ execPath: 'C:\\n\\node.exe', appRoot, startScript: `${appRoot}\\scripts\\start.mjs` });

	it('creates, is idempotent, then updates a stale launcher and reports what it used to run', () => {
		const first = launcherAt('E:\\a');
		expect(install({ file: file(), source: first })).toEqual({ outcome: 'created', file: file(), previous: null });
		expect(fs.readFileSync(file(), 'utf8')).toBe(first);
		expect(install({ file: file(), source: first })).toEqual({ outcome: 'unchanged', file: file() });
		const moved = launcherAt('E:\\b');
		expect(install({ file: file(), source: moved })).toEqual({ outcome: 'updated', file: file(), previous: first });
		expect(readInstalled(file())).toBe(moved);
	});
	it('uninstall removes it once, says absent after, and readInstalled is null when there is nothing', () => {
		install({ file: file(), source: 'x' });
		expect(uninstall({ file: file() })).toEqual({ outcome: 'removed', file: file() });
		expect(uninstall({ file: file() })).toEqual({ outcome: 'absent', file: file() });
		expect(readInstalled(file())).toBeNull();
	});
	it('with no Startup folder nothing is written, on either side', () => {
		expect(install({ file: null })).toEqual({ outcome: 'unsupported', file: null });
		expect(uninstall({ file: null })).toEqual({ outcome: 'unsupported', file: null });
	});
});

describe('report', () => {
	const sink = () => {
		const out: string[] = [];
		return { out: (s = '') => void out.push(s), text: () => out.join('\n') };
	};
	it('prints what happened, what the old launcher ran, and how to undo it', () => {
		const io = sink();
		expect(
			report({ result: { outcome: 'created', file: 'C:\\S\\start-monster-work.vbs' }, platform: 'win32', out: io.out })
		).toBe(0);
		expect(io.text()).toContain('ok   created C:\\S\\start-monster-work.vbs');
		expect(io.text()).toContain('npm run uninstall-autostart');
		const io2 = sink();
		report({
			result: { outcome: 'updated', file: 'C:\\S\\x.vbs', previous: '\' c\r\nsh.Run "old", 0, False\r\n' },
			platform: 'win32',
			port: '5200',
			out: io2.out
		});
		expect(io2.text()).toContain('was: sh.Run "old", 0, False');
		expect(io2.text()).toContain('127.0.0.1:5200');
	});
	it('is Windows-only, and the uninstall report says when nothing was installed', () => {
		const io = sink();
		expect(report({ result: { outcome: 'unsupported', file: null }, platform: 'darwin', out: io.out })).toBe(0);
		expect(io.text()).toContain('Windows-only');
		const io2 = sink();
		expect(
			reportUninstall({ result: { outcome: 'absent', file: 'C:\\S\\x.vbs' }, platform: 'win32', out: io2.out })
		).toBe(0);
		expect(io2.text()).toContain('not installed');
		expect(
			reportUninstall({ result: { outcome: 'removed', file: 'C:\\S\\x.vbs' }, platform: 'win32', out: io2.out })
		).toBe(0);
		expect(io2.text()).toContain('ok   removed');
	});
});
