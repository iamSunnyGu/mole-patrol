import { useMemo, useState } from "react";
import { MOCK_DMS, type RiskLevel } from "@/data/mock-dms";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { RiskBadge, shouldBlur } from "./risk";
import { DMDetail } from "./dm-detail";
import { ShieldCheck } from "lucide-react";

export function DemoInbox() {
  const [overrides, setOverrides] = useState<Record<string, RiskLevel>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const levelOf = (id: string, base: RiskLevel) => overrides[id] ?? base;
  const counts = useMemo(() => {
    const c = { high: 0, medium: 0, low: 0 };
    for (const dm of MOCK_DMS) {
      const l = overrides[dm.id] ?? dm.mock_analysis.risk_level;
      if (l === "high" || l === "medium" || l === "low") c[l]++;
    }
    return c;
  }, [overrides]);

  const selected = MOCK_DMS.find((d) => d.id === selectedId);
  const markSafe = () => selected && setOverrides((o) => ({ ...o, [selected.id]: "low" }));

  const detail = selected ? (
    <DMDetail
      key={selected.id}
      dm={selected}
      level={levelOf(selected.id, selected.mock_analysis.risk_level)}
      onMarkSafe={markSafe}
    />
  ) : null;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-3" aria-label="Risk summary">
        {(
          [
            ["high", "High risk", "text-risk-high bg-risk-high-soft"],
            ["medium", "Medium risk", "text-risk-medium bg-risk-medium-soft"],
            ["low", "Low risk", "text-risk-low bg-risk-low-soft"],
          ] as const
        ).map(([k, label, cls]) => (
          <div key={k} className={cn("rounded-2xl p-3 sm:p-4", cls)}>
            <p className="text-2xl font-bold sm:text-3xl" data-testid={`count-${k}`}>{counts[k]}</p>
            <p className="text-xs font-medium sm:text-sm">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
        <ul className="flex flex-col gap-2">
          {MOCK_DMS.map((dm) => {
            const level = levelOf(dm.id, dm.mock_analysis.risk_level);
            const blurred = shouldBlur(level) && !revealed[dm.id];
            const active = dm.id === selectedId;
            return (
              <li key={dm.id}>
                <div
                  role="button"
                  tabIndex={0}
                  aria-label={`Open message from ${dm.sender.username}`}
                  onClick={() => setSelectedId(dm.id)}
                  onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setSelectedId(dm.id)}
                  className={cn(
                    "cursor-pointer rounded-2xl border bg-card p-4 text-left shadow-soft transition-colors hover:border-primary/40",
                    active && "border-primary ring-2 ring-primary/20",
                  )}
                >
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                    <p className="truncate font-semibold">@{dm.sender.username}</p>
                    <RiskBadge level={level} />
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{dm.mock_analysis.summary}</p>
                  <div className="mt-3 flex items-center gap-3 rounded-xl bg-muted px-3 py-2">
                    <p className={cn("min-w-0 flex-1 text-sm", blurred && "select-none blur-sm")} aria-hidden={blurred}>
                      {dm.message}
                    </p>
                    {blurred && (
                      <Button
                        size="sm"
                        variant="secondary"
                        className="shrink-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          setRevealed((r) => ({ ...r, [dm.id]: true }));
                        }}
                      >
                        Tap to reveal
                      </Button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <aside className="hidden lg:block">
          <div className="sticky top-4 rounded-3xl border bg-card p-6 shadow-soft">
            {detail ?? (
              <div className="flex flex-col items-center gap-3 py-12 text-center text-muted-foreground">
                <ShieldCheck className="size-10 text-primary" />
                <p className="text-sm">Choose a message to see why it was flagged.</p>
              </div>
            )}
          </div>
        </aside>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-background p-4 lg:hidden" role="dialog" aria-label="Message details">
          <DMDetail
            key={selected.id + "-m"}
            dm={selected}
            level={levelOf(selected.id, selected.mock_analysis.risk_level)}
            onMarkSafe={markSafe}
            onClose={() => setSelectedId(null)}
          />
        </div>
      )}
    </div>
  );
}
