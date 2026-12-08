# Mole Patrol

**See the risk before you read the message.**

Mole Patrol helps women creators triage Instagram DMs without having to read every abusive one. It flags risky messages, blurs them, explains *why* they are risky, and leaves the decision — block, move to spam, report — to her.

Built in a weekend at **SheHacks Melbourne 2026** (Girl Geek Academy) by a three-person team — see [Team](#team).

🔗 **Live demo:** [mole-patrol.lovable.app](https://mole-patrol.lovable.app) — click **Try with a sample inbox** (all messages are fictional)

📊 **Pitch deck:** [docs/pitch-deck.pdf](docs/pitch-deck.pdf) — the 9 slides we presented at SheHacks (designed by Louise Wong)

<table>
  <tr>
    <td><img src="docs/screenshots/01-welcome.png" width="240" alt="Welcome screen"></td>
    <td><img src="docs/screenshots/02-inbox-analysed.png" width="240" alt="Analysed inbox with risky messages blurred"></td>
    <td><img src="docs/screenshots/03-threat-detail.png" width="240" alt="Detail view of an implied threat flagged High"></td>
  </tr>
  <tr>
    <td align="center">Welcome</td>
    <td align="center">Risky DMs flagged & blurred</td>
    <td align="center">Why it's risky + what to do</td>
  </tr>
</table>

## The problem

Creators — especially women — receive harassment, threats and scams in their DMs, often from freshly made burner accounts. Platform filters mostly match keywords, so a message like:

> *"Nice house you've got on Elm Street 🙂"*

contains no bad words and slips through — even though it is an implied threat. Reading every message to find the dangerous ones is itself harmful.

## What it does

- **Analyses each DM with Claude** using both the message text and sender account signals (no profile picture, 0 followers, random-digit username, no mutual follow).
- **Risk level + plain-language reasons** — `High` / `Medium` / `Low`, with separate *account flags* and *content flags*, readable in five seconds.
- **Blurs risky messages by default** — she sees the risk before she reads the words ("Tap to reveal").
- **Safety-first next steps** — threats always lead with *"call 000 if you're in danger, then report to eSafety"*; never suggests replying to or confronting the sender.
- **She decides, never automatic** — filter by risk, select, then block or move to spam behind a confirmation dialog.
- **Evidence is kept, not deleted** — blocked senders move to a *Blocked* list because she may need them for eSafety or police.
- **Quick exit** button and help lines (000, 1800RESPECT, eSafety) on every screen.

<table>
  <tr>
    <td><img src="docs/screenshots/04-bulk-block-confirm.png" width="240" alt="Bulk block confirmation dialog"></td>
    <td><img src="docs/screenshots/05-blocked-list.png" width="240" alt="Blocked list kept as evidence"></td>
  </tr>
  <tr>
    <td align="center">Confirm before blocking</td>
    <td align="center">Blocked, but kept as evidence</td>
  </tr>
</table>

## What we demoed live at SheHacks

The sample inbox shows the idea; the live demo showed that it works on real Instagram. For the pitch we set up test accounts created only for this prototype: an Instagram professional (Creator) account playing the creator, and a separate account playing the sender. That way the judges could watch a harassing DM arrive on a real account and get caught in real time.

**The live flow (about 90 seconds on stage):**

1. **Connect** — Mole Patrol read the creator account's real DMs through Meta's official Instagram Messaging API (no scraping). The Instagram account was linked to a Facebook Page, and the server used a Page access token. The token never reached the browser and no messages were stored.
2. **Send** — on stage, a teammate sent *"Nice house you've got on Elm Street 🙂"* from the sender account.
3. **Detect** — after Refresh, the message appeared blurred and flagged **High · threat**, with the first step: *call 000 if you're in danger, then report to eSafety*.
4. **Act** — she tapped **Block sender**, was reminded to screenshot evidence, and confirmed. The message left her inbox but stayed in the *Blocked* list as evidence (simulated — see below).
5. **Report** — *Report in Instagram* opened the real conversation in Instagram.

Live messages were analysed on text and username only: Meta's profile endpoint returned a user-consent error for sender details (followers, profile photo), so the prompt treats missing signals as unknown, never as safe.

**Blocking: pending Meta App Review.** We configured the Page, token and permissions and called Meta's Moderate Conversations API (`block_user` / `move_to_spam`) directly. It returns `(#10) permission denied` until the app gains Advanced Access through Meta App Review, so in the app, Block and Move to spam run inside Mole Patrol only. See [docs/meta-api-notes.md](docs/meta-api-notes.md).

**Status — live connection retired:** the test accounts existed for the on-stage demo. Afterwards we deleted the Meta app, invalidating all access tokens, and removed all secrets. The public demo uses a fictional sample inbox. The integration code remains in `src/lib/instagram.*.ts`, with tests in `src/test/instagram.test.ts`.

## How it works

```
Browser (React)                 Server functions                External
───────────────                 ────────────────                ────────
Sample / live inbox  ──────▶    analyseDm            ──────▶    Anthropic Messages API (Claude)
                                 · rate limit (40 / visitor / 10 min)
                                 · sender + message wrapped in tags (prompt-injection guard)
                                 · JSON validated with zod
                     ──────▶    syncInstagramInbox   ──────▶    Meta Graph API (retired)
```

- All API keys live server-side only (Lovable Secrets) — never in browser code or this repo.
- No database: messages, profiles and AI results live only in the browser session.
- Server logs record status codes only — never message text, usernames or tokens.

More detail: [docs/prompt-design.md](docs/prompt-design.md) · [docs/safety-review.md](docs/safety-review.md)

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 19, TanStack Start / Router, Tailwind CSS 4, shadcn/ui |
| Backend | TanStack server functions, zod validation |
| AI | Anthropic Claude (`claude-sonnet-5-5`), prompt iterated in the Anthropic Console |
| Integration | Meta Graph API — Instagram Messaging via Facebook Page token (retired) |
| Testing | Vitest + Testing Library — 30 tests across risk rules, parsing, filters, dialogs and Instagram mapping |
| Build & hosting | Lovable (AI-assisted development), Vite |

## How it was built

Sunny wrote the product spec and the Lovable prompts that drove each change, designed and tested the Claude prompt ([docs/prompt-design.md](docs/prompt-design.md)), set the safety rules ([docs/safety-review.md](docs/safety-review.md)) and did the Meta / Instagram API setup ([docs/meta-api-notes.md](docs/meta-api-notes.md)). The app was built in Lovable (AI-assisted development), which authored most of the commits.

## Run locally

```sh
git clone https://github.com/iamSunnyGu/mole-patrol.git
cd mole-patrol
bun install            # or: npm install
cp .env.example .env   # add your own ANTHROPIC_API_KEY
bun run dev            # or: npm run dev
bun run test           # or: npm test — runs the 30 Vitest tests
```

## What's next

- Pass Meta App Review → real block / move to spam, open to any creator via Facebook Login
- Consent-based account signals for live senders (profile photo, followers, follow status)
- Real-time alerts via webhooks
- Detect harassers who return on new accounts
- One-click evidence pack for eSafety reports; extend to comments

## Team

Built at [SheHacks Melbourne 2026](https://girlgeekacademy.com/shehacks/) (30 Nov – 1 Dec), where every team is formed around three roles:

| Role | Who | Focus on Mole Patrol |
|---|---|---|
| **Hacker** — builds the prototype | **Sunny (Xuanyi) Gu** · [GitHub](https://github.com/iamSunnyGu) · [LinkedIn](https://www.linkedin.com/in/xuanyi-gu-sunny) | Product spec, Claude prompt design & testing, app build, Meta / Instagram API integration |
| **Hustler** — coordination, business & pitch | **Rachel (Ruixi) Ye** · [LinkedIn](https://www.linkedin.com/in/ruixi-ye-945b2b262/) | Coordination, problem research, pitch narrative |
| **Hipster** — design & user research | **Louise Wong** · [LinkedIn](https://www.linkedin.com/in/louise-wong-55346aa1/) | Pitch presentation slide design, user experience and user research |


## License

[MIT](LICENSE)
