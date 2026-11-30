import { describe, it, expect } from "vitest";
import { graphErrorKind, toInboxRows, type GraphConversation } from "@/lib/instagram-parse";
import { buildUserMessage, LIVE_SIGNALS_NOTE } from "@/lib/analysis-parse";

const IG = "me";
const conv = (n: number, msgs: { id: string; t: string; from: string; text?: string }[]): GraphConversation => ({
  id: `c${n}`,
  participants: { data: [{ id: IG, username: "elephant" }, { id: `u${n}`, username: `user${n}` }] },
  messages: { data: msgs.map((m) => ({ id: m.id, created_time: m.t, from: { id: m.from, username: m.from === IG ? "elephant" : `user${n}` }, ...(m.text !== undefined ? { message: m.text } : {}) })) },
});

describe("toInboxRows", () => {
  it("skips messages our own account sent", () => {
    const rows = toInboxRows([conv(1, [{ id: "a", t: "2026-11-30T10:00:00+0000", from: IG, text: "hi" }, { id: "b", t: "2026-11-30T09:00:00+0000", from: "u1", text: "hello" }])], IG);
    expect(rows.map((r) => r.id)).toEqual(["b"]);
    expect(rows[0]?.sender.username).toBe("user1");
  });
  it("skips messages without text", () => {
    expect(toInboxRows([conv(1, [{ id: "a", t: "2026-11-30T10:00:00+0000", from: "u1" }, { id: "b", t: "2026-11-30T10:00:00+0000", from: "u1", text: "  " }])], IG)).toHaveLength(0);
  });
  it("returns newest first, max 20, with unknown profile signals and the sender id kept", () => {
    const msgs = Array.from({ length: 25 }, (_, i) => ({ id: `m${i}`, t: new Date(Date.UTC(2026, 10, 1, i)).toISOString(), from: "u1", text: `t${i}` }));
    const rows = toInboxRows([conv(1, msgs)], IG);
    expect(rows).toHaveLength(20);
    expect(rows[0]?.id).toBe("m24");
    expect(rows[0]?.sender).toMatchObject({ follower_count: "unknown", has_profile_pic: "unknown", follows_you: "unknown", you_follow_them: "unknown", igsid: "u1" });
  });
});

describe("graphErrorKind", () => {
  it("maps code 190 to expired and anything else to unavailable", () => {
    expect(graphErrorKind({ error: { code: 190 } })).toBe("expired");
    expect(graphErrorKind({ error: { code: 4 } })).toBe("unavailable");
    expect(graphErrorKind(null)).toBe("unavailable");
  });
});

describe("buildUserMessage for live senders", () => {
  it("sends only the username and the unavailable-signals note, never the sender id", () => {
    const [row] = toInboxRows([conv(1, [{ id: "b", t: "2026-11-30T09:00:00+0000", from: "u1", text: "hello" }])], IG);
    const msg = buildUserMessage(row!.sender, row!.message);
    expect(msg).toContain("username: user1");
    expect(msg).toContain(LIVE_SIGNALS_NOTE);
    expect(msg).not.toContain("followers");
    expect(msg).not.toContain("u1\n");
  });
});
