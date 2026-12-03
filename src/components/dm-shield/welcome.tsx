import { Loader2, Link2, EyeOff, ShieldCheck, Shield, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";

const STEPS = [
  { icon: Link2, text: "Connect your account" },
  { icon: EyeOff, text: "We flag risky DMs, blurred" },
  { icon: ShieldCheck, text: "You decide who to block" },
];

export function Welcome({ onConnect, onSample }: { onConnect: () => void; onSample: () => void }) {
  return (
    <section className="flex flex-col items-center gap-6 px-4 pt-10 text-center">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-sunset text-primary-foreground">
        <Shield className="size-8" />
      </div>
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Mole Patrol</h2>
        <p className="mt-1 text-muted-foreground">See the risk before you read the message.</p>
      </div>
      <ol className="flex w-full flex-col gap-3 text-left">
        {STEPS.map(({ icon: Icon, text }, i) => (
          <li key={text} className="flex items-center gap-3 rounded-xl border px-4 py-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-primary">
              <Icon className="size-5" />
            </span>
            <span className="text-sm font-medium"><span className="text-muted-foreground">{i + 1}. </span>{text}</span>
          </li>
        ))}
      </ol>
      <div className="flex w-full flex-col gap-2">
        <Button size="lg" className="rounded-xl" disabled onClick={onConnect}>Connect Instagram (retired)</Button>
        <p className="text-xs text-muted-foreground">Live Instagram connection was demonstrated at SheHacks Melbourne 2026 using a test account, which has since been removed.</p>
        <Button size="lg" variant="ghost" className="rounded-xl" onClick={onSample}>Try with a sample inbox</Button>
      </div>
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Lock className="size-3.5" /> We don't store your messages.</p>
      <a href="#help-title" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">Need help?</a>
    </section>
  );
}

export function ConnectStatus({ error, onSample, onRetry, onBack }: { error: string | null; onSample: () => void; onRetry: () => void; onBack: () => void }) {
  return (
    <section className="mx-4 mt-10 flex flex-col items-center gap-4 rounded-2xl border p-8 text-center" aria-live="polite">
      {error ? (
        <>
          <Link2 className="size-10 text-primary" />
          <p role="alert" className="text-lg font-semibold">{error}</p>
          <Button size="lg" className="rounded-xl" onClick={onSample}>Try the sample inbox</Button>
          <Button variant="outline" onClick={onRetry}>Try again</Button>
          <Button variant="link" onClick={onBack}>Back</Button>
        </>
      ) : (
        <>
          <Loader2 className="size-10 animate-spin text-primary" />
          <p className="text-lg font-semibold">Loading your Instagram messages…</p>
        </>
      )}
    </section>
  );
}
