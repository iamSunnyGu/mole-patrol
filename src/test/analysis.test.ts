import { describe, it, expect } from "vitest";
import { parseClaudeContent } from "@/lib/analysis-parse";
import { createRateLimiter } from "@/lib/rate-limit";

const good = { risk_level: "high", category: "threat", account_flags: [], content_flags: ["x"], summary: "s", recommended_action: "call 000 and report" };

describe("parseClaudeContent", () => {
  it("reads only text blocks and the JSON between first { and last }", () => {
    const content = [
      { type: "thinking", thinking: "{\"risk_level\":\"low\"}" },
      { type: "text", text: "Here you go: " + JSON.stringify(good) + " done" },
    ];
    expect(parseClaudeContent(content)?.risk_level).toBe("high");
  });
  it("returns null for invalid output", () => {
    expect(parseClaudeContent([{ type: "text", text: "no json" }])).toBeNull();
  });
});

describe("rate limit", () => {
  it("allows 40 per visitor per 10 minutes, then blocks", () => {
    const allow = createRateLimiter();
    for (let i = 0; i < 40; i++) expect(allow("a", 0)).toBe(true);
    expect(allow("a", 1000)).toBe(false);
    expect(allow("b", 1000)).toBe(true);
    expect(allow("a", 10 * 60 * 1000 + 1)).toBe(true);
  });
});
