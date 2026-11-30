# DM Shield — Instagram-style DM inbox restyle

Visual changes only. Every feature, all 18 mock messages, every piece of text and every behaviour stay the same (counts stay 5 / 5 / 8).

## Look
- White background, near-black text, thin light-grey dividers instead of heavy cards and shadows.
- Sunset gradient (purple #7B4FD6 → pink #D6297A → orange #F58529) used only on: the shield logo mark, the active tab underline, primary buttons.
- System sans-serif font (-apple-system, then Inter), compact spacing.
- Single centred column, max ~600px wide, on every screen size.
- Risk colours unchanged: High red, Medium orange, Low green, Not analysed grey.

## Header
- Shield logo (gradient), name and tagline on the left; red Quick exit always visible on the right. Header sticks to the top while scrolling.

## Tabs
- Plain text tabs with a gradient underline on the active one, like profile tabs. Labels unchanged.

## Demo inbox
- Risk counts become a slim row of three small pills above the list.
- Each message is a DM row separated by a thin divider:
```text
( AV )  pixelpeach.gg (bold)              [ Low ]
        one-line summary (grey)
        [ blurred message · Tap to reveal ]
```
- Round avatar: initials on a soft tinted background; grey silhouette when the sender has no profile picture.
- Avatar ring: red for High, orange for Medium, none for Low or after "Mark as safe".
- High/Medium message text still blurred until "Tap to reveal".

## Detail panel
- Mobile: slides up as a bottom sheet with a drag handle and close button; Quick exit stays visible above it.
- Desktop: slides in as a side panel from the right (since the list is now a narrow centred column).
- Same content and buttons as today, restyled with dividers.

## Other tabs and sections
- Paste a DM form and result card restyled flat with dividers; gradient Analyse button.
- Live Instagram (beta) placeholder: remove the Instagram camera icon and use a neutral link icon; text unchanged.
- Need help? and footer restyled flat; text and links unchanged.

## Technical details
- Tokens in `src/styles.css`: background/foreground/border updated, new `--gradient-sunset` and a `bg-sunset` utility, font token; `--risk-*` kept.
- New `Avatar` component in `src/components/dm-shield/` (initials, silhouette, ring by risk level).
- Button gets a `sunset` look for primary buttons; Tabs styled in the page with underline triggers.
- Detail panel uses the existing shadcn Sheet: `side="bottom"` under the `lg` breakpoint, `side="right"` above; Quick exit header given a higher stacking level than the sheet overlay.
- Check in the browser: counts 5/5/8, red ring + blur on a High row, bottom sheet on mobile with Quick exit visible, no Instagram icon anywhere.
