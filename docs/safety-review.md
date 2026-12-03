# Safety & privacy review

Mole Patrol handles some of the most sensitive messages a person can receive, so safety was a design input, not an afterthought.

## Principles

- **No auto-blocking.** Every block or move-to-spam goes through a confirmation dialog; she decides.
- **Explain every flag.** Each risk level comes with account and content reasons in plain language.
- **Store nothing.** No database. Messages and AI results live only in the browser session; Back / Disconnect clears them.
- **Keep evidence.** Blocked senders are moved to a *Blocked* list, never deleted. For threats and sextortion, the dialog reminds her to screenshot evidence (not intimate images) before blocking.
- **Danger first.** Threats always lead with "call 000 if you're in danger, then report to eSafety". Help lines are on every screen.
- **Blur by default.** Unanalysed and risky messages are blurred until she chooses to reveal them.

## Technical safeguards

- API keys and tokens exist only in server-side secrets; the Instagram sender ID is stripped before analysis.
- DM text and sender info are wrapped in tags and the prompt treats them as data (prompt-injection test case included).
- Claude's output is schema-validated with zod; invalid output is treated as an error.
- eSafety links and evidence reminders are decided in code from the risk level and category, not free text.
- Per-visitor rate limit on analysis (40 per 10 minutes).
- Server logs record status codes only — never message text, usernames, IDs or tokens.
- Quick exit button always visible, including when the detail panel is open.

## Known limitations (honest list)

Reviewed during the hackathon and deliberately left for later:

1. Quick exit leaves the page in browser history and the tab title; there is no keyboard shortcut.
2. No explicit consent step before messages are sent to Anthropic for analysis (it is stated in the footer).
3. Prompt-injection defence is prompt-level only; there is no keyword-based fallback in code.
4. The model's recommended action is not cross-checked in code (000 / eSafety guidance relies on the model plus category rules).
5. Help links also leave browser history.
6. The rate limiter is in memory and per instance, so it resets on restart.
7. Error handling is generic and could be more specific.
8. Risk counts can shift slightly between runs because model judgements are not fully deterministic.
