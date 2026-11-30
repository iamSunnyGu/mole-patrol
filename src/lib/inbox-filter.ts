import type { RiskLevel } from "@/data/mock-dms";

export type RiskFilter = "all" | "high" | "medium" | "low";

export function toggleFilter(current: RiskFilter, clicked: RiskFilter): RiskFilter {
  return current === clicked ? "all" : clicked;
}

export function filterIds<T extends { id: string }>(items: T[], levelOf: (i: T) => RiskLevel, filter: RiskFilter) {
  return filter === "all" ? items : items.filter((i) => levelOf(i) === filter);
}

export function canSelect(filter: RiskFilter, level: RiskLevel) {
  return (filter === "high" || filter === "medium") && level !== "low";
}
