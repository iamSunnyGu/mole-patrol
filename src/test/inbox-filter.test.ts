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

import { blockedSummary, inboxRows } from "@/lib/inbox-filter";
describe("blocked senders", () => {
  const rows = [
    { id: "1", sender: { username: "a" } }, { id: "2", sender: { username: "a" } },
    { id: "3", sender: { username: "b" } }, { id: "4", sender: { username: "c" } },
  ];
  const lv = { "1": "low", "2": "high", "3": "medium", "4": "low" } as const;
  it("hides every row of a blocked sender and keeps the others", () => {
    expect(inboxRows(rows, new Set(["a"])).map((r) => r.id)).toEqual(["3", "4"]);
  });
  it("summarises message count and highest risk per blocked sender", () => {
    expect(blockedSummary(rows, new Set(["a", "b"]), (id) => lv[id as keyof typeof lv])).toEqual([
      { username: "a", count: 2, level: "high" }, { username: "b", count: 1, level: "medium" },
    ]);
  });
});
