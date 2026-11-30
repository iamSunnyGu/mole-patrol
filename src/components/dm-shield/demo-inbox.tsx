import { useEffect, useMemo, useState } from "react";
import { MOCK_DMS, type RiskLevel } from "@/data/mock-dms";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { RiskBadge, shouldBlur } from "./risk";
import { DMDetail } from "./dm-detail";
import { SenderAvatar } from "./avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { BulkBar, ConfirmBulk, type BulkKind } from "./bulk-actions";
import { canSelect, filterIds, toggleFilter, type RiskFilter } from "@/lib/inbox-filter";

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
  const [filter, setFilter] = useState<RiskFilter>("all");
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [done, setDone] = useState<Record<string, BulkKind>>({});
  const [preselected, setPreselected] = useState(false);
  const [confirm, setConfirm] = useState<BulkKind | null>(null);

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
  const visible = filterIds(MOCK_DMS, (d) => levelOf(d.id, d.mock_analysis.risk_level), filter);
  const selectable = visible.filter((d) => !done[d.id] && canSelect(filter, levelOf(d.id, d.mock_analysis.risk_level)));
  const checkedIds = selectable.filter((d) => checked.has(d.id)).map((d) => d.id);
  const allChecked = selectable.length > 0 && checkedIds.length === selectable.length;

  const pickFilter = (k: RiskFilter) => {
    const next = toggleFilter(filter, k);
    setFilter(next);
    if (next === "high" && !preselected) {
      setPreselected(true);
      setChecked(new Set(MOCK_DMS.filter((d) => levelOf(d.id, d.mock_analysis.risk_level) === "high" && !done[d.id]).map((d) => d.id)));
    } else setChecked(new Set());
  };
  const toggleOne = (id: string, on: boolean) =>
    setChecked((c) => { const n = new Set(c); if (on) n.add(id); else n.delete(id); return n; });
  const confirmBulk = () => {
    if (!confirm) return;
    const ids = checkedIds;
    setDone((d) => { const n = { ...d }; for (const id of ids) n[id] = confirm; return n; });
    setChecked(new Set());
    toast.success(confirm === "spam" ? `${ids.length} accounts moved to spam (demo only)` : `${ids.length} accounts blocked (demo only)`);
    setConfirm(null);
  };

  const markSafe = () => selected && setOverrides((o) => ({ ...o, [selected.id]: "low" }));

  return (
    <div className={cn("flex flex-col", checkedIds.length > 0 && "pb-24")}>
      <div className="flex flex-wrap gap-2 px-4 pb-3" aria-label="Risk summary">
        <button
          type="button"
          aria-pressed={filter === "all"}
          onClick={() => pickFilter("all")}
          className={cn("rounded-full border px-3 py-1 text-xs font-semibold", filter === "all" ? "border-foreground bg-foreground text-background" : "border-border")}
        >
          All
        </button>
        {(
          [
            ["high", "High risk", "text-risk-high bg-risk-high-soft"],
            ["medium", "Medium risk", "text-risk-medium bg-risk-medium-soft"],
            ["low", "Low risk", "text-risk-low bg-risk-low-soft"],
          ] as const
        ).map(([k, label, cls]) => (
          <button
            type="button"
            key={k}
            aria-pressed={filter === k}
            onClick={() => pickFilter(k)}
            className={cn("flex items-baseline gap-1.5 rounded-full border-2 border-transparent px-3 py-1", cls, filter === k && "border-current")}
          >
            <span className="text-sm font-bold" data-testid={`count-${k}`}>{counts[k]}</span>
            <span className="text-xs font-medium">{label}</span>
          </button>
        ))}
      </div>

      {(filter === "high" || filter === "medium") && selectable.length > 0 && (
        <label className="flex items-center gap-3 border-t px-4 py-2 text-sm font-medium">
          <Checkbox
            checked={allChecked}
            onCheckedChange={(v) => setChecked(v ? new Set(selectable.map((d) => d.id)) : new Set())}
          />
          Select all
        </label>
      )}

      <ul className="divide-y border-y">
        {visible.map((dm) => {
          const level = levelOf(dm.id, dm.mock_analysis.risk_level);
          const outcome = done[dm.id];
          const showBox = !outcome && canSelect(filter, level);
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
                  outcome && "opacity-50 grayscale",
                )}
              >
                {showBox && (
                  <div className="flex items-center" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                    <Checkbox
                      aria-label={`Select ${dm.sender.username}`}
                      checked={checked.has(dm.id)}
                      onCheckedChange={(v) => toggleOne(dm.id, !!v)}
                    />
                  </div>
                )}
                <SenderAvatar sender={dm.sender} level={level} />
                <div className="min-w-0 flex-1">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                    <p className="truncate text-sm font-semibold">{dm.sender.username}</p>
                    {outcome ? (
                      <span className="shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
                        {outcome === "spam" ? "Moved to spam (demo)" : "Blocked (demo)"}
                      </span>
                    ) : (
                      <RiskBadge level={level} />
                    )}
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

      {checkedIds.length > 0 && <BulkBar count={checkedIds.length} onAction={setConfirm} />}
      <ConfirmBulk
        kind={confirm}
        usernames={MOCK_DMS.filter((d) => checkedIds.includes(d.id)).map((d) => d.sender.username)}
        onCancel={() => setConfirm(null)}
        onConfirm={confirmBulk}
      />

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
