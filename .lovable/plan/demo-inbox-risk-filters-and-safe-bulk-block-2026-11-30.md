# Demo inbox — risk filters and safe bulk block

Design and existing features stay the same. Everything lives in memory and resets on refresh.

## What changes
1. **Filter chips**: an "All" chip, then the High / Medium / Low count chips, all clickable. The active chip gets a stronger outline. Clicking the active chip again goes back to All. Counts always cover all 18 messages.
2. **Selection** (High or Medium filter only): a checkbox on each row plus a "Select all" toggle above the list. Opening High the first time ticks all 5 high-risk rows. Low rows never get a checkbox. Ticking a checkbox doesn't open the message.
3. **Bulk action bar**: with 1+ rows ticked, a bar sticks to the bottom of the screen with "Block selected (N)" and "Move to spam (N)".
4. **Confirmation dialog** (in the app, not a browser pop-up): lists every ticked username, says "You can unblock people later in Instagram settings.", with "Cancel" and "Block N accounts". Nothing is blocked without it.
5. **Simulated result**: blocked rows turn grey, show "Blocked (demo)" and stay in the list; their ticks clear. Toast: "N accounts blocked (demo only)". Counts don't change.
6. **Live Instagram (beta) tab**: the same two buttons appear disabled; hovering or tapping shows "Coming soon — needs Meta's moderation API approval".

## Open point
"Move to spam" uses the same dialog. I'll make its confirm button say "Move N to spam" and the result show "Moved to spam (demo)", unless you want it identical to Block.

## Checks
In the browser, desktop and phone size: High shows 5 ticked → untick one → "Block selected (4)" → dialog lists those 4 → confirm → 4 rows "Blocked (demo)", counts still 5/5/8 → click High again → 18 rows. Bar and dialog usable on phone.

## Technical details
- `demo-inbox.tsx`: new state `filter`, `selected: Set<id>`, `blocked: Record<id, "blocked"|"spam">`, `preselectedHigh` flag. Rows filtered by effective level (after "Mark as safe").
- New `bulk-actions.tsx`: sticky bottom bar (`fixed inset-x-0 bottom-0`, centred 600px, safe-area padding) and confirm dialog using shadcn `AlertDialog`; a `disabled` variant wrapped in `Tooltip` reused in the Live tab.
- shadcn `Checkbox`; sonner `Toaster` mounted once in `__root.tsx` if not already.
- List gets bottom padding while the bar is visible so the last row isn't hidden.
- Small vitest for filter/preselect/count logic in a pure helper.
