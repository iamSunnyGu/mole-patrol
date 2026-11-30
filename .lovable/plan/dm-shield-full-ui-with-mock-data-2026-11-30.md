# DM Shield — full UI with mock data

Build the complete DM Shield front end from the uploaded brief. No backend or AI: all results come from the brief's mock data.

## Look and feel
- Calm, trustworthy: soft purple (#7B4FD6) as the main colour, warm off-white background, rounded cards, gentle shadows.
- Risk colours: High red, Medium orange, Low green, Not analysed grey.
- Works on phones: on small screens the detail panel opens as a full-screen sheet; on desktop it sits beside the list.

## Page layout (single page)
```text
[ DM Shield  · tagline ]                       [ Quick exit (red) ]
[ Demo inbox | Paste a DM | Live Instagram (beta) ]
-------------------------------------------------------------------
 Summary bar: High n · Medium n · Low n
 DM list (left)                 | Detail panel (right)
-------------------------------------------------------------------
[ Need help? 000 · 1800RESPECT 1800 737 732 · eSafety report link ]
[ Footer privacy note ]
```

## Features
1. Header with name, tagline and Quick exit — instantly replaces the page with bom.gov.au (no back-button return).
2. Tabs: Demo inbox, Paste a DM, Live Instagram (beta).
3. Demo inbox: all 12 mock DMs — sender, risk badge, one-line summary. High/Medium message text blurred with "Tap to reveal".
4. Detail panel on click: account flags, content flags, summary, recommended action, disabled "Open in Instagram", and "Mark as safe" (turns the item Low for this session and updates counts).
5. Summary bar with high / medium / low counts.
6. Paste a DM: message box, optional sender fields (username, has profile picture, follower count, follows you, you follow them), Analyse button. For now shows a placeholder "Not analysed" result card explaining AI analysis is coming.
7. Live Instagram (beta): "Connect a test account" placeholder.
8. Need help? panel with tappable 000 and 1800 737 732 phone links and the eSafety link.
9. Footer privacy note, text exactly as in the brief.

## Technical details
- TanStack Start route `/` replaced; components in `src/components/dm-shield/`; mock data in `src/data/mock-dms.ts` typed so real analysis can replace `mock_analysis` later.
- Quick exit uses `window.location.replace`.
- Design tokens (purple, risk colours) added to `src/styles.css`; shadcn Tabs/Badge/Card/Sheet.
- Page title/description set to DM Shield.
