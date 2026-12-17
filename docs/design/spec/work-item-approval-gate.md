# Spec — work item approval gate (review state)

Interface: work item page, status `review` (and the delivery-await variant of the same organism).
Skill: te9-design-farm · Spec mode · 2026-12-17.

## Three targets

- **Goal**: let the person decide a reviewed run's fate with the walk's evidence at hand.
- **Task**: read what the walk produced (per-node outcomes) → approve (deliver per level) or reject (requeue).
- **Flow**: item page enters `review` → gate card carries the decision → item settles done / back to queue.

## Audit of the current build (why this respec)

The gate organism declares a **full-bleed ground**: `min-height` of a full viewport, centre-anchored,
stretched to the column's full height. That ground belonged to the gate's old dedicated page. The
organism now lives as a card inside the item's stack — the container drifted, the ground did not.
Result: a tiny figure floating in a void (the "really ugly" report), the decision row detached from
its evidence, and the page reading as empty rather than decisive.

## Organism — gate card

- **Container**: the page content column's stack — card rhythm identical to its siblings (same
  stack step; never a ground exception). The card takes its **content height**; a void under the
  figure is a named violation of this rule.
- **Figure at rest**: the headline sentence ("The run paused for a review" / the delivery-await
  variant) — the first thing read.
- **Molecule · evidence row**: per-node verdict chips bound by adjacency, ordered by walk sequence
  (worker → reviewers), each chip = node key + final verdict mark; a repair-loop count rides as a
  receding primitive when the walk cycled. Source: the settled run's receipt nodes.
- **Molecule · decision row**: Approve (primary) + Reject (destructive outline) bound by proximity,
  placed directly under the evidence row — the decision never detaches from what it decides.
  Contrast pair: solid vs outline says which action is the figure.
- **Primitive · delivery note**: receding line naming the delivery level consequence.
- **Primitive · error line**: appears only on refusal; sits inside the decision row's region.

### Node tree

```
gate card (organism · container: content-column stack)
├─ kicker ──position── headline        [primitive → atom: figure at rest]
├─ evidence row ──adjacency── chips    [molecule, walk-sequence order]
│   └─ chip ──pairing── node key + verdict mark   [atom]
├─ repair note ──recede── evidence row [primitive, only when the walk cycled]
├─ detail ──elaboration── headline     [primitive, recede]
├─ decision row ──proximity── evidence [molecule: contrast pair]
│   ├─ approve ──contrast── reject     [atoms: primary vs destructive outline]
│   └─ error line                      [primitive, on refusal]
└─ (delivery variant swaps the evidence row for the delivery note)
```

## Site rules

- **Card rhythm**: the gate is a sibling card in the item stack — same stack step, same padding
  contract as every card on the page. It declares no height of its own.
- **Evidence source**: the settled run's receipt `nodes[]`; when absent (legacy runs), the evidence
  row is omitted and the detail line alone carries the card.
- **Tone**: warn in review, ok when a passing run awaits delivery — inherited from the card tone.

## Deltas from the current build

1. Ground exception removed — the gate takes content height (fixes the void).
2. Evidence row added — the decision binds to per-node outcomes instead of "read the ledger below".
3. Decision row binds to the evidence (was detached, floating mid-void).

GATE 8/10 | balance pass · whitespace pass · rhythm pass · gestalt pass
