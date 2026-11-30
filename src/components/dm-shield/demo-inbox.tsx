import { useEffect, useMemo, useState } from "react";
import type { Analysis, InboxRow, RiskLevel } from "@/data/mock-dms";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Sparkles, RotateCw, Undo2 } from "lucide-react";
import { analyseDm } from "@/lib/analyse.functions";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { RiskBadge, shouldBlur } from "./risk";
import { DMDetail } from "./dm-detail";
import { SenderAvatar } from "./avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { BLOCK_DEMO_TOAST, BulkBar, ConfirmBlockSender, ConfirmBulk, type BulkKind } from "./bulk-actions";
import { needsEvidenceWarning } from "@/lib/analysis-parse";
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

/** Shared inbox view. `live` = connected Instagram: real profile links, bulk actions disabled. */
export function DemoInbox({ dms, live = false, blockedSenders, onBlock, onUnblock }: {
  dms: InboxRow[];
  live?: boolean;
  /** Live inbox only: senders demo-blocked this session (held by the parent so Refresh keeps them). */
  blockedSenders?: ReadonlySet<string>;
  onBlock?: (username: string) => void;
  onUnblock?: (username: string) => void;
}) {
  const MOCK_DMS = dms;
  // Evidence flag is captured on click: opening the dialog can close the non-modal sheet and clear `selected`.
  const [blockAsk, setBlockAsk] = useState<{ username: string; evidence: boolean } | null>(null);
  const [overrides, setOverrides] = useState<Record<string, RiskLevel>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const desktop = useIsDesktop();
  const [filter, setFilter] = useState<RiskFilter>("all");
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [sampleDone, setDone] = useState<Record<string, BulkKind>>({});
  const done: Record<string, BulkKind> = { ...sampleDone };
  if (live && blockedSenders) for (const d of dms) if (blockedSenders.has(d.sender.username)) done[d.id] = "block";
  const [preselected, setPreselected] = useState(false);
  const [confirm, setConfirm] = useState<BulkKind | null>(null);

  const [results, setResults] = useState<Record<string, Analysis>>({});
  const [status, setStatus] = useState<Record<string, "loading" | "error">>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const runAnalyse = useServerFn(analyseDm);

  const levelOf = (id: string): RiskLevel => overrides[id] ?? results[id]?.risk_level ?? "unanalysed";

  const ERRORS: Record<string, string> = {
    rate_limited: "You've reached the limit for now. Please wait a few minutes and try again.",
    not_configured: "Analysis isn't set up yet. Please try again later.",
    unavailable: "We couldn't reach the analysis service. Please try again.",
    bad_response: "Some messages couldn't be analysed. Tap retry on those rows.",
  };

  const analyseIds = async (ids: string[]) => {
    if (ids.length === 0) return;
    setRunning(true);
    setErrorMsg(null);
    setStatus((s) => { const n = { ...s }; for (const id of ids) n[id] = "loading"; return n; });
    const queue = [...ids];
    let lastError: string | null = null;
    const worker = async () => {
      for (let id = queue.shift(); id; id = queue.shift()) {
        const dm = MOCK_DMS.find((d) => d.id === id);
        if (!dm) continue;
        const { igsid: _igsid, ...sender } = dm.sender;
        let ok = false;
        try {
          const r = await runAnalyse({ data: { sender, message: dm.message } });
          if (r.ok) { ok = true; setResults((x) => ({ ...x, [id]: r.analysis })); }
          else lastError = r.error;
        } catch {
          lastError = "unavailable";
        }
        const done = id;
        setStatus((s) => { const n = { ...s }; if (ok) delete n[done]; else n[done] = "error"; return n; });
      }
    };
    await Promise.all(Array.from({ length: Math.min(5, ids.length) }, worker));
    setRunning(false);
    if (lastError) setErrorMsg(ERRORS[lastError] ?? ERRORS["unavailable"] ?? null);
  };
  const analyseAll = () => analyseIds(MOCK_DMS.filter((d) => !results[d.id]).map((d) => d.id));
  const analysedCount = MOCK_DMS.filter((d) => results[d.id]).length;
  const counts = useMemo(() => {
    const c = { high: 0, medium: 0, low: 0 };
    for (const dm of MOCK_DMS) {
      const l = overrides[dm.id] ?? results[dm.id]?.risk_level ?? "unanalysed";
      if (l === "high" || l === "medium" || l === "low") c[l]++;
    }
    return c;
  }, [overrides, results, MOCK_DMS]);

  const selected = MOCK_DMS.find((d) => d.id === selectedId);
  const visible = filterIds(MOCK_DMS, (d) => levelOf(d.id), filter);
  const selectable = visible.filter((d) => !done[d.id] && canSelect(filter, levelOf(d.id)));
  const checkedIds = selectable.filter((d) => checked.has(d.id)).map((d) => d.id);
  const allChecked = selectable.length > 0 && checkedIds.length === selectable.length;

  const pickFilter = (k: RiskFilter) => {
    const next = toggleFilter(filter, k);
    setFilter(next);
    if (next === "high" && !preselected) {
      setPreselected(true);
      setChecked(new Set(MOCK_DMS.filter((d) => levelOf(d.id) === "high" && !done[d.id]).map((d) => d.id)));
    } else setChecked(new Set());
  };
  const toggleOne = (id: string, on: boolean) =>
    setChecked((c) => { const n = new Set(c); if (on) n.add(id); else n.delete(id); return n; });
  const confirmBulk = () => {
    if (!confirm || live) return;
    const ids = checkedIds;
    setDone((d) => { const n = { ...d }; for (const id of ids) n[id] = confirm; return n; });
    setChecked(new Set());
    toast.success(confirm === "spam" ? `${ids.length} accounts moved to spam (demo only)` : `${ids.length} accounts blocked (demo only)`);
    setConfirm(null);
  };

  const sampleIdsOf = (u: string) => dms.filter((d) => d.sender.username === u).map((d) => d.id);
  const unblockSampleSender = (u: string) =>
    setDone((d) => { const n = { ...d }; for (const id of sampleIdsOf(u)) if (n[id] === "block") delete n[id]; return n; });
  const blockSampleSender = (u: string) => {
    setDone((d) => { const n = { ...d }; for (const id of sampleIdsOf(u)) n[id] = "block"; return n; });
    setChecked((c) => { const n = new Set(c); for (const id of sampleIdsOf(u)) n.delete(id); return n; });
    toast(BLOCK_DEMO_TOAST, { action: { label: "Undo", onClick: () => unblockSampleSender(u) } });
  };
  const isBlocked = (u: string) => live ? !!blockedSenders?.has(u) : sampleIdsOf(u).some((id) => sampleDone[id] === "block");
  const block = live ? onBlock : blockSampleSender;
  const unblock = live ? onUnblock : unblockSampleSender;

  const markSafe = () => selected && setOverrides((o) => ({ ...o, [selected.id]: "low" }));

  return (
    <div className={cn("flex flex-col", checkedIds.length > 0 && "pb-24")}>
      <div className="flex flex-col gap-2 px-4 pb-3">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {running ? `Analysing… ${analysedCount} of ${MOCK_DMS.length} done` : analysedCount === MOCK_DMS.length ? "All messages analysed" : analysedCount > 0 ? `${analysedCount} of ${MOCK_DMS.length} analysed` : "Messages haven't been analysed yet."}
          </p>
          <Button onClick={analyseAll} disabled={running || analysedCount === MOCK_DMS.length}>
            {running ? <Loader2 className="animate-spin" /> : <Sparkles />}
            {running ? "Analysing…" : "Analyse inbox"}
          </Button>
        </div>
        {errorMsg && (
          <p role="alert" className="rounded-lg bg-risk-medium-soft px-3 py-2 text-sm text-risk-medium">{errorMsg}</p>
        )}
      </div>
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
          const level = levelOf(dm.id);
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
                      <span className="flex shrink-0 items-center gap-1">
                        <span className="rounded-full border px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
                          {outcome === "spam" ? "Moved to spam (demo)" : "Blocked (demo)"}
                        </span>
                        {outcome === "block" && unblock && (
                          <button type="button" className="inline-flex items-center gap-1 text-xs font-semibold text-primary" onClick={(e) => { e.stopPropagation(); unblock(dm.sender.username); }}>
                            <Undo2 className="size-3.5" /> Undo
                          </button>
                        )}
                      </span>
                    ) : (
                      <RiskBadge level={level} />
                    )}
                  </div>
                  {status[dm.id] === "loading" ? (
                    <p className="flex items-center gap-1.5 text-sm text-muted-foreground"><Loader2 className="size-3.5 animate-spin" /> Analysing…</p>
                  ) : status[dm.id] === "error" ? (
                    <p className="flex items-center gap-2 text-sm text-muted-foreground">
                      Couldn't analyse.
                      <button type="button" disabled={running} className="inline-flex items-center gap-1 font-semibold text-primary disabled:opacity-50" onClick={(e) => { e.stopPropagation(); analyseIds([dm.id]); }}>
                        <RotateCw className="size-3.5" /> Retry
                      </button>
                    </p>
                  ) : (
                    <p className="truncate text-sm text-muted-foreground">{results[dm.id]?.summary ?? "Not analysed yet"}</p>
                  )}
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

      {checkedIds.length > 0 && <BulkBar count={checkedIds.length} onAction={setConfirm} {...(live ? { disabledReason: "Coming soon — Meta's moderation API needs App Review" } : {})} />}
      <ConfirmBulk
        kind={confirm}
        usernames={MOCK_DMS.filter((d) => checkedIds.includes(d.id)).map((d) => d.sender.username)}
        onCancel={() => setConfirm(null)}
        onConfirm={confirmBulk}
      />

      <ConfirmBlockSender
        username={blockAsk?.username ?? null}
        evidence={!!blockAsk?.evidence}
        onCancel={() => setBlockAsk(null)}
        onConfirm={() => { if (blockAsk) block?.(blockAsk.username); setBlockAsk(null); }}
      />

      <Sheet modal={false} open={!!selected} onOpenChange={(o) => !o && setSelectedId(null)}>
        <SheetContent
          side={desktop ? "right" : "bottom"}
          overlayClassName="bg-foreground/30"
          className={cn(
            "overflow-y-auto p-5",
            desktop
              ? "top-16 h-[calc(100dvh-4rem)] w-full sm:max-w-md"
              : "max-h-[calc(100dvh-4rem)] rounded-t-3xl pt-3",
          )}
        >
          <SheetTitle className="sr-only">Message details</SheetTitle>
          {!desktop && <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-border" aria-hidden />}
          {selected && (
            <DMDetail
              key={selected.id}
              dm={selected}
              analysis={results[selected.id]}
              level={levelOf(selected.id)}
              onMarkSafe={markSafe}
              {...(block && unblock ? {
                onBlock: () => setBlockAsk({ username: selected.sender.username, evidence: needsEvidenceWarning(levelOf(selected.id), results[selected.id]?.category) }),
                blocked: isBlocked(selected.sender.username),
                onUndoBlock: () => unblock(selected.sender.username),
              } : {})}
              {...(live ? { instagramHref: `https://www.instagram.com/${encodeURIComponent(selected.sender.username)}/` } : {})}
            />
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
