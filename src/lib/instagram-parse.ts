import type { InboxRow } from "@/data/mock-dms";

export const MAX_ROWS = 20;

type IgUser = { id?: string; username?: string };
export type GraphMessage = { id?: string; created_time?: string; from?: IgUser; message?: string };
export type GraphConversation = {
  id?: string;
  participants?: { data?: IgUser[] };
  messages?: { data?: GraphMessage[] };
};

/** Meta error code 190 = expired or invalid access token. */
export function graphErrorKind(body: unknown): "expired" | "unavailable" {
  const code = (body as { error?: { code?: unknown } } | null)?.error?.code;
  return code === 190 ? "expired" : "unavailable";
}

/**
 * Turns conversations into incoming inbox rows: skips our own messages and ones
 * without text, newest first, at most MAX_ROWS. Profile signals are unknown.
 */
export function toInboxRows(conversations: GraphConversation[], igId: string): InboxRow[] {
  const rows: InboxRow[] = [];
  for (const c of conversations) {
    const other = c.participants?.data?.find((p) => p.id && p.id !== igId);
    for (const m of c.messages?.data ?? []) {
      const from = m.from ?? other;
      if (!m.id || !from?.id || from.id === igId) continue;
      const text = typeof m.message === "string" ? m.message.trim() : "";
      if (!text) continue;
      rows.push({
        id: m.id,
        created_time: m.created_time ?? "",
        message: text.slice(0, 2000),
        sender: {
          username: from.username ?? other?.username ?? "unknown",
          name: "",
          has_profile_pic: "unknown",
          follower_count: "unknown",
          follows_you: "unknown",
          you_follow_them: "unknown",
          is_verified: false,
          igsid: from.id,
        },
      });
    }
  }
  return rows
    .sort((a, b) => Date.parse(b.created_time || "0") - Date.parse(a.created_time || "0"))
    .slice(0, MAX_ROWS);
}
