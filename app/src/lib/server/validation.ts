import type { ZodIssue } from 'zod';

/**
 * `title: title needs at least 3 characters` — the field first, like the intake contract,
 * so a caller reading a 400 knows what to fix. The one way any route turns zod issues
 * into an error string; intake, grill and chat all map their 400s through this.
 */
export function describeZodIssues(issues: ZodIssue[]): string {
	return issues.map((i) => (i.path.length ? `${i.path.map(String).join('.')}: ${i.message}` : i.message)).join('; ');
}
