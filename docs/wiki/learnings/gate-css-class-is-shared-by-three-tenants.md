---
type: Learning
title: `.gate` CSS class is shared by three tenants, which caused ApprovalGate's full-viewport void
description: "The gate stylesheet's `.gate` rule (`flex: 1; min-height: 100vh; display: flex; align-items: center`) is a full-viewport centered hero left over from when the a"
timestamp: "2026-12-17T13:16:27.949Z"
---

# `.gate` CSS class is shared by three tenants, which caused ApprovalGate's full-viewport void

The gate stylesheet's `.gate` rule (`flex: 1; min-height: 100vh; display: flex; align-items: center`) is a full-viewport centered hero left over from when the approval gate was its own dedicated page. It is still correct for two tenants — `PairingGate`'s full-screen main and `InstallWizard`'s internals — but `ApprovalGate` now renders as a *card in the item's stack*, so the hero ground bled into the page as a giant empty void. That drift, not any layout bug in the card itself, is what looked ugly.

Fix pattern: scope the hero rule to the full-screen tenants only, and rename the ApprovalGate card's root class so it no longer inherits `.gate` at all (decouple tenants rather than patching the shared rule). Legacy `.gate-box` classes were checked for dead-code status during this pass.

Evidence: the audit line above plus the before/after of the approval-gate state on work item run #15.
