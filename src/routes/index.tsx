import { createFileRoute } from "@tanstack/react-router";
import { Shield, Phone, ExternalLink, LifeBuoy, Instagram } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DemoInbox } from "@/components/dm-shield/demo-inbox";
import { PasteDM } from "@/components/dm-shield/paste-dm";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DM Shield — See the risk before you read the message" },
      { name: "description", content: "Triage Instagram DMs from fake and burner accounts without reading abusive messages." },
      { property: "og:title", content: "DM Shield" },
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
      <header className="border-b bg-card/80 backdrop-blur">
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
              <Shield className="size-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-bold tracking-tight">DM Shield</h1>
              <p className="truncate text-sm text-muted-foreground">See the risk before you read the message.</p>
            </div>
          </div>
          <Button variant="destructive" onClick={() => window.location.replace("https://www.bom.gov.au")}>
            Quick exit
          </Button>
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6">
        <Tabs defaultValue="inbox" className="gap-5">
          <TabsList className="h-auto w-full flex-wrap justify-start rounded-2xl p-1 sm:w-auto">
            <TabsTrigger value="inbox" className="rounded-xl px-4 py-2">Demo inbox</TabsTrigger>
            <TabsTrigger value="paste" className="rounded-xl px-4 py-2">Paste a DM</TabsTrigger>
            <TabsTrigger value="live" className="rounded-xl px-4 py-2">Live Instagram (beta)</TabsTrigger>
          </TabsList>
          <TabsContent value="inbox"><DemoInbox /></TabsContent>
          <TabsContent value="paste"><PasteDM /></TabsContent>
          <TabsContent value="live">
            <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed bg-card p-12 text-center">
              <Instagram className="size-10 text-primary" />
              <p className="text-lg font-semibold">Connect a test account</p>
              <p className="max-w-sm text-sm text-muted-foreground">Live Instagram triage is in beta and will be available soon.</p>
            </div>
          </TabsContent>
        </Tabs>

        <section className="rounded-3xl border bg-accent p-5 sm:p-6" aria-labelledby="help-title">
          <h2 id="help-title" className="mb-3 flex items-center gap-2 text-lg font-semibold text-accent-foreground">
            <LifeBuoy className="size-5" /> Need help?
          </h2>
          <ul className="grid gap-3 sm:grid-cols-3">
            <li>
              <a href="tel:000" className="flex items-center gap-3 rounded-2xl bg-card p-4 hover:ring-2 hover:ring-primary/30">
                <Phone className="size-5 shrink-0 text-risk-high" />
                <span><span className="block font-semibold">000</span><span className="text-xs text-muted-foreground">Emergencies</span></span>
              </a>
            </li>
            <li>
              <a href="tel:1800737732" className="flex items-center gap-3 rounded-2xl bg-card p-4 hover:ring-2 hover:ring-primary/30">
                <Phone className="size-5 shrink-0 text-primary" />
                <span><span className="block font-semibold">1800RESPECT</span><span className="text-xs text-muted-foreground">1800 737 732</span></span>
              </a>
            </li>
            <li>
              <a href="https://www.esafety.gov.au/report" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-2xl bg-card p-4 hover:ring-2 hover:ring-primary/30">
                <ExternalLink className="size-5 shrink-0 text-primary" />
                <span><span className="block font-semibold">eSafety</span><span className="text-xs text-muted-foreground">esafety.gov.au/report</span></span>
              </a>
            </li>
          </ul>
        </section>
      </main>

      <footer className="border-t">
        <p className="mx-auto max-w-6xl px-4 py-6 text-center text-xs text-muted-foreground">
          DM Shield doesn't save your messages. To analyse them, text is sent to Anthropic's Claude AI and handled under Anthropic's policies.
        </p>
      </footer>
    </div>
  );
}
