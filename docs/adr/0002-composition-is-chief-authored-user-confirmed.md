# The composition is Chief-authored; the user confirms deltas

Keeping the composition graph current by hand would make the oversight tool
one more thing to maintain — and auto-parsing code cannot know what a "core
feature" means. We decided the Chief (the conductor) authors the graph: it
seeds the composition at project registration, proposes a composition delta
after grill sessions and completed runs, and the user confirms each delta
with one click. Manual editing remains available for corrections.

## Considered Options

- **Manual only**: rejected — will not stay current; authoring overhead is
  exactly the burden the user is trying to escape.
- **Auto-derived from code/wiki**: rejected — parsers can name routes and
  types but not the intent behind a Core Feature; drifts and lies quietly.
- **Chief-authored, user-confirmed** (chosen): the Chief is already present
  at registration, grill, and run time, so proposal cost is near zero and
  user cost is one confirm per delta.

## Consequences

- The Chief's tool set gains composition-proposal capabilities.
- Every graph change passes a visible confirm gate; the user is author of
  record and the graph never changes silently.
- Deltas originate only at Chief touchpoints (registration, grill, run
  completion) plus manual edits — no background rewriter.
