# Connect Instagram: live inbox for the test account

## What changes for the user
- "Connect Instagram" on the welcome screen loads the real DMs of the test account and opens the same inbox as the sample (filters, blur for unanalysed/high/medium, detail panel, Analyse inbox, bulk actions, existing 40/10 min limit).
- Header shows "Connected: @{username}", no "Sample" banner, plus a "Refresh inbox" button and "Disconnect" (back to welcome, clears session).
- Refresh fetches again; new messages appear as "Not analysed", messages already analysed this session keep their results.
- While loading: a spinner screen. Errors: Meta error code 190 → "Instagram connection expired — try the sample inbox"; any other Instagram error → "Couldn't reach Instagram — try the sample inbox", each with a button to open the sample inbox. Refresh failures show the same message above the list and keep the current rows. Never crashes.
- Block / Move to spam stay visible in the live inbox but disabled, with the tooltip "Coming soon — Meta's moderation API needs App Review". The sample inbox keeps its simulated "Blocked (demo)" behaviour.
- "Report to eSafety" works as in the sample inbox.
- Detail panel for live messages shows "Account signals: not available yet" instead of follower/photo values.
- "Report in Instagram" becomes a real link to https://www.instagram.com/{username}/ (new tab) only for live rows (sample stays disabled, per the saved rule).

## Technical details
- `src/lib/instagram.functions.ts`: `syncInstagramInbox` (createServerFn, GET-free POST, no input) → calls helper in `src/lib/instagram.server.ts`.
- `instagram.server.ts`: reads INSTAGRAM_PAGE_ID / INSTAGRAM_PAGE_TOKEN; base `https://graph.facebook.com/v27.0`, token as `access_token` query param.
  1. `GET /{PAGE_ID}?fields=instagram_business_account{id,username}` → IG_ID, username.
  2. `GET /{PAGE_ID}/conversations?platform=instagram&limit=10&fields=participants,updated_time,messages.limit(5){id,created_time,from,to,message}`.
  3. Conversations without messages → `GET /{conversation_id}?fields=messages.limit(5){...}`.
  4. Skip messages from IG_ID and messages without text; sort newest first; max 20.
  - Returns `{ ok: true, username, rows }` or `{ ok: false, error: "expired" | "unavailable" }` ("expired" when the Graph error body has code 190; missing secrets → "unavailable"). Logs status code only — never token, IGSID, usernames or text. Token never returned.
- Pure mapping/filtering in `src/lib/instagram-parse.ts`, tested in `src/test/instagram.test.ts` (sender = non-IG participant, own messages skipped, empty text skipped, newest-first, 20 cap).
- Data model: `Sender` gains a live variant — profile signals become `boolean | number | "unknown"`, plus optional `igsid`. Row shape `{ id, created_time, sender, message }`.
- `analyseDm` input schema accepts `"unknown"` for profile signals; `buildUserMessage` writes the username plus the line "Profile signals unavailable for live Instagram messages" instead of the signal fields when unknown. igsid is not sent to Claude.
- `DemoInbox` takes `dms` as a prop instead of reading MOCK_DMS directly (sample passes MOCK_DMS); results are keyed by message id so refresh keeps them. New prop `bulkDisabledReason` disables BulkBar buttons with a tooltip. Live inbox mounts with `key` per connection so Disconnect clears everything.
- `src/routes/index.tsx`: screen state adds `loading` / `live`; `ConnectPending` replaced by a loading/error state.
- Privacy footer unchanged (still accurate). AGENTS.md: record live-inbox rules.

## Checks after building
- Unit tests for mapping/filtering and the 190 error mapping.
- Live browser run: Connect shows real DMs with usernames; Analyse gives badges/summaries/reasons; own messages hidden; Block/Spam disabled with tooltip; Refresh keeps earlier results; no browser requests to graph.facebook.com or api.anthropic.com; sample inbox unchanged.
- The Elm Street refresh test needs someone to send that DM to the test account; the invalid-token case is checked by unit test, since breaking the real token would take the demo offline.
