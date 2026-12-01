import { describe, it, expect } from "vitest";
import { needsESafetyReport, parseClaudeContent } from "@/lib/analysis-parse";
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

describe("needsESafetyReport", () => {
  it("is true for high risk threat, sextortion and sexual harassment only", () => {
    expect(needsESafetyReport("high", "threat")).toBe(true);
    expect(needsESafetyReport("high", "sextortion")).toBe(true);
    expect(needsESafetyReport("high", "sexual harassment")).toBe(true);
    expect(needsESafetyReport("high", "harassment")).toBe(false);
    expect(needsESafetyReport("high", "scam")).toBe(false);
    expect(needsESafetyReport("high", "none")).toBe(false);
  });
  it("is false unless the message is high risk, or the category is missing", () => {
    expect(needsESafetyReport("medium", "threat")).toBe(false);
    expect(needsESafetyReport("low", "sextortion")).toBe(false);
    expect(needsESafetyReport("unanalysed", "threat")).toBe(false);
    expect(needsESafetyReport("high", undefined)).toBe(false);
  });
  it("copes with capitalisation and underscores from the model", () => {
    expect(needsESafetyReport("high", "Sexual_Harassment")).toBe(true);
    expect(needsESafetyReport("high", " THREAT ")).toBe(true);
  });
});

describe("rate limit", () => {
  it("allows 300 per visitor per 10 minutes, then blocks", () => {
    const allow = createRateLimiter();
    for (let i = 0; i < 300; i++) expect(allow("a", 0)).toBe(true);
    expect(allow("a", 1000)).toBe(false);
    expect(allow("b", 1000)).toBe(true);
    expect(allow("a", 10 * 60 * 1000 + 1)).toBe(true);
  });
});

describe("needsEvidenceWarning", () => {
  it("is true only for high-risk threat or sextortion", async () => {
    const { needsEvidenceWarning } = await import("@/lib/analysis-parse");
    expect(needsEvidenceWarning("high", "threat")).toBe(true);
    expect(needsEvidenceWarning("high", "Sextortion")).toBe(true);
    expect(needsEvidenceWarning("high", "sexual harassment")).toBe(false);
    expect(needsEvidenceWarning("medium", "threat")).toBe(false);
    expect(needsEvidenceWarning("low", "threat")).toBe(false);
    expect(needsEvidenceWarning("unanalysed", "threat")).toBe(false);
  });
});
