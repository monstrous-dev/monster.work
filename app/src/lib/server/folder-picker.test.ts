import { describe, expect, it, vi } from 'vitest';
import { pickFolder, pickerCommand, PICK_TIMEOUT_MS } from '$lib/server/folder-picker';

// The OS folder picker: one command per platform, cancel means null, a missing helper means an
// honest 501. The runner is injected — no real dialog ever opens in tests.

const run = (code: number, stdout = '', stderr = '', missing = false) =>
	vi.fn(async () => ({ code, stdout, stderr, missing }));

describe('pickerCommand', () => {
	it('one native command per platform', () => {
		expect(pickerCommand('win32')?.file).toBe('powershell.exe');
		expect(pickerCommand('darwin')?.file).toBe('osascript');
		expect(pickerCommand('linux')?.file).toBe('zenity');
		expect(pickerCommand('sunos')).toBeNull();
	});
});

describe('pickFolder', () => {
	it('returns the picked absolute path', async () => {
		const r = await pickFolder('win32', run(0, 'E:\\projects\\leon-tycoon\r\n'));
		expect(r).toEqual({ ok: true, path: 'E:\\projects\\leon-tycoon' });
	});

	it('a closed dialog is a null pick, not an error', async () => {
		await expect(pickFolder('win32', run(0, ''))).resolves.toEqual({ ok: true, path: null });
		await expect(pickFolder('darwin', run(1, '', 'user canceled'))).resolves.toEqual({ ok: true, path: null });
		await expect(pickFolder('linux', run(1))).resolves.toEqual({ ok: true, path: null });
	});

	it('normalizes the mac POSIX trailing slash away', async () => {
		const r = await pickFolder('darwin', run(0, '/Users/me/leon-tycoon/\n'));
		expect(r).toEqual({ ok: true, path: '/Users/me/leon-tycoon' });
	});

	it("a failed dialog is a 500 with the picker's own words", async () => {
		const r = await pickFolder('linux', run(5, '', 'gtk cannot open display'));
		expect(r).toMatchObject({ ok: false, status: 500, error: 'gtk cannot open display' });
	});

	it('a missing helper is a 501 that tells the person to type the path', async () => {
		const r = await pickFolder('linux', run(-1, '', '', true));
		expect(r).toMatchObject({ ok: false, status: 501 });
		expect((r as { error: string }).error).toContain('zenity not found');
	});

	it('unknown platforms get a 501 without spawning anything', async () => {
		const never = vi.fn();
		const r = await pickFolder('sunos', never as never);
		expect(r).toMatchObject({ ok: false, status: 501 });
		expect(never).not.toHaveBeenCalled();
	});

	it('hands the runner a generous timeout (a dialog can sit open)', async () => {
		const r = run(0, 'E:\\x');
		await pickFolder('win32', r);
		expect(r).toHaveBeenCalledWith('powershell.exe', expect.any(Array), PICK_TIMEOUT_MS);
	});
});
