import { ExternalLink, ShieldCheck, UserRound, MessageSquareWarning, Lightbulb, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Analysis, DM, RiskLevel } from "@/data/mock-dms";
import { RiskBadge, shouldBlur } from "./risk";
import { SenderAvatar } from "./avatar";
import { useState } from "react";

function FlagList({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((f) => (
        <li key={f} className="rounded-full border px-3 py-1 text-xs font-medium text-secondary-foreground">
          {f}
        </li>
      ))}
    </ul>
  );
}

export function DMDetail({
  dm,
  analysis,
  level,
  onMarkSafe,
  onClose,
}: {
  dm: DM;
  analysis?: Analysis | undefined;
  level: RiskLevel;
  onMarkSafe: () => void;
  onClose?: () => void;
}) {
  const [revealed, setRevealed] = useState(false);
  const a = analysis ?? { summary: "Not analysed yet. Use \"Analyse inbox\" to check this message.", account_flags: [], content_flags: [], recommended_action: "—" };
  const blurred = shouldBlur(level) && !revealed;
  return (
    <div className="flex flex-col gap-4" key={dm.id}>
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 pr-8">
        <SenderAvatar sender={dm.sender} level={level} size="lg" />
        <div className="min-w-0">
          <p className="truncate text-base font-semibold">{dm.sender.username}</p>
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

      <section className="rounded-xl bg-muted p-3">
        <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Summary</h3>
        <p className="text-sm">{a.summary}</p>
      </section>

      <section>
        <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold">
          <UserRound className="size-4 text-primary" /> Account flags
        </h3>
        {a.account_flags.length ? <FlagList items={a.account_flags} /> : <p className="text-xs text-muted-foreground">None</p>}
      </section>
      <section>
        <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold">
          <MessageSquareWarning className="size-4 text-primary" /> Content flags
        </h3>
        {a.content_flags.length ? <FlagList items={a.content_flags} /> : <p className="text-xs text-muted-foreground">None</p>}
      </section>

      <section className="border-y py-3">
        <h3 className="mb-1 flex items-center gap-2 text-sm font-semibold ">
          <Lightbulb className="size-4" /> Recommended action
        </h3>
        <p className="text-sm font-medium capitalize">{level === "low" ? "No action needed" : level === "unanalysed" ? "—" : a.recommended_action}</p>
      </section>

      <section>
        <h3 className="mb-2 text-sm font-semibold">Message</h3>
        <div className="relative overflow-hidden rounded-xl border bg-card p-3">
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
        <Button onClick={onMarkSafe} disabled={level === "low" || level === "unanalysed"} className="sm:flex-1">
          <ShieldCheck /> Mark as safe
        </Button>
      </div>
    </div>
  );
}
