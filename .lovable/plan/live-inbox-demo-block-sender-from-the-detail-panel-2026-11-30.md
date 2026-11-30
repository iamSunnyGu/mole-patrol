# Live inbox: demo "Block sender" from the detail panel

## What changes for the user
- In the connected inbox, the detail panel gets an enabled **"Block sender (demo)"** button. The brief names it "Block sender" but also requires "demo" on the button, so the label includes it. It sits under "Report to eSafety". Sample inbox detail panel: unchanged, no button.
- Clicking it opens a confirm dialog:
  - Title "Block @{username}?"
  - Text "They won't be able to message you. Nothing is deleted."
  - Only for high-risk messages with category threat or sextortion: "Take a screenshot of this message first — you may need it as evidence for eSafety or police."
  - Buttons "Cancel" and "Block (demo)".
- On confirm: every live row from that sender shows the existing greyed "Blocked (demo)" badge, and a toast reads "Demo only — nothing was sent to Instagram. Real blocking needs Meta App Review." with an **Undo** action.
- Undo is also on the rows: a blocked row shows a small "Undo" button next to the badge. Undo removes the state for all of that sender's rows.
- An open detail panel for a blocked sender shows "Blocked (demo)" with Undo in place of the button.
- Refresh inbox keeps the blocked state, including on new messages from that sender. Disconnect clears it. Bulk Block / Move to spam stay disabled with their tooltip.
- No network calls, nothing stored or logged. Sample inbox, analysis and syncInstagramInbox are untouched.

## Technical details
- Blocked state is a `Set` of sender keys held in `src/routes/index.tsx` next to `live`, so it survives refresh and is reset in `leave()`. It's passed to the live `DemoInbox` as `blockedSenders` + `onBlock` / `onUnblock`. The key is the sender username: igsid is in the row too, but username is enough and nothing leaves the browser.
- `DemoInbox`: a live row counts as done when its sender is blocked. It reuses the existing `outcome` rendering ("Blocked (demo)" badge, opacity/grayscale) and adds the row Undo button (stopPropagation). Sample `done` logic is unchanged.
- New `ConfirmBlockSender` dialog in `src/components/dm-shield/bulk-actions.tsx`, reusing AlertDialog with z-[70] like ConfirmBulk.
- Evidence-line rule `needsEvidenceWarning(level, category)` in `src/lib/analysis-parse.ts`: high + threat/sextortion only, with category normalisation shared with `needsESafetyReport`.
- `DMDetail` gets optional `onBlock` / `blocked` / `onUndoBlock` props. They're passed only from the live inbox.
- Toast via `sonner` `toast(..., { action: { label: "Undo", onClick } })`.

## Tests and checks
- Unit tests: `needsEvidenceWarning` is true only for high threat/sextortion, false for sexual harassment, medium, low and unanalysed.
- Browser, live inbox: block a sender → all their rows show "Blocked (demo)" plus the toast, with zero network requests recorded during the click and confirm. Undo restores the rows. Refresh keeps the state, Disconnect clears it, and the sample detail panel has no Block button.
- The evidence line is checked with a component test (dialog with a high/threat analysis), since the live inbox currently has no high-risk threat message.
