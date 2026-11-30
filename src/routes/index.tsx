import { createFileRoute } from "@tanstack/react-router";
import { Shield, Phone, ExternalLink, LifeBuoy, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DemoInbox } from "@/components/dm-shield/demo-inbox";
import { DisabledBulkButtons } from "@/components/dm-shield/bulk-actions";
import { PasteDM } from "@/components/dm-shield/paste-dm";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mole Patrol — See the risk before you read the message" },
      { name: "description", content: "Triage Instagram DMs from fake and burner accounts without reading abusive messages." },
      { property: "og:title", content: "Mole Patrol" },
      { property: "og:description", content: "See the risk before you read the message." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen">
      <header className="pointer-events-auto sticky top-0 z-[60] border-b bg-background/90 backdrop-blur">
        <div className="mx-auto grid max-w-[600px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-sunset text-primary-foreground">
              <Shield className="size-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg font-bold leading-tight tracking-tight">Mole Patrol</h1>
              <p className="truncate text-xs text-muted-foreground">See the risk before you read the message.</p>
            </div>
          </div>
          <Button variant="destructive" onClick={() => window.location.replace("https://www.bom.gov.au")}>
            Quick exit
          </Button>
        </div>
      </header>

      <main className="mx-auto flex max-w-[600px] flex-col gap-6 pb-6">
        <Tabs defaultValue="inbox" className="gap-4">
          <TabsList className="h-auto w-full justify-between rounded-none border-b bg-transparent p-0">
            <TabsTrigger value="inbox" className="relative flex-1 rounded-none bg-transparent px-2 py-3 text-xs font-semibold text-muted-foreground shadow-none data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-sunset after:opacity-0 data-[state=active]:after:opacity-100 sm:text-sm">Demo inbox</TabsTrigger>
            <TabsTrigger value="paste" className="relative flex-1 rounded-none bg-transparent px-2 py-3 text-xs font-semibold text-muted-foreground shadow-none data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-sunset after:opacity-0 data-[state=active]:after:opacity-100 sm:text-sm">Paste a DM</TabsTrigger>
            <TabsTrigger value="live" className="relative flex-1 rounded-none bg-transparent px-2 py-3 text-xs font-semibold text-muted-foreground shadow-none data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-sunset after:opacity-0 data-[state=active]:after:opacity-100 sm:text-sm">Live Instagram (beta)</TabsTrigger>
          </TabsList>
          <TabsContent value="inbox"><DemoInbox /></TabsContent>
          <TabsContent value="paste"><PasteDM /></TabsContent>
          <TabsContent value="live">
            <div className="flex flex-col items-center gap-3 mx-4 rounded-xl border border-dashed p-10 text-center">
              <Link2 className="size-10 text-muted-foreground" />
              <p className="text-lg font-semibold">Connect a test account</p>
              <p className="max-w-sm text-sm text-muted-foreground">Live Instagram triage is in beta and will be available soon.</p>
              <DisabledBulkButtons />
            </div>
          </TabsContent>
        </Tabs>

        <section className="border-y px-4 py-5" aria-labelledby="help-title">
          <h2 id="help-title" className="mb-3 flex items-center gap-2 text-base font-semibold">
            <LifeBuoy className="size-5" /> Need help?
          </h2>
          <ul className="divide-y">
            <li>
              <a href="tel:000" className="flex items-center gap-3 py-3 hover:opacity-80">
                <Phone className="size-5 shrink-0 text-risk-high" />
                <span><span className="block font-semibold">000</span><span className="text-xs text-muted-foreground">Emergencies</span></span>
              </a>
            </li>
            <li>
              <a href="tel:1800737732" className="flex items-center gap-3 py-3 hover:opacity-80">
                <Phone className="size-5 shrink-0 text-primary" />
                <span><span className="block font-semibold">1800RESPECT</span><span className="text-xs text-muted-foreground">1800 737 732</span></span>
              </a>
            </li>
            <li>
              <a href="https://www.esafety.gov.au/report" target="_blank" rel="noreferrer" className="flex items-center gap-3 py-3 hover:opacity-80">
                <ExternalLink className="size-5 shrink-0 text-primary" />
                <span><span className="block font-semibold">eSafety</span><span className="text-xs text-muted-foreground">esafety.gov.au/report</span></span>
              </a>
            </li>
          </ul>
        </section>
      </main>

      <footer className="border-t">
        <p className="mx-auto max-w-[600px] px-4 py-6 text-center text-xs text-muted-foreground">
          Mole Patrol doesn't save your messages. To analyse them, text is sent to Anthropic's Claude AI and handled under Anthropic's policies.
        </p>
      </footer>
    </div>
  );
}
