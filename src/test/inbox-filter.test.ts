import { describe, it, expect } from "vitest";
import { MOCK_DMS } from "@/data/mock-dms";
import { filterIds, toggleFilter, canSelect } from "@/lib/inbox-filter";

const lvl = (d: (typeof MOCK_DMS)[number]) => d.mock_analysis.risk_level;
describe("inbox filter", () => {
  it("High shows the 5 high-risk DMs", () => expect(filterIds(MOCK_DMS, lvl, "high")).toHaveLength(5));
  it("clicking the active chip again shows all", () => {
    expect(toggleFilter("high", "high")).toBe("all");
    expect(filterIds(MOCK_DMS, lvl, "all")).toHaveLength(18);
  });
  it("low rows never selectable", () => {
    expect(canSelect("low", "low")).toBe(false);
    expect(canSelect("high", "low")).toBe(false);
    expect(canSelect("all", "high")).toBe(false);
    expect(canSelect("medium", "medium")).toBe(true);
  });
});
