---
type: Learning
title: A <p> that contains <li> silently breaks Svelte 5 hydration
resource: src/routes/settings/+page.svelte
description: "Symptom (seen on monster.work's /settings): the server-rendered page looks right, but the browser console shows `Failed to hydrate: [object DOMException]` follo"
tags: [svelte, sveltekit, hydration, html, debugging]
timestamp: "2026-12-03T19:57:46.903Z"
---

# A <p> that contains <li> silently breaks Svelte 5 hydration

Symptom (seen on monster.work's /settings): the server-rendered page looks right, but the browser console shows `Failed to hydrate: [object DOMException]` followed by `TypeError: Illegal invocation` at `Node.prototype.firstChild.call` (Svelte's node-claim walker landing on a non-Node), and the page ends up blank.

Cause: the HTML parser **closes a `<p>` at the first `<li>`** (it treats the `<li>` as if a list had started). The server string is `<p class="points"><li>…</li></p>`, the browser DOM is `<p></p><li>…</li><p></p>` — a hydration mismatch that Svelte 5 cannot repair.

Fix: use a `<div>` (or a real `<ul>`) for any container that holds list items; the `.points` styling does not care. The /settings page now carries the comment "A div, not a p: the HTML parser closes a <p> at the first <li>, which breaks hydration." so the rule does not get re-broken. Grep for `<p[^>]*>[^<]*<(li|ul|ol|div|dl|pre|h[1-6])` over the .svelte files to find more.

How it was found: headless Chrome via the DevTools protocol (`--remote-debugging-port`, `Page.addScriptToEvaluateOnNewDocument` with an error listener, then `Runtime.evaluate`) — `--dump-dom` alone only shows the emptied body, not the stack.
