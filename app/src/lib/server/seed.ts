import type { DatabaseSync } from 'node:sqlite';
import { specToJson, validateSpec, type GraphSpec } from '$lib/server/graphspec';
import type { ZeroshotProfile } from '$lib/types';

// ——— Seed set: the fixed four work types, each with a default process graph v1 (chief's seed, ported) ———
// bugfix / feature / chore carry chief's exact specs: worker → two parallel reviewers →
// bounded repair loop back to the worker (maxRepairLoops 2) → approval gate → leave-local
// delivery tail. `default` (chief has no catch-all) gets the same shape with a single
// acceptance reviewer. Idempotent: a work type that already has a graph is left alone.
// Every spec is validated before anything is written; a bad seed fails boot.

export interface WorkTypeGraphSeed {
	key: ZeroshotProfile;
	spec: GraphSpec;
}

const DEFAULT_BOUNDS = { maxRepairLoops: 2 };

/** worker → reviewers in parallel → bounded repair loop → approval gate → leave-local delivery. */
function reviewLoopGraph(o: {
	buildKey: string;
	buildTitle: string;
	buildInstructions: string;
	acceptanceTitle: string;
	acceptanceInstructions: string;
	qualityKey: string;
	qualityTitle: string;
	qualityInstructions: string;
	approvalInstructions: string;
	deliveryInstructions: string;
}): GraphSpec {
	return {
		nodes: [
			{ key: o.buildKey, kind: 'worker', title: o.buildTitle, instructions: o.buildInstructions },
			{ key: 'review-acceptance', kind: 'reviewer', title: o.acceptanceTitle, instructions: o.acceptanceInstructions },
			{ key: o.qualityKey, kind: 'reviewer', title: o.qualityTitle, instructions: o.qualityInstructions },
			{ key: 'approve', kind: 'approval', title: 'Approval gate', instructions: o.approvalInstructions },
			{ key: 'deliver', kind: 'delivery', title: 'Deliver (leave-local)', instructions: o.deliveryInstructions }
		],
		edges: [
			{ from: o.buildKey, to: 'review-acceptance' },
			{ from: o.buildKey, to: o.qualityKey },
			{ from: 'review-acceptance', to: 'approve', on: 'pass' },
			{ from: 'review-acceptance', to: o.buildKey, on: 'reject' },
			{ from: o.qualityKey, to: 'approve', on: 'pass' },
			{ from: o.qualityKey, to: o.buildKey, on: 'reject' },
			{ from: 'approve', to: 'deliver', on: 'pass' }
		],
		bounds: DEFAULT_BOUNDS,
		delivery: 'leave-local'
	};
}

const COMMON_CHECKS =
	'Run the project\'s checks: lint, typecheck, tests. Never run `npm run build` — in this checkout it writes the live server\'s directory.';

const COMMON_REVIEW_RULES =
	'Review only the changes in the target project. Finish with a one-line verdict \'PASS\' or \'REJECT\' followed by concrete, actionable reasons.';

const COMMON_DELIVERY =
	'Finalize the work item: write the summary report into the work item, and hand the run facts back for the ledger. Delivery level is leave-local — commit locally if the project convention expects it, but never push, open a PR, or ship.';

const COMMON_APPROVAL =
	"Present the summary of the change, its verification evidence, and the reviewers' verdicts to the user. Continue only on the user's explicit yes; a no ends the run here.";

/** worker → one reviewer → bounded repair loop → approval gate → leave-local delivery (the catch-all). */
function singleReviewGraph(o: {
	buildKey: string;
	buildTitle: string;
	buildInstructions: string;
	reviewTitle: string;
	reviewInstructions: string;
}): GraphSpec {
	return {
		nodes: [
			{ key: o.buildKey, kind: 'worker', title: o.buildTitle, instructions: o.buildInstructions },
			{ key: 'review-acceptance', kind: 'reviewer', title: o.reviewTitle, instructions: o.reviewInstructions },
			{ key: 'approve', kind: 'approval', title: 'Approval gate', instructions: COMMON_APPROVAL },
			{ key: 'deliver', kind: 'delivery', title: 'Deliver (leave-local)', instructions: COMMON_DELIVERY }
		],
		edges: [
			{ from: o.buildKey, to: 'review-acceptance' },
			{ from: 'review-acceptance', to: 'approve', on: 'pass' },
			{ from: 'review-acceptance', to: o.buildKey, on: 'reject' },
			{ from: 'approve', to: 'deliver', on: 'pass' }
		],
		bounds: DEFAULT_BOUNDS,
		delivery: 'leave-local'
	};
}

