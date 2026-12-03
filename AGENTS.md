<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->


- Risk colours are semantic tokens (--risk-*) in src/styles.css; never hard-code risk colours.
- DM detail sheet is non-modal (`modal={false}`) so the Quick exit header stays clickable and in the accessibility tree while it is open; header sits at z-[60].
- Primary buttons use the `bg-sunset` gradient utility (default Button variant); keep the gradient limited to logo mark, active tab underline and primary buttons.
- Demo inbox bulk block/spam is simulated in memory and always goes through the ConfirmBulk dialog; never act without it (user safety requirement).
- Inbox filter/selection rules live in src/lib/inbox-filter.ts with tests in src/test/inbox-filter.test.ts, so logic is testable apart from UI.
- App flow is welcome → sample inbox, held in in-memory screen state in src/routes/index.tsx; DemoInbox is remounted by key on each entry so Back clears all session state. The live Instagram path stays implemented but is unreachable: the welcome screen's Instagram action is a disabled "Connect Instagram (retired)" button, so no entry point calls it.
- DM analysis runs only server-side in src/lib/analyse.server.ts (Anthropic key never in client, no logging of message/sender/AI content — privacy requirement); parsing/validation in src/lib/analysis-parse.ts, tested in src/test/analysis.test.ts.
- Analysis rate limit (40/visitor/10 min) is an in-memory per-instance limiter in src/lib/rate-limit.ts; no platform primitive exists, so it resets on restart.
- Sample inbox shows only live analysis results; mock_analysis in mock-dms.ts is kept as reference data but never rendered.
- Live Instagram inbox: syncInstagramInbox (src/lib/instagram.server.ts) reads the Page token server-side only and logs status codes only (never token, URL, sender ids, usernames or text); mapping rules live in src/lib/instagram-parse.ts, tested in src/test/instagram.test.ts.
- DemoInbox is shared by sample and live (`live` prop): live enables real "Report in Instagram" links and disables bulk block/spam until Meta App Review; sample stays simulated.
- Live senders have "unknown" profile signals (Meta needs extra consent); Claude gets only the username plus a signals-unavailable note, and igsid is stripped before analysis.
- Demo blocking (both inboxes, panel or sample bulk) adds the username to a blocked-senders Set: rows leave the inbox and counts, and are kept in the "Blocked (demo)" list for evidence, never deleted. Live set lives in src/routes/index.tsx (Refresh keeps it, Disconnect clears it), sample set in DemoInbox (Back clears it). Never call Meta; keep "demo" in the toast and list title.
