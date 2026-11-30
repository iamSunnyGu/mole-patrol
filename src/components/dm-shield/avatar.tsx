import { UserRound } from "lucide-react";
import type { RiskLevel, Sender } from "@/data/mock-dms";
import { cn } from "@/lib/utils";

const RING: Record<RiskLevel, string> = {
  high: "ring-2 ring-risk-high ring-offset-2 ring-offset-background",
  medium: "ring-2 ring-risk-medium ring-offset-2 ring-offset-background",
  low: "",
  unanalysed: "",
};

function initials(s: Sender) {
  const src = s.name.trim() || s.username;
  const parts = src.split(/[\s._-]+/).filter(Boolean);
  const a = parts[0]?.[0] ?? "";
  const b = parts[1]?.[0] ?? parts[0]?.[1] ?? "";
  return (a + b).toUpperCase();
}

export function SenderAvatar({ sender, level, size = "md" }: { sender: Sender; level: RiskLevel; size?: "md" | "lg" }) {
  return (
    <div
      data-testid="avatar"
      data-ring={level === "high" || level === "medium" ? level : "none"}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-semibold",
        size === "lg" ? "size-14 text-base" : "size-12 text-sm",
        sender.has_profile_pic !== false ? "bg-avatar text-avatar-foreground" : "bg-avatar-empty text-avatar-empty-foreground",
        RING[level],
      )}
      aria-hidden
    >
      {sender.has_profile_pic !== false ? initials(sender) : <UserRound className="size-1/2" />}
    </div>
  );
}
