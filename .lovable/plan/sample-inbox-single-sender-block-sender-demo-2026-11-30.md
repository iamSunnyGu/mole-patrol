# Sample inbox: single-sender "Block sender (demo)"

## What changes for the user
- In the sample inbox's detail panel, the same **"Block sender (demo)"** button appears under the report buttons. It opens the same confirm dialog: "Block @{username}?", "They won't be able to message you. Nothing is deleted.", the screenshot-evidence line for high-risk threat or sextortion messages, and "Cancel" / "Block (demo)".
- On confirm, every sample message from that sender shows the existing greyed "Blocked (demo)" badge, and the same toast appears ("Demo only — nothing was sent to Instagram. Real blocking needs Meta App Review.") with Undo.
- Single and bulk blocking share one blocked state:
  - Someone blocked from the panel shows as blocked in the High/Medium bulk view. They can't be selected, just like after a bulk block.
  - Someone blocked in bulk shows "Blocked (demo)" with Undo in the detail panel.
- Undo appears on every sample row marked "Blocked (demo)", including rows blocked in bulk, plus in the panel and on the toast. It clears that sender's blocked state on all their rows. Rows "Moved to spam (demo)" keep their current behaviour, with no Undo.
- Bulk Block / Move to spam, their confirm dialog and their toasts stay exactly as they are.
- No server calls, nothing stored or logged. Back still clears everything. The live inbox, the analysis and loading from Instagram are untouched.

## Technical details
- All changes are in `src/components/dm-shield/demo-inbox.tsx`, sample branch only. The existing `sampleDone` record (message id → "block" | "spam") stays the single source of truth.
  - `blockSampleSender(username)` sets "block" on every row from that sender and shows the shared toast with Undo.
  - `unblockSampleSender(username)` removes the "block" entries for that sender's rows and leaves "spam" alone.
  - The panel works out "blocked" from whether any row from the sender is "block".
- `DMDetail` already accepts `onBlock` / `blocked` / `onUndoBlock`. It now receives them in both modes: live keeps the parent callbacks, sample uses the local functions above.
- The row Undo button shows for `outcome === "block"` in sample mode too. Live behaviour is unchanged.
- The toast text moves into a shared constant `BLOCK_DEMO_TOAST` in `bulk-actions.tsx`, used by both the live (index.tsx) and sample paths, so the wording stays identical.
- The `ConfirmBlockSender` dialog and the `needsEvidenceWarning` rule are reused as they are.
- AGENTS.md: update the demo-block rule to cover the sample inbox sharing `sampleDone` with bulk block.

## Tests and checks
- The existing unit tests for the evidence rule and the dialog still apply.
- Browser, sample inbox:
  - Block a sender from the panel: all their rows show "Blocked (demo)" plus the toast, with zero network requests.
  - In the High filter they show as blocked and have no checkbox.
  - Row Undo restores them.
  - Bulk-block a sender, then the panel shows "Blocked (demo)" and Undo restores them.
  - After analysis, the Elm Street message (high, threat) shows the evidence line in the dialog. This uses about 18 of the 40 analyses.
- Check that bulk Move to spam still works as before.
