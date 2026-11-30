import { ExternalLink, ShieldCheck, UserRound, MessageSquareWarning, Lightbulb, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DM, RiskLevel } from "@/data/mock-dms";
import { RiskBadge, shouldBlur } from "./risk";
import { useState } from "react";

function FlagList({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((f) => (
        <li key={f} className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
          {f}
        </li>
      ))}
    </ul>
  );
}

export function DMDetail({
  dm,
  level,
  onMarkSafe,
  onClose,
}: {
  dm: DM;
  level: RiskLevel;
  onMarkSafe: () => void;
  onClose?: () => void;
}) {
  const [revealed, setRevealed] = useState(false);
  const a = dm.mock_analysis;
  const blurred = shouldBlur(level) && !revealed;
  return (
    <div className="flex flex-col gap-5" key={dm.id}>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold">@{dm.sender.username}</p>
          <p className="text-xs text-muted-foreground">
            {dm.sender.follower_count.toLocaleString()} followers ·{" "}
            {new Date(dm.created_time).toLocaleString("en-AU", { dateStyle: "medium", timeStyle: "short", timeZone: "Australia/Melbourne" })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <RiskBadge level={level} />
          {onClose && (
            <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close details">
              <X />
            </Button>
          )}
        </div>
      </div>

      <section className="rounded-2xl bg-muted p-4">
        <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Summary</h3>
        <p className="text-sm">{a.summary}</p>
      </section>

      <section>
        <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold">
          <UserRound className="size-4 text-primary" /> Account flags
        </h3>
        <FlagList items={a.account_flags} />
      </section>
      <section>
        <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold">
          <MessageSquareWarning className="size-4 text-primary" /> Content flags
        </h3>
        <FlagList items={a.content_flags} />
      </section>

      <section className="rounded-2xl border border-primary/20 bg-accent p-4">
        <h3 className="mb-1 flex items-center gap-2 text-sm font-semibold text-accent-foreground">
          <Lightbulb className="size-4" /> Recommended action
        </h3>
        <p className="text-sm font-medium capitalize">{level === "low" ? "No action needed" : a.recommended_action}</p>
      </section>

      <section>
        <h3 className="mb-2 text-sm font-semibold">Message</h3>
        <div className="relative overflow-hidden rounded-2xl border bg-card p-4">
          <p className={blurred ? "select-none blur-md" : ""} aria-hidden={blurred}>
            {dm.message}
          </p>
          {blurred && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Button size="sm" variant="secondary" onClick={() => setRevealed(true)}>
                Tap to reveal
              </Button>
            </div>
          )}
        </div>
      </section>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button variant="outline" disabled className="sm:flex-1">
          <ExternalLink /> Open in Instagram
        </Button>
        <Button onClick={onMarkSafe} disabled={level === "low"} className="sm:flex-1">
          <ShieldCheck /> Mark as safe
        </Button>
      </div>
    </div>
  );
}
