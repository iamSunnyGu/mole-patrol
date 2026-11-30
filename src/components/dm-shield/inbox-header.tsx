import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function InboxHeader({ account, isSample, onBack, onRefresh }: { account: string; isSample: boolean; onBack: () => void; onRefresh?: () => void }) {
  return (
    <div className="flex flex-col">
      {isSample && (
        <p className="bg-muted px-4 py-2 text-center text-xs font-medium text-muted-foreground">Sample inbox — all messages are fictional.</p>
      )}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate text-sm font-semibold">{account}</span>
          {isSample && <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">Sample</span>}
        </div>
        <div className="flex items-center gap-1">
          {!isSample && (
            <Button size="icon" variant="ghost" aria-label="Refresh inbox" onClick={onRefresh}><RefreshCw /></Button>
          )}
          <Button variant="link" className="px-2" onClick={onBack}>{isSample ? "Back" : "Disconnect"}</Button>
        </div>
      </div>
    </div>
  );
}
