# Mole Patrol

**See the risk before you read the message.**

Mole Patrol helps women creators triage Instagram DMs without having to read every abusive one. It flags risky messages, blurs them, explains *why* they are risky, and leaves the decision — block, move to spam, report — to her.

Built in a weekend at **SheHacks Melbourne 2026** (Girl Geek Academy) by a three-person team — see [Team](#team).

🔗 **Live demo:** [mole-patrol.lovable.app](https://mole-patrol.lovable.app) — click **Try with a sample inbox** (all messages are fictional)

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

Beyond the sample inbox, Mole Patrol connected to a **real Instagram professional account** through Meta's official API (no scraping):

- **Read real DMs** — the server fetched conversations with a Facebook Page access token (the Instagram account was linked to a Page). The token never reached the browser and no messages were stored.
- **Live risk analysis** — during the pitch a teammate sent *"Nice house you've got on Elm Street 🙂"*; after Refresh it appeared blurred and flagged **High**.
- **Report in Instagram** linked straight to the real conversation.

**Why blocking stayed simulated:** Meta's Moderate Conversations API (`block_user` / `move_to_spam`) was fully configured — Page, token and permissions — but returned `(#10) permission denied` even for our own test accounts. It requires Advanced Access through Meta App Review, which takes days, not a weekend. See [docs/meta-api-notes.md](docs/meta-api-notes.md).

**Status:** the test accounts and tokens were removed after the event, so the live connection is retired. The code remains in `src/lib/instagram.*.ts` with tests in `src/test/instagram.test.ts`.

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

## Run locally

```sh
git clone https://github.com/iamSunnyGu/mole-patrol.git
cd mole-patrol
npm install
cp .env.example .env   # add your own ANTHROPIC_API_KEY
npm run dev
npm test               # run the test suite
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
| **Hustler** — coordination, business & pitch | **Rachel (Ruixi) Ye** · [LinkedIn](https://www.linkedin.com/in/ruixi-ye-945b2b262/) | Project coordination and business case |
| **Hipster** — design & user research | **Louise Wong** · [LinkedIn](https://www.linkedin.com/in/louise-wong-55346aa1/) | Pitch presentation slide design, user experience and user research |


## License

[MIT](LICENSE)