export const SEED_WORK_TYPE_GRAPHS: readonly WorkTypeGraphSeed[] = [
	{
		key: 'default',
		spec: singleReviewGraph({
			buildKey: 'build',
			buildTitle: 'Do the work',
			buildInstructions:
				"Carry out the work described in the spec inside the target project, following its conventions and AGENTS.md. Run the project's checks — lint, typecheck, tests; never `npm run build` (see the repo's check contract) — before you finish. Stay inside the target project and never push, open PRs, or ship.",
			reviewTitle: 'Acceptance review',
			reviewInstructions: `Check ONLY whether the change satisfies the spec: walk every stated requirement against the changed code and confirm each is met, with no regression in the stated scenario. Flag scope the spec did not ask for. ${COMMON_REVIEW_RULES}`
		})
	},
	{
		key: 'bugfix',
		spec: reviewLoopGraph({
			buildKey: 'build',
			buildTitle: 'Fix the bug',
			buildInstructions:
				"Reproduce the bug described in the spec, find the root cause in the target project, and fix it. Add or update a regression test that fails without the fix. Run the project's checks — lint, typecheck, tests; never `npm run build` (see the repo's check contract) — before you finish. Stay inside the target project and never push, open PRs, or ship.",
			acceptanceTitle: 'Acceptance review',
			acceptanceInstructions: `Check ONLY whether the change resolves the spec: reproduce the original report against the changed code and confirm the described behaviour is fixed with no regression in the stated scenario. Do not review style. ${COMMON_REVIEW_RULES}`,
			qualityKey: 'review-code',
			qualityTitle: 'Code review',
			qualityInstructions: `Review the diff for root-cause correctness, minimality, regression coverage, and project conventions. Do not re-litigate the spec. ${COMMON_REVIEW_RULES}`,
			approvalInstructions: COMMON_APPROVAL,
			deliveryInstructions: COMMON_DELIVERY
		})
	},
	{
		key: 'feature',
		spec: reviewLoopGraph({
			buildKey: 'build',
			buildTitle: 'Implement the feature',
			buildInstructions:
				"Implement the feature described in the spec inside the target project, following its conventions and AGENTS.md. Cover each requirement with a test. Run the project's checks — lint, typecheck, tests; never `npm run build` (see the repo's check contract) — before you finish. Stay inside the target project and never push, open PRs, or ship.",
			acceptanceTitle: 'Acceptance review',
			acceptanceInstructions: `Walk every requirement in the spec against the change and confirm each is met. Flag scope the spec did not ask for. ${COMMON_REVIEW_RULES}`,
			qualityKey: 'review-code',
			qualityTitle: 'Code review',
			qualityInstructions: `Review the diff for design fit, readability, error handling, test quality, and project conventions. ${COMMON_REVIEW_RULES}`,
			approvalInstructions: COMMON_APPROVAL,
			deliveryInstructions: COMMON_DELIVERY
		})
	},
	{
		key: 'chore',
		spec: reviewLoopGraph({
			buildKey: 'build',
			buildTitle: 'Do the chore / refactor',
			buildInstructions:
				"Perform the chore or refactor described in the spec inside the target project without changing behaviour beyond what the spec states. Keep the existing tests green and add tests only where behaviour is intentionally changed. Run the project's checks before you finish. Stay inside the target project and never push, open PRs, or ship.",
			acceptanceTitle: 'Behaviour review',
			acceptanceInstructions: `Verify behaviour is preserved: existing tests pass, public interfaces are unchanged unless the spec says otherwise, and nothing outside the stated scope moved. ${COMMON_REVIEW_RULES}`,
			qualityKey: 'review-code',
			qualityTitle: 'Code review',
			qualityInstructions: `Review the diff for scope creep, opportunistic rewrites, naming, and whether the change is smaller than it could be. ${COMMON_REVIEW_RULES}`,
			approvalInstructions: COMMON_APPROVAL,
			deliveryInstructions: COMMON_DELIVERY
		})
	}
];

/** Validate every seed, then give each work type that has no graph yet its version 1, activated. Throws on an invalid seed. */
export function seedWorkTypeGraphs(database: DatabaseSync, seeds: readonly WorkTypeGraphSeed[] = SEED_WORK_TYPE_GRAPHS): void {
	for (const s of seeds) {
		const v = validateSpec(s.spec);
		if (!v.ok) throw new Error(`[monster.work] refusing to seed work type '${s.key}': invalid graph spec — ${v.errors.join('; ')}`);
	}
	const have = new Set(database.prepare('SELECT key FROM work_type_graphs').all().map((r) => String((r as Record<string, unknown>).key)));
	const insertGraph = database.prepare('INSERT INTO work_type_graphs (key, createdAt, updatedAt) VALUES (?, ?, ?)');
	const insertVersion = database.prepare('INSERT INTO graph_versions (typeKey, version, spec, note, createdAt, updatedAt) VALUES (?, 1, ?, ?, ?, ?)');
	const activate = database.prepare('UPDATE work_type_graphs SET currentVersionId = ?, updatedAt = ? WHERE id = ?');

	for (const s of seeds) {
		if (have.has(s.key)) continue;
		const now = new Date().toISOString();
		database.exec('BEGIN');
		try {
			const graphId = Number(insertGraph.run(s.key, now, now).lastInsertRowid);
			const versionId = Number(insertVersion.run(s.key, specToJson(s.spec), 'Seed v1', now, now).lastInsertRowid);
			activate.run(versionId, now, graphId);
			database.exec('COMMIT');
		} catch (e) {
			database.exec('ROLLBACK');
			throw e;
		}
	}
}
