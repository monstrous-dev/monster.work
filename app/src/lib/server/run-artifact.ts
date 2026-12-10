import fs from 'node:fs';
import path from 'node:path';
import { env } from '$lib/server/env';

// ——— The run's receipt artifact on disk ———
// zeroshot writes the run's result receipt beside the item (items/<publicId>/run-<rowId>.zsresult.json).
// The ledger stores a copy of the receipt, but the artifact is the ground truth a person opens when a
// run fails (run 21: the real code structured_output_invalid, byteLength 0, lived only in this file).
// This module names that file and serves it — reading only, never spawning the CLI, never throwing.

/** The absolute path of a run's zsresult receipt artifact (what execute() tells the CLI to write). */
export function receiptArtifactPath(publicId: string, runRowId: number): string {
	return path.join(env.itemsDir, publicId, `run-${runRowId}.zsresult.json`);
}

/** The artifact's text as zeroshot wrote it; null when the file is gone (cleanup, old runs). */
export function readReceiptArtifact(artifactPath: string | null): string | null {
	if (!artifactPath) return null;
	try {
		return fs.readFileSync(artifactPath, 'utf8');
	} catch {
		return null;
	}
}

/** Every response GET /api/runs/<id>/receipt can give, decided without touching SvelteKit (unit-testable). */
export type ReceiptArtifactResponse = { status: 200; body: string } | { status: 404; body: { error: string } };

/**
 * What serving a run's receipt artifact means: the file exactly as zeroshot wrote it (pretty-printed
 * when it parses, so a person can read it in the browser), the ledger's stored receipt when the file
 * is gone, 404 when neither exists. Takes the run as getRun returns it — pure over its input.
 */
export function receiptArtifactResponse(
	run: { receipt: unknown; artifactPath: string | null } | null
): ReceiptArtifactResponse {
	if (!run) return { status: 404, body: { error: 'no such run' } };
	const artifact = readReceiptArtifact(run.artifactPath);
	if (artifact !== null) {
		try {
			return { status: 200, body: JSON.stringify(JSON.parse(artifact), null, 2) };
		} catch {
			return { status: 200, body: artifact }; // not parseable — serve the bytes as they are
		}
	}
	if (run.receipt !== null && typeof run.receipt === 'object') {
		return { status: 200, body: JSON.stringify(run.receipt, null, 2) };
	}
	return { status: 404, body: { error: 'the run has no receipt artifact on disk and no stored receipt' } };
}
