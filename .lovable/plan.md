# Mole Patrol — welcome screen → one inbox

## What changes
1. Remove the three tabs and the whole "Paste a DM" feature (screen and code).
2. New welcome screen (shown on every fresh load):
   - Logo, "Mole Patrol", tagline "See the risk before you read the message."
   - Three steps with icons: Connect your account → We flag risky DMs, blurred → You decide who to block.
   - Gradient button "Connect Instagram" (no Instagram logo), text button "Try with a sample inbox".
   - "We don't store your messages." and a "Need help?" link that jumps to the help panel.
3. "Connect Instagram" → friendly screen: "Instagram connection is being set up for this demo." + button "Try the sample inbox instead" (and a Back link).
4. Sample inbox view:
   - Slim banner: "Sample inbox — all messages are fictional."
   - Account bar: "@sample_creator" + grey "Sample" pill, "Refresh inbox" icon button (hidden for sample), "Back" link to welcome.
   - Inbox itself unchanged: count filters + All, blur/Tap to reveal, details panel, select / Select all, Block / Move to spam with confirmation, "(demo)" labels.
   - Back clears blocked, revealed, selected and marked-safe state.
5. Header with Quick exit, Need help panel and footer privacy note stay on every screen.

```text
Welcome ──Try sample──────────────► Inbox (sample)
   │                                   │ Back
   └─Connect Instagram─► Setting up ──Try sample instead──► Inbox
   ◄───────────────────────────────────┘
```

## Technical details
- `src/routes/index.tsx`: in-memory `screen` state (`welcome | connecting | inbox`); inbox mounted with a fresh `key` each entry so Back resets all DemoInbox state.
- New `src/components/dm-shield/welcome.tsx`, `connect-pending.tsx`, `inbox-header.tsx` (props: account, isSample, onBack, onRefresh).
- Delete `paste-dm.tsx`; drop Tabs usage. `DisabledBulkButtons` no longer used (Live tab gone) — remove its export.
- Verify in browser at desktop and phone size against the acceptance criteria; existing inbox-filter tests unchanged.
