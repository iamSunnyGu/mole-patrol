import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { RiskBadge } from "./risk";
import { Sparkles } from "lucide-react";

export function PasteDM() {
  const [message, setMessage] = useState("");
  const [analysed, setAnalysed] = useState(false);
  return (
    <div className="flex flex-col gap-4 px-4">
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          setAnalysed(true);
        }}
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor="dm-text">Message</Label>
          <Textarea id="dm-text" rows={5} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Paste the DM here…" required />
        </div>
        <fieldset className="flex flex-col gap-4">
          <legend className="mb-2 text-sm font-semibold">Sender details (optional)</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="dm-user">Username</Label>
              <Input id="dm-user" placeholder="@username" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="dm-followers">Follower count</Label>
              <Input id="dm-followers" type="number" min={0} placeholder="0" />
            </div>
          </div>
          {[
            ["dm-pic", "Has profile picture"],
            ["dm-follows-you", "Follows you"],
            ["dm-you-follow", "You follow them"],
          ].map(([id, label]) => (
            <div key={id} className="flex items-center justify-between gap-3 border-b py-3">
              <Label htmlFor={id}>{label}</Label>
              <Switch id={id} />
            </div>
          ))}
        </fieldset>
        <Button type="submit" size="lg" className="rounded-xl">
          <Sparkles /> Analyse
        </Button>
      </form>
      <div className="rounded-xl border p-4">
        {analysed ? (
          <div className="flex flex-col gap-3">
            <RiskBadge level="unanalysed" className="self-start" />
            <p className="text-sm text-muted-foreground">
              AI analysis is coming soon. Once it's connected, you'll see a risk level, flags and a recommended action here — without having to read the message.
            </p>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Your result will appear here after you press Analyse.</p>
        )}
      </div>
    </div>
  );
}
