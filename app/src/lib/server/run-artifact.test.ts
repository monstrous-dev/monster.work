import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { env } from '$lib/server/env';
import { receiptArtifactPath, receiptArtifactResponse } from '$lib/server/run-artifact';

// ——— The receipt artifact a failed run leaves on disk ———
// The endpoint's whole brain lives in run-artifact.ts, so these tests drive it exactly as the route
// does: a run as getRun returns it (artifact path + stored receipt), and the artifact file it names.

const FAILING = {
	schema: 'zeroshot-benchmark-result/v1',
	runId: 'tiny-kernel-21',
	outcome: 'task_failure',
	code: 'structured_output_invalid',
	retryable: false,
	diagnostic: { byteLength: 0, sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855' },
	error: 'the cluster settled without its closing JSON result block'
};

describe('receiptArtifactPath', () => {
	it('names the file beside the item, exactly as the executor tells the CLI to write it', () => {
		expect(receiptArtifactPath('WI-abc', 21)).toBe(path.join(env.itemsDir, 'WI-abc', 'run-21.zsresult.json'));
	});
});

describe('receiptArtifactResponse', () => {
	const dir = mkdtempSync(path.join(os.tmpdir(), 'run-artifact-'));

	afterAll(() => {
		rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
	});

	/** A run whose artifact file exists on disk. */
	function runWithArtifact(receipt: unknown = FAILING) {
		mkdirSync(dir, { recursive: true });
		const artifactPath = path.join(dir, 'run-21.zsresult.json');
		writeFileSync(artifactPath, JSON.stringify(receipt), 'utf8');
		return { receipt, artifactPath };
	}

	it('serves the artifact as zeroshot wrote it, pretty-printed so a person can read it', () => {
		const r = receiptArtifactResponse(runWithArtifact());
		expect(r.status).toBe(200);
		if (r.status === 200) {
			expect(JSON.parse(r.body)).toMatchObject({ code: 'structured_output_invalid', retryable: false });
			expect(r.body).toContain('\n  "code"'); // pretty-printed: a browser shows it readably
		}
	});

	it('serves unparseable artifact bytes as they are, never inventing JSON', () => {
		const artifactPath = path.join(dir, 'run-broken.zsresult.json');
		writeFileSync(artifactPath, '<html>gateway error</html>', 'utf8');
		const r = receiptArtifactResponse({ receipt: null, artifactPath });
		expect(r.status).toBe(200);
		if (r.status === 200) expect(r.body).toBe('<html>gateway error</html>');
	});

	it("falls back to the ledger's stored receipt when the file is gone (cleanup, old runs)", () => {
		const r = receiptArtifactResponse({ receipt: FAILING, artifactPath: path.join(dir, 'missing.zsresult.json') });
		expect(r.status).toBe(200);
		if (r.status === 200) expect(JSON.parse(r.body)).toMatchObject({ outcome: 'task_failure' });
	});

	it('is 404 when neither the artifact nor a stored receipt exists', () => {
		expect(receiptArtifactResponse({ receipt: null, artifactPath: null }).status).toBe(404);
	});

	it('is 404 for an unknown run row', () => {
		expect(receiptArtifactResponse(null)).toEqual({ status: 404, body: { error: 'no such run' } });
	});
});
