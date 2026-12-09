# Scannability & hierarchy — findings

Research subtopic: making dense AI-generated chat answers scannable (visual hierarchy, chunking, answer-first). Context: the Chief chat in monster.work produces long structured answers that read as a "wall of text" — uniform font sizes, headings same size as body, no whitespace rhythm.

## Key findings

1. **Users scan, they don't read.** NN/g's eyetracking research (1997 → replicated through 2019, 500+ participants) shows "people rarely read online — they're far more likely to scan than read word for word"; in the 2006 study only 16% read word-by-word while 79% scanned, and users still abandon pages after scanning only the first fifth when no landmarks exist. On an average page visit users read only **28% of the words**. All gaze patterns (F-pattern, layer-cake, spotted…) survived 13 years of design change: "Technology changes quickly, but humans don't." [NN/g: How People Read Online](https://nngroup.com/articles/how-people-read-online), [NN/g: F-Shaped Pattern (original study)](https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content-discovered), [NN/g: Legibility/Readability/Comprehension](https://www.nngroup.com/articles/legibility-readability-comprehension/)

2. **The four scannability levers NN/g names explicitly:** (a) clear, *noticeable* headings/subheadings that break content up and label sections; (b) front-loading — key information first in the structure, in headings, and in links; (c) formatting like **bulleted lists and bold text** so the eye can lock onto the important parts; (d) plain language. Highlighted, concise writing improved measured usability by **47–58%** in the original 1997 study. If headings are not visually distinct (same size/weight as body), lever (a) silently fails and the page degrades to a wall of text. [NN/g: How People Read Online](https://nngroup.com/articles/how-people-read-online), [NN/g: How Users Read on the Web](https://www.nngroup.com/articles/how-users-read-on-the-web/)

3. **Hierarchy needs a size step, not just bold.** NN/g's rule: use **no more than 3 type sizes** (small/medium/large) with concrete web values — **body 14–16px, subheader 18–22px, header up to 32px** — and **no more than 3 contrast variations** ("if everything is contrasted, nothing stands out"); effective designs use *different treatments* for header, subheader, and body. Bold works as a signal only when it is the exception, not the texture. [NN/g: Visual Hierarchy in UX](https://nngroup.com/articles/visual-hierarchy-ux-definition)

4. **Whitespace is a grouping mechanism with a rhythm, not filler.** Grouping is conveyed through proximity and common region: NN/g's Spotify/Shopify examples show the same two-move rhythm — **less space between a heading and its own content** (creates belonging) and **more space between groups** (creates separation). "Let it breathe": elements with more surrounding space are perceived as groups and get more attention; borders/backgrounds as backup cues, used sparingly. Practical numbers from the White Space usage law: 8–12px minimum separation between adjacent controls (16px+ preferred), and generous breaks (≈64px) for major divisions. Verify with the **squint test** — blur the design and the intended hierarchy should survive. [NN/g: Visual Hierarchy in UX](https://nngroup.com/articles/visual-hierarchy-ux-definition), [UXUI Principles: White Space Usage](https://uxuiprinciples.com/en/principles/white-space-usage)

5. **Legibility baseline: size, contrast, typeface, and line spacing.** NN/g: "use a reasonably large default font size and allow users to change the font size. Tiny text dooms legibility"; keep high text/background contrast and a clean typeface. WCAG 1.4.8 (Visual Presentation) operationalizes the spacing side: line spacing ≥ **1.5× font size**, paragraph spacing ≥ **1.5× line spacing**, and line length ≤ 80 characters. [NN/g: Legibility/Readability/Comprehension](https://www.nngroup.com/articles/legibility-readability-comprehension/), [W3C: Understanding WCAG SC 1.4.8](https://www.w3.org/WAI/WCAG21/Understanding/visual-presentation.html)

6. **NN/g's 2026 chatbot study directly targets the "wall of text" complaint.** Users treat site chatbots like search: "a longer answer was not a better answer." Two failure cases: a government bot returned an unformatted reply that *filled the entire viewport* ("the pouring in of information kind of made me feel overwhelmed"), and streaming a dense response *intensifies* the overload. The praised counter-example: "I love that they're bulleted, and it's not just like one big paragraph." Rule: keep sentences short and **paragraphs to no more than 2–3 sentences**; when answers must be long, use "lists, bold text, headers, and white space." Crucially: "the chat viewport is much smaller, so even a small paragraph can look like a wall of text." [NN/g: Less Chat, More Answer](https://nngroup.com/articles/less-chat-more-answer)

7. **Answer-first for chat = the "truncated pyramid."** NN/g extends the classic inverted pyramid (conclusion first, then nice-to-know detail) specifically for chatbots: give **only the essential answer first — what the user asked for plus any caveats needed for accuracy** — then reveal everything else (context, edge cases, later process steps) *on demand* via suggested follow-up prompts: "This concept is similar to progressive disclosure." Also: bad news ("I can't do that") must be the **first sentence** — one participant stopped reading after sentence one and missed the actually-helpful second paragraph; and generic answers are usually *longer* than specific ones. [NN/g: Less Chat, More Answer](https://nngroup.com/articles/less-chat-more-answer), [NN/g: Inverted Pyramid](https://www.nngroup.com/articles/inverted-pyramid/)

8. **Markdown element discipline (lists vs tables vs headers).** Community/markdown-for-AI guides converge with NN/g: bullets when order doesn't matter, numbered lists when it does; avoid "a run of short lines that only looks like a list"; use tables for **comparisons, attribute lists, and small specifications** instead of long parallel paragraphs (tables survive chunking and are parsed as one unit); headers create the logical skeleton that makes everything above scannable. Inline code styling should visually distinguish commands/identifiers from prose; link styling must survive scanning (underlined or otherwise distinct from body text). [markdownforai.org](https://markdownforai.org/markdown-for-ai.md), [GeoDocs: Markdown Optimization for AI Parsers](https://geodocs.dev/technical/markdown-optimization-for-ai)

## Concrete rules

| Rule | Value / guideline | Source |
|---|---|---|
| Assume scanning, not reading | Front-load: answer first, headings that label sections, key words early in headings/bullets | NN/g How People Read Online |
| Heading scale step | Body 14–16px, subheading 18–22px, header up to 32px; ≤3 sizes total, ≤2 "big" elements | NN/g Visual Hierarchy in UX |
| Emphasis budget | ≤3 contrast variations per design (e.g., bold, link, inline-code); bold only lead-ins, never whole sentences | NN/g Visual Hierarchy in UX |
| Heading-to-content spacing | Tight (≈4–8px) between heading and its block — signals belonging | NN/g Visual Hierarchy (Spotify/Shopify examples) |
| Section-to-section spacing | Loose (≈20–24px+ between sections; ≈64px for major divisions) — signals separation | NN/g Visual Hierarchy; UXUI Principles White Space |
| Line spacing | ≥1.5× font size; paragraph spacing ≥1.5× line spacing; ≤80 chars per line | WCAG 1.4.8 Visual Presentation |
| Paragraph cap in chat | Max 2–3 sentences per paragraph; short sentences; active voice | NN/g Less Chat, More Answer; Legibility article |
| Bullets vs numbers | Bullets = unordered items; numbers = sequences/steps; never fake lists (short lines) | markdownforai.org |
| Tables vs lists | Tables for item data / comparisons / attribute specs; bullets for prose-like points; don't table-ify a single sentence | GeoDocs Markdown Optimization |
| Bad news placement | "I can't / it failed" in the first sentence, before any explanation | NN/g Less Chat, More Answer (Redfin case) |
| Detail on demand | First reply = what was asked + accuracy caveats only; rest behind follow-ups/collapsible detail (truncated pyramid) | NN/g Less Chat, More Answer |
| Streaming long answers | Format early (heading + first bullet visible quickly); streaming dense prose amplifies overload | NN/g Less Chat, More Answer (Ask MISSI case) |
| QA check | Squint test at 5–10px blur: groupings and the #1 element should still be identifiable | NN/g Visual Hierarchy in UX |

## Implications for the Chief chat

- **Give the mini-headings a real step**: render the Chief's bold mini-headings as actual headings at ~18–20px semibold vs 15–16px regular body — one size/weight step per NN/g's 3-size rule; same-size bold text is invisible to scanners.
- **Adopt the two-move spacing rhythm in the message renderer**: tight gap (4–8px) from a heading to the list/paragraph it owns, loose gap (20–24px) before the next heading — this alone kills most of the "wall" feeling without any color changes.
- **System-prompt the conductor to the truncated pyramid**: first sentence = the answer; then caveats; then at most 2–3-sentence paragraphs; push background, edge cases, and later steps into collapsible detail sections or suggested follow-up chips.
- **Cap the emphasis budget**: bold only the lead-in phrase of bullets/mini-headings; links and inline code are the other allowed treatments (≤3 total per message) — today's uniform bold-everywhere removes the signal NN/g says bold exists to provide.
- **Tables for item data, bullets for points, numbers for steps**: runs, statuses, per-item facts → markdown tables; unordered options → bullets; procedures → numbered lists; render inline code with a distinct mono/background style so commands don't read as prose.
- **Design streaming for scanning**: emit the heading + first bullet early in the stream rather than one dense paragraph, because NN/g found streaming a dense reply *increases* the sense of overload.
- **Failure answers go blunt-first**: when a run fails or the Chief can't do something, the first sentence says so plainly — explanations come after, never as an opening paragraph.
- **Verify with the squint test** on real Chief messages at ~5–10px blur: sections should still read as groups and the answer line should remain the most prominent text.

## Sources

- NN/g — How People Read Online: New and Old Findings — https://nngroup.com/articles/how-people-read-online
- NN/g — How Users Read on the Web (1997) — https://www.nngroup.com/articles/how-users-read-on-the-web/
- NN/g — F-Shaped Pattern For Reading Web Content (original study) — https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content-discovered
- NN/g — F-Shaped Pattern of Reading: Misunderstood, But Still Relevant — https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/
- NN/g — Legibility, Readability, and Comprehension — https://www.nngroup.com/articles/legibility-readability-comprehension/
- NN/g — Visual Hierarchy in UX: Definition — https://nngroup.com/articles/visual-hierarchy-ux-definition
- NN/g — Less Chat, More Answer: Site AI Chatbots Need to Get to the Point — https://nngroup.com/articles/less-chat-more-answer
- NN/g — Inverted Pyramid: Writing for Comprehension — https://www.nngroup.com/articles/inverted-pyramid/
- UXUI Principles — White Space Usage Law — https://uxuiprinciples.com/en/principles/white-space-usage
- W3C — Understanding WCAG 2 SC 1.4.8 Visual Presentation — https://www.w3.org/WAI/WCAG21/Understanding/visual-presentation.html
- markdownforai.org — Markdown for AI — https://markdownforai.org/markdown-for-ai.md
- GeoDocs — Markdown Optimization for AI Parsers — https://geodocs.dev/technical/markdown-optimization-for-ai
