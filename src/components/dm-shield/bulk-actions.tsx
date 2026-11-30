import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export type BulkKind = "block" | "spam";

export function BulkButtons({ count, onAction, disabled }: { count: number; onAction?: (k: BulkKind) => void; disabled?: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <Button disabled={disabled} onClick={() => onAction?.("block")}>Block selected ({count})</Button>
      <Button disabled={disabled} variant="outline" onClick={() => onAction?.("spam")}>Move to spam ({count})</Button>
    </div>
  );
}

export function BulkBar({ count, onAction }: { count: number; onAction: (k: BulkKind) => void }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 backdrop-blur pb-[env(safe-area-inset-bottom)]" data-testid="bulk-bar">
      <div className="mx-auto max-w-[600px] px-4 py-3"><BulkButtons count={count} onAction={onAction} /></div>
    </div>
  );
}

export function DisabledBulkButtons() {
  return (
    <TooltipProvider delayDuration={100}>
      <Tooltip>
        <TooltipTrigger asChild>
          <span tabIndex={0} className="block w-full max-w-sm">
            <span className="pointer-events-none block"><BulkButtons count={0} disabled /></span>
          </span>
        </TooltipTrigger>
        <TooltipContent>Coming soon — needs Meta's moderation API approval</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export function ConfirmBulk({ kind, usernames, onCancel, onConfirm }: { kind: BulkKind | null; usernames: string[]; onCancel: () => void; onConfirm: () => void }) {
  const n = usernames.length;
  return (
    <AlertDialog open={!!kind} onOpenChange={(o) => !o && onCancel()}>
      <AlertDialogContent className="z-[70] max-h-[85vh] w-[calc(100%-2rem)] overflow-y-auto rounded-2xl">
        <AlertDialogHeader>
          <AlertDialogTitle>{kind === "spam" ? `Move ${n} to spam?` : `Block ${n} accounts?`}</AlertDialogTitle>
          <AlertDialogDescription>You can unblock people later in Instagram settings.</AlertDialogDescription>
        </AlertDialogHeader>
        <ul className="divide-y rounded-lg border text-sm" aria-label="Selected accounts">
          {usernames.map((u) => <li key={u} className="px-3 py-2 font-medium">{u}</li>)}
        </ul>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>{kind === "spam" ? `Move ${n} to spam` : `Block ${n} accounts`}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
