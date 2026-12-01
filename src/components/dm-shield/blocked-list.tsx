import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { BlockedEntry } from "@/lib/inbox-filter";
import { RiskBadge } from "./risk";

export function BlockedList({ open, entries, onClose, onUnblock }: { open: boolean; entries: BlockedEntry[]; onClose: () => void; onUnblock: (username: string) => void }) {
  return (
    <AlertDialog open={open} onOpenChange={(o) => !o && onClose()}>
      <AlertDialogContent className="z-[70] max-h-[85vh] w-[calc(100%-2rem)] overflow-y-auto rounded-2xl">
        <AlertDialogHeader>
          <AlertDialogTitle>Blocked (demo)</AlertDialogTitle>
          <AlertDialogDescription>Messages are kept here, not deleted — you may need them as evidence.</AlertDialogDescription>
        </AlertDialogHeader>
        {entries.length === 0 ? (
          <p className="text-sm text-muted-foreground">No blocked senders.</p>
        ) : (
          <ul className="divide-y rounded-lg border" aria-label="Blocked senders">
            {entries.map((e) => (
              <li key={e.username} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 px-3 py-2">
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{e.username}</span>
                  <span className="text-xs text-muted-foreground">{e.count} {e.count === 1 ? "message" : "messages"}</span>
                </span>
                <RiskBadge level={e.level} />
                <Button size="sm" variant="outline" onClick={() => onUnblock(e.username)}>Unblock</Button>
              </li>
            ))}
          </ul>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel>Close</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
