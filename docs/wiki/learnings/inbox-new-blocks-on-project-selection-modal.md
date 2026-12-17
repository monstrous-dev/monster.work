---
type: Learning
title: /inbox/new?tab=new blocks on project selection with a modal
description: "The new-item intake form (`/inbox/new?tab=new`) gates on project selection: entering the tab with no project selected fires a \"Pick a project first\" modal (once per visit). Dismissing it leaves the form open, where the Target project chip can pick one."
tags: [inbox, routing, modal, project-picker]
resource: app/src/routes/inbox/new/+page.svelte
timestamp: "2026-12-16T11:34:42.444Z"
---

# /inbox/new?tab=new blocks on project selection with a modal

The new-item intake form (`/inbox/new?tab=new`) gates on project selection: entering the tab with no project selected fires a **"Pick a project first"** modal — search, recent chips, browse-and-register — because new work runs in a registered folder. It fires **once per visit** (`promptedForNew`), not on every keystroke or project change.

Ways out, by design: picking a project selects it and closes the modal; dismissing it (overlay click / Escape) leaves the form open, where the Target project chip can still pick one; and "Register a new project…" closes the modal straight into the register form. The picker inside the modal renders inline via `ProjectPicker`'s `modal` prop (no anchored-popover chrome, no outside-click listener).

If the gate ever feels wrong, the question is not whether to remove it — it's whether the modal's trigger conditions (`tab === 'new'` && `!targetProject`, once per visit) match the flow you're building.
