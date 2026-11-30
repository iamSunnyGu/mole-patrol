import { z } from "zod";
import type { Analysis, RiskLevel, Sender } from "@/data/mock-dms";

/** High-risk categories that are worth reporting to eSafety, not just to Instagram. */
const ESAFETY_CATEGORIES = new Set(["threat", "sextortion", "sexual harassment"]);

/**
 * True only for a high-risk message whose category is a threat, sextortion or
 * sexual harassment. Category text is normalised because the model may return
 * "Sexual Harassment" or "sexual_harassment".
 */
const normaliseCategory = (c: string) => c.toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();

export function needsESafetyReport(level: RiskLevel, category: string | undefined): boolean {
  if (level !== "high" || !category) return false;
  return ESAFETY_CATEGORIES.has(normaliseCategory(category));
}

const EVIDENCE_CATEGORIES = new Set(["threat", "sextortion"]);

/** True for high-risk threat or sextortion: block dialog reminds the user to screenshot first. */
export function needsEvidenceWarning(level: RiskLevel, category: string | undefined): boolean {
  if (level !== "high" || !category) return false;
  return EVIDENCE_CATEGORIES.has(normaliseCategory(category));
}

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

export const LIVE_SIGNALS_NOTE = "Profile signals unavailable for live Instagram messages";

export const hasProfileSignals = (s: Sender) =>
  s.has_profile_pic !== "unknown" && s.follower_count !== "unknown" && s.follows_you !== "unknown" && s.you_follow_them !== "unknown";

const yn = (v: boolean | "unknown") => (v === "unknown" ? "unknown" : v ? "yes" : "no");

export function buildUserMessage(sender: Sender, message: string) {
  const signals = hasProfileSignals(sender)
    ? [
        `username: ${sender.username}`,
        `display name: ${sender.name || "(none)"}`,
        `has profile picture: ${yn(sender.has_profile_pic)}`,
        `followers: ${sender.follower_count}`,
        `follows the creator: ${yn(sender.follows_you)}`,
        `creator follows them: ${yn(sender.you_follow_them)}`,
        `verified: ${sender.is_verified ? "yes" : "no"}`,
      ].join("\n")
    : [`username: ${sender.username}`, LIVE_SIGNALS_NOTE].join("\n");
  return `<sender>\n${esc(signals)}\n</sender><message>${esc(message)}</message>`;
}
