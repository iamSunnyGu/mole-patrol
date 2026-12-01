import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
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

export function BulkBar({ count, onAction, disabledReason }: { count: number; onAction: (k: BulkKind) => void; disabledReason?: string }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 backdrop-blur pb-[env(safe-area-inset-bottom)]" data-testid="bulk-bar">
      <div className="mx-auto max-w-[600px] px-4 py-3">
        {disabledReason ? (
          <TooltipProvider delayDuration={0}>
            <Tooltip>
              <TooltipTrigger asChild>
                <div tabIndex={0} aria-label={disabledReason}><BulkButtons count={count} disabled /></div>
              </TooltipTrigger>
              <TooltipContent side="top">{disabledReason}</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ) : (
          <BulkButtons count={count} onAction={onAction} />
        )}
      </div>
    </div>
  );
}

export const blockedToast = (usernames: string[]) =>
  `${usernames.length === 1 ? `Blocked @${usernames[0]}` : `Blocked ${usernames.length} senders`} (demo) — moved out of your inbox. Nothing was sent to Instagram.`;

export const EVIDENCE_LINE = "Take a screenshot of this message first — you may need it as evidence for eSafety or police.";

export function ConfirmBlockSender({ username, evidence, onCancel, onConfirm }: { username: string | null; evidence: boolean; onCancel: () => void; onConfirm: () => void }) {
  return (
    <AlertDialog open={!!username} onOpenChange={(o) => !o && onCancel()}>
      <AlertDialogContent className="z-[70] w-[calc(100%-2rem)] rounded-2xl">
        <AlertDialogHeader>
          <AlertDialogTitle>Block @{username}?</AlertDialogTitle>
          <AlertDialogDescription>They won't be able to message you. Nothing is deleted.</AlertDialogDescription>
        </AlertDialogHeader>
        {evidence && <p className="rounded-lg bg-risk-high-soft px-3 py-2 text-sm font-medium text-risk-high">{EVIDENCE_LINE}</p>}
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Block (demo)</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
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
