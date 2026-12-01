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

/** Inbox rows without blocked senders (blocked messages are kept elsewhere, never deleted). */
export function inboxRows<T extends { sender: { username: string } }>(rows: T[], blocked: ReadonlySet<string>) {
  return rows.filter((r) => !blocked.has(r.sender.username));
}

const RANK: Record<RiskLevel, number> = { high: 3, medium: 2, low: 1, unanalysed: 0 };

export type BlockedEntry = { username: string; count: number; level: RiskLevel };

/** One entry per blocked sender: message count and highest risk across their messages. */
export function blockedSummary<T extends { id: string; sender: { username: string } }>(
  rows: T[], blocked: ReadonlySet<string>, levelOf: (id: string) => RiskLevel,
): BlockedEntry[] {
  const map = new Map<string, BlockedEntry>();
  for (const r of rows) {
    const u = r.sender.username;
    if (!blocked.has(u)) continue;
    const e = map.get(u) ?? { username: u, count: 0, level: "unanalysed" as RiskLevel };
    const l = levelOf(r.id);
    map.set(u, { username: u, count: e.count + 1, level: RANK[l] > RANK[e.level] ? l : e.level });
  }
  return [...map.values()];
}
