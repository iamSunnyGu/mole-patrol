# Connecting to Instagram: notes from the weekend

What we learned getting Mole Patrol to read real Instagram DMs through Meta's official APIs in under two days. IDs and account names are intentionally left out.

## The path that worked

1. **Instagram professional account** (Creator) with *Allow access to messages* turned on.
2. **Meta app** with the *Manage messaging & content on Instagram* use case.
3. **Business portfolio** — required for new apps. Our first attempt was blocked because the Facebook account was "too new"; a teammate with an older account created the portfolio and invited us.
4. **Facebook Page** owned by the portfolio, with the Instagram account connected to it.
5. **Page access token** (with `instagram_basic`, `instagram_manage_messages`, `pages_show_list`, `pages_read_engagement`, `business_management`), extended to a long-lived token and stored only in server-side secrets.
6. Read conversations:

```
GET /{page-id}/conversations?platform=instagram&fields=participants,updated_time,messages{…}
```

## Surprises

| Expectation | Reality |
|---|---|
| Use "Instagram API with Instagram Login" and `graph.instagram.com` | New apps can only use the **unified (Facebook) login** flow on `graph.facebook.com`, which requires a business portfolio. |
| Generate the token in the app's login configuration | The unified login configuration can only be created from a template and couldn't include Page permissions — the working Page token came from **Graph API Explorer**. |
| Read sender profile signals (followers, profile photo) | `GET /{IGSID}?fields=…` returned a **user-consent error** — so live messages are analysed on text and username only. The prompt treats missing signals as unknown, never as safe. |
| Block / move to spam via `POST /{page-id}/moderate_conversations` | A fake ID returned `#100 invalid ID` (the endpoint and token were accepted), but real IDs returned **`#10 permission denied`** — even for accounts with app roles and for the app admin's own account. Conclusion: the action needs **Advanced Access via App Review**, not more configuration. |

## Decisions

- **Stop-loss rule:** one hour on real moderation; when it failed we shipped a read-only live inbox and kept blocking as a clearly labelled demo.
- **No scraping, ever** — official API or nothing.
- **Tokens never in the browser or the repo** — server functions only, logs record status codes only.
- **After the event:** the app was deleted (invalidating every token), secrets were removed, and the live connection was retired in the UI.
