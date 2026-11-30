import { describe, expect, it } from "vitest";
import { shouldBlur } from "@/components/dm-shield/risk";

describe("message blur rules", () => {
  it("blurs messages that have not been analysed", () => {
    expect(shouldBlur("unanalysed")).toBe(true);
  });

  it("keeps high- and medium-risk messages blurred after analysis", () => {
    expect(shouldBlur("high")).toBe(true);
    expect(shouldBlur("medium")).toBe(true);
  });

  it("shows message text only for low-risk messages", () => {
    expect(shouldBlur("low")).toBe(false);
  });
});
