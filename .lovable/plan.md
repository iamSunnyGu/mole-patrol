# Connect Instagram: live inbox for the test account

## What changes for the user
- "Connect Instagram" on the welcome screen loads the real DMs of the test account and opens the same inbox as the sample (filters, blur for unanalysed/high/medium, detail panel, Analyse inbox, bulk actions, existing 40/10 min limit).
- Header shows "Connected: @{username}", no "Sample" banner, plus a "Refresh inbox" button and "Disconnect" (back to welcome, clears session).
- Refresh fetches again; new messages appear as "Not analysed", messages already analysed this session keep their results.
- While loading: a spinner screen. On failure: a friendly message ("We couldn't load your Instagram messages. Please try again.") with Retry and "Try the sample inbox instead".
- Detail panel for live messages shows "Account signals: not available yet" instead of follower/photo values.
- "Report in Instagram" becomes a real link to instagram.com/{username} only for live rows (sample stays disabled, per the saved rule).

## Technical details
- `src/lib/instagram.functions.ts`: `syncInstagramInbox` (createServerFn, GET-free POST, no input) → calls helper in `src/lib/instagram.server.ts`.
- `instagram.server.ts`: reads INSTAGRAM_PAGE_ID / INSTAGRAM_PAGE_TOKEN; base `https://graph.facebook.com/v27.0`, token as `access_token` query param.
  1. `GET /{PAGE_ID}?fields=instagram_business_account{id,username}` → IG_ID, username.
  2. `GET /{PAGE_ID}/conversations?platform=instagram&limit=10&fields=participants,updated_time,messages.limit(5){id,created_time,from,to,message}`.
  3. Conversations without messages → `GET /{conversation_id}?fields=messages.limit(5){...}`.
  4. Skip messages from IG_ID and messages without text; sort newest first; max 20.
  - Returns `{ ok: true, username, rows }` or `{ ok: false, error: "not_configured" | "unavailable" }`. Logs status code only — never token, IGSID, usernames or text. Token never returned.
- Pure mapping/filtering in `src/lib/instagram-parse.ts`, tested in `src/test/instagram.test.ts` (sender = non-IG participant, own messages skipped, empty text skipped, newest-first, 20 cap).
- Data model: `Sender` gains a live variant — profile signals become `boolean | number | "unknown"`, plus optional `igsid`. Row shape `{ id, created_time, sender, message }`.
- `analyseDm` input schema accepts `"unknown"` for profile signals; `buildUserMessage` writes the username plus the line "Profile signals unavailable for live Instagram messages" instead of the signal fields when unknown. igsid is not sent to Claude.
- `DemoInbox` takes `dms` as a prop instead of reading MOCK_DMS directly (sample passes MOCK_DMS); results are keyed by message id so refresh keeps them. Live inbox mounts with `key` per connection so Disconnect clears everything.
- `src/routes/index.tsx`: screen state adds `loading` / `live`; `ConnectPending` replaced by a loading/error state.
- Privacy footer unchanged (still accurate). AGENTS.md: record live-inbox rules.

## Open point
- The uploaded brief stops mid-sentence after "Keep the results of messages already analysed in this session". Remaining requirements/acceptance criteria are not included in this plan yet.
