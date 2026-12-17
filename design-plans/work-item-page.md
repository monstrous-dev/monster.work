# Implementation plan — work item page (calm, disclosure, hierarchy, journey)

Audited surface: `/work/[publicId]` across its four states (running / review / done / failed).
Design language: monster.work's own — zinc monochrome cards on the page background, hairline
borders, radius, Geist; the right rail's cards are the enclosure reference. Governing owners:
`ui/Card`, `ui/Badge`, the card stack rhythm on the page. Spec on file:
`docs/design/spec/work-item-approval-gate.md` (the gate organism — untouched by this plan).

## Design language

- Audited surface: the work item page, all four states.
- Design sources: `app.css` card/badge/rail styles; `docs/design/spec/work-item-approval-gate.md`.
- Documented decisions: the verdict-card anatomy (kicker → sentence → one primary) governs the
  failed/delivery cards; the brevity contract governs all run-output surfaces.
- Governing owners and consumers: `OutcomeCard` (failed), `ApprovalGate` (review), `RunLedger`,
  the right-rail cards. Explicit exceptions: the SPEC card renders full-open in every state.

## Findings (all three proofs per finding)

1. **The journey is invisible.** The walk's shape (build → parallel reviewers → repair loops →
   gate → delivery) lives only in the receipt's `nodes[]` — rendered nowhere on the page. The
   person sees status chips and a log tail but never the *path*. Contract: the brevity/journey
   requirement (user, 2026-12-17: "support users with their journey"); runtime: the receipt
   reaches the page (`RunSummary.receipt.nodes`); correction: render a step strip from `nodes[]`
   in walk sequence — node key + verdict mark, repair loops as a receding note.
2. **The SPEC card is a wall.** It renders full-open in every state — the reference material
   outweighs the state's headline in all four states. Contract: the user's "advanced disclosure"
   requirement; runtime: the page renders `renderLite(spec)` unconditionally; correction: collapse
   to a summary header (goal's first line + requirement count) with the full spec behind a
   disclosure, open by default only while `captured`/`classifying` (where editing it is the task).
3. **A done item has no verdict card.** Failed runs get the OutcomeCard; done runs surface their
   summary only inside the ledger row. Contract: the verdict-card anatomy governs "the one figure
   per state" (same anatomy rule the failed card cites); runtime: the done state renders no card;
   correction: a quiet done card — kicker `Delivered`, the run's summary sentence, delivery note,
   recap pointer — same anatomy, ok tone.

## Implementation plan (self-contained)

1. New component `WalkJourney.svelte`: props `nodes: PiRunNodeOutcome[]`, `loops: number` —
   renders the step strip (chips in walk sequence, deduped by key keeping the last outcome) +
   the repair-loop note. Placed inside the OutcomeCard (failed), the ApprovalGate (review),
   and the done card.
2. `OutcomeCard.svelte` gains a `tone="ok"` done variant fed by `RunSummary`: kicker `Delivered`,
   summary sentence, delivery note. The page renders it when `latestRun.status === 'done'`.
3. The page's SPEC card: wrap in a disclosure — the summary header (title + first-line preview)
   with `<details>`; default open only while `captured`/`classifying`.
4. No backend changes; no data changes.

## Executor notes

- Reuse `ui/Badge` chips; the journey strip is the evidence row pattern from the approval-gate
  spec (`docs/design/spec/work-item-approval-gate.md`) — same chip anatomy, walk-sequence order.
- The done card's kicker/tone: `ok`; the failed card keeps `warn`/destructive as today.
