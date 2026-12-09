# Typography & readability — findings

Research subtopic 1 of the chat-readability study for the Chief operator chat (monster.work, Midday-style zinc, SvelteKit). Question set: line measure, mono vs proportional for prose, type scale / size-weight contrast, line-height and paragraph spacing.

## Key findings

1. **Optimal measure confirmed: 45–75 characters per line, 66 ideal.** Emil Ruder's classic typographic research put the optimum at 50–60 characters per line including spaces, with other sources accepting up to 75; Smashing Magazine's widely-cited synthesis calls 65–66 characters (≈2.5× the Roman alphabet) "the perfect measure" with 45–75 as the striving range. Baymard's large-scale e-commerce usability testing converges on 50–75 characters for body text ([Baymard: Optimal Line Length](https://baymard.com/research-articles/line-length-readability), [Smashing: Balancing Line Length And Font Size](https://www.smashingmagazine.com/2014/09/balancing-line-length-font-size-responsive-web-design)).

2. **~110 characters is past the accessibility ceiling, not just the aesthetic range.** WCAG guideline 1.4.8 requires lines of 80 characters or fewer (40 for CJK); Baymard observed user fatigue at 100+ character lines and recommends enforcing the ceiling with CSS `max-width: 70ch` or ~34em, adjusted per font ([Baymard: Optimal Line Length](https://baymard.com/research-articles/line-length-readability)).

3. **Long lines actively repel reading.** In Baymard's testing, overly long lines were "perceived by users as intimidating and overwhelming" and users avoided or abandoned the text; too-long lines also make it hard to track line starts/ends, while too-short lines break reading rhythm ([Baymard: Optimal Line Length](https://baymard.com/research-articles/line-length-readability)). A literature review recommends not exceeding ~70 CPL ([Visible Language: Optimal Line Length — A Literature Review](https://journals.uc.edu/index.php/vl/article/view/5765)); novice readers do best at 34–60 CPL (45 optimal), experts 45–80 ([Wikipedia: Measure (typography)](https://en.wikipedia.org/wiki/Measure_(typography))).

4. **The "mono hurts prose" folk rule is real but smaller than claimed — preference still favors proportional.** The classic 5%-slower figure comes from a 1996 *print* MNREAD study (Times vs Courier); the same study found Courier better on acuity, critical print size, and low-vision reading. The key modern evidence is Rello & Baeza-Yates 2016 (97 subjects, eye-tracking, on screen): **no significant reading-time effect of monospace** (p = 0.065) — yet readers without dyslexia *significantly preferred* proportional fonts (3.59 vs 2.85, p = 0.003), and the authors themselves labeled the mono recommendation "weak" ([mnmnote: Monospace or Proportional — what the research found](https://blog.mnmnote.com/posts/monospace-or-proportional-for-your-notes)). Matthew Butterick's Practical Typography is blunter: "In standard body text, there are no good reasons to use monospaced fonts" ([Butterick: Monospaced fonts](https://practicaltypography.com/monospaced-fonts.html)).

5. **There is a concrete mechanism for why mono prose feels harder: word-space ratio.** Reading proceeds efficiently only when inter-word space is ≥3.5× inter-letter spacing; monospace fonts inflate inter-letter space, pushing the ratio toward the floor so words stop clumping visually ([Slattery, Yates & Angele 2016 via mnmnote](https://blog.mnmnote.com/posts/monospace-or-proportional-for-your-notes)). Practically this shows up as the "wall of evenly-spaced text" feel.

6. **Where mono IS appropriate: code, commands, identifiers, paths, tabular data — not multi-sentence prose.** UI guidance says skip monospace "when you are setting multi-sentence help text, blog body copy, or dense navigation labels" and reserve it for code snippets, data values, and technical strings ([uwarp: Monospace Fonts for UI and Code](https://www.uwarp.design/blog/monospace-fonts-for-ui-and-code-guide)); MIT's UI course notes that monospace "waste[s] screen space and generally look[s] worse than well-designed proportional fonts" for text ([MIT 6.813: Typography](https://web.mit.edu/6.813/www/sp16/classes/17-typography)). Design systems encode this as two families: Radix Themes uses a system sans stack for Text/Heading and a separate mono stack only for Code/Kbd ([Radix Themes: Typography](https://radix-ui.com/themes/docs/theme/typography)).

7. **Type scale: pair size + line-height + letter-spacing in fixed steps, not ad-hoc bold.** Radix Themes' 9-step scale gives every step a pre-computed size/line-height/tracking trio, with tracking going slightly negative as sizes grow (0em at 14–16px, −0.0025em at 18px, −0.00625em at 24px) and weights 400/500/700 doing hierarchy work ([Radix Themes: Typography](https://radix-ui.com/themes/docs/theme/typography)). Material 3 similarly tokens body-large at 16px/24px line-height, body-medium 14/20, body-small 12/16, and title-large 22/28 ([Material 3: Type scale tokens](https://m3.material.io/styles/typography/type-scale-tokens)); iOS ships 17pt as default text ([mikeui: Font Size for Website Text](https://mikeui.co/font-size-for-website)).

8. **Line-height: 1.5–1.6 for body on desktop, 1.0–1.35 for headings, never the browser default ~1.2 for body.** Practical design-system guidance converges here ([ai-web-design-codex: Typography systems](https://github.com/Eneryleen/ai-web-design-codex/blob/main/00-foundations/typography-systems.md), [The Afrodity: Typography in UI Design](https://www.theafrodity.com/post/typography-in-ui-design-a-practical-guide-to-choosing-and-using-type)). The rule "the bigger the text, the tighter the line height" — 16px body wants ~1.5, a 24px title wants ~1.25 ([Medium: Typography in UI Design — practical guide](https://medium.com/@muskaanaraidesigns/typography-in-ui-design-a-practical-guide-519667f68667)).

9. **WCAG 1.4.8 doubles as a spacing benchmark: line-height ≥1.5em, paragraph spacing ≥2em** (plus word spacing 0.16em / letter spacing 0.12em at the enhanced-conformance extreme). Baymard notes meeting these accessibility thresholds improves reading for everyone ([Baymard: Optimal Line Length](https://baymard.com/research-articles/line-length-readability)).

10. **Differentiation between speakers should come from structure, not labels.** No source endorses identical styling with a tiny role label; design systems achieve hierarchy through the size/weight/step system above. A single mono face at one size/weight for all roles is precisely the "one font does not fit all" antipattern — the largest modern font study found a 35% reading-speed spread across fonts and concluded individuation beats uniformity ([Wallace et al. 2022 via mnmnote](https://blog.mnmnote.com/posts/monospace-or-proportional-for-your-notes)).

## Concrete numbers

| Parameter | Recommended value | Source |
|---|---|---|
| Line measure (body prose) | 45–75 characters per line; 66 ideal | [Smashing](https://www.smashingmagazine.com/2014/09/balancing-line-length-font-size-responsive-web-design), [Baymard](https://baymard.com/research-articles/line-length-readability) |
| Hard ceiling | ≤80 chars (WCAG 1.4.8); 100+ causes fatigue | [Baymard](https://baymard.com/research-articles/line-length-readability) |
| CSS implementation | `max-width: 65–70ch` or ~34em | [Baymard](https://baymard.com/research-articles/line-length-readability) |
| Body font size | 16px (1rem); 17pt on iOS | [Radix step 3](https://radix-ui.com/themes/docs/theme/typography), [M3 body-large](https://m3.material.io/styles/typography/type-scale-tokens), [mikeui](https://mikeui.co/font-size-for-website) |
| Body line-height | 1.5 (24px @ 16px); desktop range 1.5–1.6 | [Radix 16/24](https://radix-ui.com/themes/docs/theme/typography), [codex](https://github.com/Eneryleen/ai-web-design-codex/blob/main/00-foundations/typography-systems.md) |
| Paragraph spacing | ≥2em at WCAG 1.4.8; ~1em typical in chat prose | [Baymard](https://baymard.com/research-articles/line-length-readability) |
| In-content heading sizes | 18px/26, 20px/28, 24px/30 (Radix steps 4–6); M3 title-large 22/28 | [Radix](https://radix-ui.com/themes/docs/theme/typography), [M3](https://m3.material.io/styles/typography/type-scale-tokens) |
| Heading line-height | 1.0–1.35 (tighter as size grows) | [codex](https://github.com/Eneryleen/ai-web-design-codex/blob/main/00-foundations/typography-systems.md), [Afrodity](https://www.theafrodity.com/post/typography-in-ui-design-a-practical-guide-to-choosing-and-using-type) |
| Heading letter-spacing | 0em at ≤16px; −0.0025em (18px) → −0.00625em (24px) | [Radix](https://radix-ui.com/themes/docs/theme/typography) |
| Font weights | Body 400; emphasis/hierarchy 500; headings 500–600 (700 max) | [Radix weights 400/500/700](https://radix-ui.com/themes/docs/theme/typography) |
| Prose family | Proportional sans (system stack); mono NOT for multi-sentence text | [uwarp](https://www.uwarp.design/blog/monospace-fonts-for-ui-and-code-guide), [Butterick](https://practicaltypography.com/monospaced-fonts.html) |
| Mono retention zone | Code, commands, IDs, paths, data tables (separate Code family) | [Radix Text vs Code](https://radix-ui.com/themes/docs/theme/typography) |
| Small text floor | 12px (Radix step 1 / M3 body-small); 11pt iOS minimum | [Radix](https://radix-ui.com/themes/docs/theme/typography), [M3](https://m3.material.io/styles/typography/type-scale-tokens) |

## Implications for the Chief chat

- **Cap the message column at ~65–70ch.** Current ~110 chars is 30+ over the WCAG 1.4.8 ceiling and squarely in Baymard's "intimidating" zone. Implement as `max-width: 68ch` on the message body container so it survives future font swaps.
- **Two families, one rule: sans for prose, mono for artifacts.** Set chat prose (chief replies, user messages, list/table cells) in the system sans stack (Radix-style); keep the existing mono only for inline code, fenced blocks, file paths, run IDs, and command strings. This kills the wall-of-text feel without losing the terminal-adjacent identity for technical content.
- **Body type: 16px / line-height 1.5 (16/24).** This is the convergent default across Radix step 3 and M3 body-large; do not ship body at ~1.2 leading.
- **Give headings real steps, not same-size bold.** Inside chief messages: h3 ≈18px/26 at weight 500–600 with −0.0025em tracking, h2 ≈20–24px/28–30. Hierarchy from size+weight+tracking, per the Radix/M3 step model.
- **Differentiate user vs chief structurally, not just via the YOU/CHIEF label.** Options grounded in the research: user messages at full-contrast 400-weight short prose, chief messages as the structured reading surface (steps, lists, spacing); or a subtle surface/color distinction (zinc-500 label, zinc-100 vs zinc-950 surfaces). Preference data says identical mono styling reads as a terminal, not a conversation.
- **Paragraph rhythm: ~1em paragraph margins, 1.5–1.6 line-height, consistent list spacing.** 2em paragraph spacing is the WCAG 1.4.8 benchmark; for a dense operator chat, ~1em between paragraphs plus 1.5 leading meets the comfort range while staying compact — worth an A/B eye-check against the 2em bar for long run reports.
- **Tables: proportional sans for cell prose, mono only for code/data values inside cells.** One mono face across a whole table recreates the spacing-ratio problem at small sizes.
- **Keep readability knobs in the type layer, not the content layer.** Measure (`ch`), size steps, and weights should be CSS tokens — the 2022 font study's lesson is that "one font does not fit all", so make the family/measure easy to revisit.

## Sources

- [Baymard Institute — Readability: The Optimal Line Length](https://baymard.com/research-articles/line-length-readability)
- [Smashing Magazine — Size Matters: Balancing Line Length And Font Size In Responsive Web Design](https://www.smashingmagazine.com/2014/09/balancing-line-length-font-size-responsive-web-design)
- [Wikipedia — Measure (typography)](https://en.wikipedia.org/wiki/Measure_(typography))
- [Visible Language — Optimal Line Length in Reading: A Literature Review (Nanavati et al. 2005)](https://journals.uc.edu/index.php/vl/article/view/5765)
- [mnmnote blog — Monospace or Proportional for Writing Notes? What the Reading Research Actually Found](https://blog.mnmnote.com/posts/monospace-or-proportional-for-your-notes)
- [Butterick's Practical Typography — Monospaced fonts](https://practicaltypography.com/monospaced-fonts.html)
- [Mansfield, Legge & Bane 1996 — Font effects in normal and low vision (MNREAD, print study)](https://web.archive.org/web/20250616121951/https://legge.psych.umn.edu/sites/legge.psych.umn.edu/files/files/media/mansfield96_psychophysics_of_reading_xv-_font_effects_in_normal_and_low_vision.pdf)
- [Rello & Baeza-Yates 2016 — The Effect of Font Type on Screen Readability by People with Dyslexia (ACM TACCESS)](https://web.archive.org/web/20240824033839/https://www.superarladislexia.org/pdf/2016-Luz%20Rello-Fonts-taccess.pdf)
- [Slattery, Yates & Angele 2016 — Interword and interletter spacing effects during reading revisited](https://eprints.bournemouth.ac.uk/24643/5/TextSpacingRevisited_final.pdf)
- [uwarp.design — Monospace Fonts for UI and Code: When to Use Them](https://www.uwarp.design/blog/monospace-fonts-for-ui-and-code-guide)
- [MIT 6.813 — Reading 17: Typography](https://web.mit.edu/6.813/www/sp16/classes/17-typography)
- [Radix Themes — Typography (type scale, weights, font families)](https://radix-ui.com/themes/docs/theme/typography)
- [Material Design 3 — Type scale tokens](https://m3.material.io/styles/typography/type-scale-tokens)
- [ai-web-design-codex — Typography systems (line-height guidance)](https://github.com/Eneryleen/ai-web-design-codex/blob/main/00-foundations/typography-systems.md)
- [The Afrodity — Typography in UI Design: A Practical Guide](https://www.theafrodity.com/post/typography-in-ui-design-a-practical-guide-to-choosing-and-using-type)
- [Medium — Typography in UI Design: A Practical Guide](https://medium.com/@muskaanaraidesigns/typography-in-ui-design-a-practical-guide-519667f68667)
- [mikeui.co — Font Size for Website Text](https://mikeui.co/font-size-for-website)
