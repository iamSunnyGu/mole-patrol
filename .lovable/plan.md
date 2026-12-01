# Blocked senders leave the inbox (demo)

## What changes for the user
- After "Block (demo)", from the detail panel or the sample bulk Block, all of that sender's messages fade and collapse out of the list. This takes about a quarter of a second, and happens instantly for people who turn off motion.
- The High / Medium / Low counts and the filters stop counting them, as do "Select all" and the bulk bar. If the detail panel is showing one of their messages, it closes.
- The notice reads "Blocked @{username} (demo) — moved out of your inbox. Nothing was sent to Instagram." with **Undo**.
  - A bulk block of several senders shows one notice instead: "Blocked {n} senders (demo) — moved out of your inbox. Nothing was sent to Instagram." Its Undo brings them all back.
- A small **"Blocked (n)"** link sits under the message list when at least one sender is blocked. It opens a window titled "Blocked (demo)" listing each sender: username, number of messages and their highest risk badge, each with an **Unblock** button.
  - A line explains: "Messages are kept here, not deleted — you may need them as evidence."
  - Unblocking, or Undo, brings the messages back exactly as they were, with their analysis results and the blur still on.
- This works the same in the sample inbox and the connected inbox:
  - In the connected inbox, Refresh inbox keeps blocked senders hidden, including new messages from them. Disconnect clears everything.
  - In the sample inbox, Back clears everything.
- The greyed "Blocked (demo)" row badge and the row Undo from the last change go away, because blocked rows are no longer in the list. "Moved to spam (demo)" rows stay in the list, greyed, as now.
- In the connected inbox, bulk Block / Move to spam stay disabled with their tooltip. No server calls, nothing stored or logged. The analysis and loading from Instagram are untouched.

## Technical details
- One blocked-senders model for both inboxes: a `Set<string>` of usernames.
  - Live: kept in `src/routes/index.tsx` as now, so Refresh keeps it.
  - Sample: kept in DemoInbox state, so the remount on Back clears it.
  - Sample bulk Block writes to this set instead of `sampleDone` "block" entries. `sampleDone` keeps only "spam".
- New pure helpers in `src/lib/inbox-filter.ts`, tested in `src/test/inbox-filter.test.ts`:
  - `inboxRows(rows, blocked)` excludes blocked senders.
  - `blockedSummary(rows, blocked, levelOf)` gives one entry per sender with message count and highest risk (high > medium > low > unanalysed).
- DemoInbox builds `visible`, `counts`, `selectable` and "Select all" from `inboxRows`. Analysis `results` stay keyed by message id and are never removed, so unblocking restores everything.
- Exit animation: a short-lived `leaving` set of message ids. Those rows get a fade + collapse class (CSS grid-rows 1fr→0fr plus opacity, `motion-reduce:transition-none`) and are dropped when `onTransitionEnd` fires. A timeout fallback covers browsers that skip the transition.
- Blocking closes the sheet when `selected.sender.username` is in the blocked set.
- New `BlockedList` dialog component in `src/components/dm-shield/blocked-list.tsx` (AlertDialog-style z-[70], non-destructive close). It reuses `RiskBadge`.
- Toast text is built by a helper `blockedToast(usernames)` in `bulk-actions.tsx`, replacing `BLOCK_DEMO_TOAST`. The sample bulk-block toast switches to this wording.
- AGENTS.md: replace the demo-block rule. Blocked senders are a username set hidden from the inbox and kept in the Blocked (demo) list, never deleted.

## Tests and checks
- Unit tests:
  - `inboxRows` hides every row of a blocked sender and keeps others.
  - `blockedSummary` counts messages and picks the highest risk.
  - The counts exclude blocked senders.
- Browser, sample inbox:
  - After analysis, block a sender from the panel: their rows disappear, the High count drops, the panel closes and the notice appears.
  - Undo brings the rows back with the same badge.
  - Bulk-block two senders, then "Blocked (2)" lists both with counts and badges, and Unblock restores one.
  - Zero network requests during the block.
- Browser, connected inbox: block a sender, then Refresh inbox keeps them hidden. Disconnect and reconnect shows them again.
- Running the analysis twice uses about 30 of the 40 analyses per 10 minutes. The connected-inbox check runs without analysis to save quota.
