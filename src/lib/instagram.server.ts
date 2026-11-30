import type { InboxRow } from "@/data/mock-dms";
import { graphErrorKind, toInboxRows, type GraphConversation } from "./instagram-parse";

const BASE = "https://graph.facebook.com/v27.0";
const MSG_FIELDS = "messages.limit(5){id,created_time,from,to,message}";

export type SyncResult =
  | { ok: true; username: string; rows: InboxRow[] }
  | { ok: false; error: "expired" | "unavailable" };

class GraphError extends Error {
  constructor(public kind: "expired" | "unavailable") { super(kind); }
}

async function graph<T>(path: string, params: Record<string, string>, token: string): Promise<T> {
  const url = new URL(BASE + path);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  url.searchParams.set("access_token", token);
  let res: Response;
  try {
    res = await fetch(url);
  } catch {
    console.warn("syncInstagramInbox: network error reaching Graph API");
    throw new GraphError("unavailable");
  }
  const body = (await res.json().catch(() => null)) as unknown;
  if (!res.ok) {
    // Status only — never the URL (holds the token), ids, usernames or text.
    console.warn(`syncInstagramInbox: Graph API returned ${res.status}`);
    throw new GraphError(graphErrorKind(body));
  }
  return body as T;
}

export async function syncInstagramInboxServer(): Promise<SyncResult> {
  const pageId = process.env["INSTAGRAM_PAGE_ID"];
  const token = process.env["INSTAGRAM_PAGE_TOKEN"];
  if (!pageId || !token) return { ok: false, error: "unavailable" };
  try {
    const page = await graph<{ instagram_business_account?: { id?: string; username?: string } }>(
      `/${pageId}`, { fields: "instagram_business_account{id,username}" }, token);
    const ig = page.instagram_business_account;
    if (!ig?.id) return { ok: false, error: "unavailable" };
    const list = await graph<{ data?: GraphConversation[] }>(`/${pageId}/conversations`, {
      platform: "instagram", limit: "10", fields: `participants,updated_time,${MSG_FIELDS}`,
    }, token);
    const conversations = await Promise.all((list.data ?? []).map(async (c) => {
      if (c.messages?.data?.length || !c.id) return c;
      const full = await graph<GraphConversation>(`/${c.id}`, { fields: MSG_FIELDS }, token);
      return { ...c, messages: full.messages ?? { data: [] } };
    }));
    return { ok: true, username: ig.username ?? "", rows: toInboxRows(conversations, ig.id) };
  } catch (e) {
    return { ok: false, error: e instanceof GraphError ? e.kind : "unavailable" };
  }
}
