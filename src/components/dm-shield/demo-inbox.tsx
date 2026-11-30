import { useEffect, useMemo, useState } from "react";
import { MOCK_DMS, type RiskLevel } from "@/data/mock-dms";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { RiskBadge, shouldBlur } from "./risk";
import { DMDetail } from "./dm-detail";
import { SenderAvatar } from "./avatar";

function useIsDesktop() {
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    const mql = window.matchMedia("(min-width: 1024px)");
    const on = () => setDesktop(mql.matches);
    on();
    mql.addEventListener("change", on);
    return () => mql.removeEventListener("change", on);
  }, []);
  return desktop;
}

export function DemoInbox() {
  const [overrides, setOverrides] = useState<Record<string, RiskLevel>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const desktop = useIsDesktop();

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

  return (
    <div className="flex flex-col">
      <div className="flex gap-2 px-4 pb-3" aria-label="Risk summary">
        {(
          [
            ["high", "High risk", "text-risk-high bg-risk-high-soft"],
            ["medium", "Medium risk", "text-risk-medium bg-risk-medium-soft"],
            ["low", "Low risk", "text-risk-low bg-risk-low-soft"],
          ] as const
        ).map(([k, label, cls]) => (
          <div key={k} className={cn("flex items-baseline gap-1.5 rounded-full px-3 py-1", cls)}>
            <span className="text-sm font-bold" data-testid={`count-${k}`}>{counts[k]}</span>
            <span className="text-xs font-medium">{label}</span>
          </div>
        ))}
      </div>

      <ul className="divide-y border-y">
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
                  "flex cursor-pointer gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/60",
                  active && "bg-muted",
                )}
              >
                <SenderAvatar sender={dm.sender} level={level} />
                <div className="min-w-0 flex-1">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                    <p className="truncate text-sm font-semibold">{dm.sender.username}</p>
                    <RiskBadge level={level} />
                  </div>
                  <p className="truncate text-sm text-muted-foreground">{dm.mock_analysis.summary}</p>
                  <div className="mt-2 flex items-center gap-2 rounded-lg bg-muted px-3 py-1.5">
                    <p className={cn("min-w-0 flex-1 truncate text-sm", blurred && "select-none blur-sm")} aria-hidden={blurred}>
                      {dm.message}
                    </p>
                    {blurred && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 shrink-0 px-2 text-xs font-semibold"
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
              </div>
            </li>
          );
        })}
      </ul>

      <Sheet modal={false} open={!!selected} onOpenChange={(o) => !o && setSelectedId(null)}>
        <SheetContent
          side={desktop ? "right" : "bottom"}
          overlayClassName="bg-foreground/30"
          className={cn(
            "overflow-y-auto p-5",
            desktop ? "w-full sm:max-w-md" : "max-h-[85vh] rounded-t-3xl pt-3",
          )}
        >
          <SheetTitle className="sr-only">Message details</SheetTitle>
          {!desktop && <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-border" aria-hidden />}
          {selected && (
            <DMDetail
              key={selected.id}
              dm={selected}
              level={levelOf(selected.id, selected.mock_analysis.risk_level)}
              onMarkSafe={markSafe}
            />
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
