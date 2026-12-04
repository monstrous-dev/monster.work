# monster.work — Gestalt / UX audit bar

The bar for this gauntlet. Every critic reads this before judging; every builder closes against it.

## The nine laws (gestaltprinciples.com) — what "passes" means in THIS app

| Law | Definition (site) | Passes when… | Typical failure here |
|---|---|---|---|
| **Proximity** | Distance alone signals connection; closer = stronger relation; whitespace separates groups | A label sits nearer its own field than the next; a chip sits nearer the thing it describes; section gaps > in-group gaps on a consistent scale | A status chip floating between title and project; helper text closer to the wrong control |
| **Similarity** | Shared colour/shape/size/texture groups elements pre-attentively | Every control of one kind looks identical (all chips one recipe, all primaries one fill, all links one treatment); the ONE different thing is the thing that matters now | Two recipes for one meaning ("working" solid vs "idle" bordered); links in three styles |
| **Continuity** | The eye follows smooth paths; aligned elements guide attention | Reading order is a straight line: eyebrow → title → body → action, top-left to bottom-right; tables align on their columns; the rail's icons sit on one vertical axis | A ragged right column; mixed baselines in a row |
| **Figure-Ground** | Focal figure vs receding ground; contrast, depth, size create hierarchy | One figure per region (the composer on home, the Approve button on a gated item, the failed row on a broken run); ground is quiet enough that the figure is unambiguous | Everything bordered = everything a figure = nothing is |
| **Common fate** | Elements moving together are a group | Streaming text + its tool chips move as one turn; the processor strip's pulse belongs to the run it describes; hover on a row lights the whole row | Motion that isn't tied to its group |
| **Closure** | Gaps are filled; minimal detail suffices | Truncation with a visible affordance (ellipsis + expand); collapsed disclosures that read as complete; icons completed by their labels | Text cut mid-word with no way to read on; icon-only controls without a tooltip |
| **Symmetry & order** | Symmetrical, ordered elements cohere | Grid columns share a rhythm; paired columns end on one edge; ordered lists are ordered; a module's header/body/footer are predictable | Column bottoms that don't meet; a card with header but no footer where siblings have both |
| **Prägnanz** | The simplest stable form; remove the unnecessary without removing meaning | One glance answers the page's question (Inbox: "what needs me?"; Item: "what happened, what's next?"; Home: "what's on my plate?"); no decorative boxes, no repeated information | The same fact said twice (a strip AND a chip both saying "idle"); boxes inside boxes |
| **Common region** | A shared boundary groups; strong enough to override proximity; do NOT overuse | Regions are reserved for true modules; whitespace does the grouping where it can; nesting is at most two deep | Card-in-card-in-card; a bordered box around every paragraph |

**Scoring per law:** 0 = absent/violated, 1 = present with a visible defect, 2 = clean. **18/18 is the bar.** A surface also fails if any single law is 0.

## The dev's jobs-to-be-done (the UX half)

A developer or knowledge worker opens monster.work to do exactly these things. Each must be doable in **one obvious path** with **zero ambiguity about the next step**:

| # | Job | Surface | The one obvious path |
|---|---|---|---|
| **J1** | *See what needs me right now* | Inbox (default tab) | Open app → the urgent list is on screen, each row says **why** it needs me (needs a pick / failed / awaiting approval / blocked), one click to the item |
| **J2** | *File work from my head* | Home conductor / New item | Type a sentence → the conductor sharpens it if thin → files it → I see it land (chip + link); or the form with the spec as the hero |
| **J3** | *Know what happened to a run and what to do next* | Item page | Title → status chip → one-sentence outcome → the next action button (Approve / Retry / Run) in the figure |
| **J4** | *Trust the machine is set up* | Settings / System check | The one failing row is the figure; its detail tells me the fix; "Re-check" is right there |
| **J5** | *Work from anywhere* | Hosted SPA | Open app.monster.work → it says "not paired" → paste token → works; or if the server is down, it says how to start it |

**UX scoring per job:** PASS = the path is obvious on the first screen with no hunting; FAIL = the next step is unclear, buried, or ambiguous. **5/5 is the bar.**

## Method (same as the Midday loop)

- Fresh, harsh critic each round; it looks at pixels (1440×900, light + dark) and names each law's score with evidence.
- Builder closes the ranked gaps; lead verifies claims in the DOM before fixing (critics misread at downscale).
- Exit: **18/18 laws AND 5/5 jobs**, on all five surfaces, both modes.
