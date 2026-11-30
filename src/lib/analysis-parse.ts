import { z } from "zod";
import type { Analysis, Sender } from "@/data/mock-dms";

export const analysisSchema = z.object({
  risk_level: z.enum(["low", "medium", "high"]),
  category: z.string(),
  account_flags: z.array(z.string()),
  content_flags: z.array(z.string()),
  summary: z.string(),
  recommended_action: z.string(),
});

/** Reads only "text" content blocks and parses the JSON between the first "{" and the last "}". */
export function parseClaudeContent(content: unknown): Analysis | null {
  if (!Array.isArray(content)) return null;
  const text = content
    .filter((b): b is { type: "text"; text: string } => !!b && b.type === "text" && typeof b.text === "string")
    .map((b) => b.text)
    .join("");
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const parsed = analysisSchema.safeParse(JSON.parse(text.slice(start, end + 1)));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

const esc = (s: string) => s.replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function buildUserMessage(sender: Sender, message: string) {
  const signals = [
    `username: ${sender.username}`,
    `display name: ${sender.name || "(none)"}`,
    `has profile picture: ${sender.has_profile_pic ? "yes" : "no"}`,
    `followers: ${sender.follower_count}`,
    `follows the creator: ${sender.follows_you ? "yes" : "no"}`,
    `creator follows them: ${sender.you_follow_them ? "yes" : "no"}`,
    `verified: ${sender.is_verified ? "yes" : "no"}`,
  ].join("\n");
  return `<sender>\n${esc(signals)}\n</sender><message>${esc(message)}</message>`;
}
