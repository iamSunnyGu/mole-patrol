import type { RiskLevel } from "@/data/mock-dms";
import { cn } from "@/lib/utils";

export const RISK_LABEL: Record<RiskLevel, string> = {
  high: "High",
  medium: "Medium",
  low: "Low",
  unanalysed: "Not analysed",
};

const RISK_STYLE: Record<RiskLevel, string> = {
  high: "bg-risk-high-soft text-risk-high border-risk-high/30",
  medium: "bg-risk-medium-soft text-risk-medium border-risk-medium/30",
  low: "bg-risk-low-soft text-risk-low border-risk-low/30",
  unanalysed: "bg-risk-none-soft text-risk-none border-risk-none/30",
};

export function RiskBadge({ level, className }: { level: RiskLevel; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        RISK_STYLE[level],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {RISK_LABEL[level]}
    </span>
  );
}

export function shouldBlur(level: RiskLevel) {
  return level === "high" || level === "medium";
}
