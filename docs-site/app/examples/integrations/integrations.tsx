"use client";

// Example integrations page. The services are generic, made-up ones.
import { useState } from "react";
import { Badge, Button, ChipGroup, EmptyState, FeaturedIcon, RelativeTime, SearchField, Switch, toast, type IconName } from "neev";
import { AppShell } from "../_shell/app-shell";
import "./integrations.css";

type Service = { id: string; name: string; category: string; description: string; icon: IconName; connected: boolean; ai: boolean; synced?: number; reads: string };
const now = Date.now();
const SERVICES: Service[] = [
  { id: "pay", name: "Payments", category: "Money", description: "See payments and payouts next to each order.", icon: "credit", connected: true, ai: false, synced: now - 4 * 60_000, reads: "payment status and payout dates, never card numbers" },
  { id: "ship", name: "Courier tracking", category: "Orders", description: "Track parcels and tell customers where their order is.", icon: "box", connected: true, ai: true, synced: now - 20 * 60_000, reads: "tracking numbers and delivery status" },
  { id: "mail", name: "Email inbox", category: "Messages", description: "Bring customer emails into Neev and draft replies.", icon: "mail", connected: true, ai: true, synced: now - 2 * 60_000, reads: "emails from customers, not your personal mail" },
  { id: "cal", name: "Calendar", category: "Messages", description: "See fairs, pickups and deadlines on the dashboard.", icon: "calendar", connected: false, ai: false, reads: "event titles and dates" },
  { id: "files", name: "Cloud files", category: "Files", description: "Use price lists and catalogues as knowledge for agents.", icon: "folder", connected: false, ai: false, reads: "files in the folder you choose" },
  { id: "books", name: "Accounts", category: "Money", description: "Send invoices and refunds to your accounting software.", icon: "table", connected: false, ai: false, reads: "invoice totals and dates" },
  { id: "chat", name: "Team chat", category: "Messages", description: "Post low-stock alerts and agent summaries to a channel.", icon: "chat", connected: false, ai: false, reads: "nothing; it only posts" },
  { id: "market", name: "Marketplace", category: "Orders", description: "Pull marketplace orders in with your website orders.", icon: "bag", connected: true, ai: true, synced: now - 3 * 3_600_000, reads: "orders and reviews" },
];

export function Integrations() {
  const [services, setServices] = useState(SERVICES);
  const [query, setQuery] = useState("");
  const [cats, setCats] = useState<string[]>([]);
  const shown = services.filter((s) => (!cats.length || cats.includes(s.category)) && `${s.name} ${s.description}`.toLowerCase().includes(query.trim().toLowerCase()));
  const set = (id: string, patch: Partial<Service>) => setServices((all) => all.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  const categories = [...new Set(SERVICES.map((s) => s.category))];

  return (
    <AppShell page="integrations" title="Integrations" description={`${services.filter((s) => s.connected).length} connected`}>
      <div className="int__filters">
        <SearchField label="Search integrations" placeholder="Search integrations" value={query} onChange={setQuery} />
        <ChipGroup label="Filter by kind" value={cats} onValueChange={setCats} options={categories.map((c) => ({ value: c, label: c, count: SERVICES.filter((s) => s.category === c).length }))} />
      </div>
      {shown.length ? (
        <ul className="int__grid" aria-label="Integrations">
          {shown.map((s) => (
            <li key={s.id} className="int__card" data-connected={s.connected || undefined}>
              <div className="int__top">
                <FeaturedIcon icon={s.icon} appearance="tile" tone="neutral" />
                {s.connected ? <Badge tone="success" dot>Connected</Badge> : <Badge>{s.category}</Badge>}
              </div>
              <h2 className="int__name">{s.name}</h2>
              <p className="int__desc">{s.description}</p>
              {s.connected ? (
                <div className="int__ai">
                  <Switch
                    size="sm"
                    label="Let Neev’s AI read this"
                    checked={s.ai}
                    onCheckedChange={(ai) => {
                      set(s.id, { ai });
                      toast(ai ? `The AI can now read ${s.name.toLowerCase()}` : `The AI can no longer read ${s.name.toLowerCase()}`);
                    }}
                  />
                  <p>It sees {s.reads}.</p>
                </div>
              ) : null}
              <div className="int__foot">
                {s.connected ? (
                  <>
                    <span>
                      Synced <RelativeTime date={s.synced ?? now} locale="en-GB" />
                    </span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        set(s.id, { connected: false, ai: false });
                        toast(`${s.name} disconnected`);
                      }}
                    >
                      Disconnect
                    </Button>
                  </>
                ) : (
                  <Button
                    size="sm"
                    icon="plug"
                    onClick={() => {
                      set(s.id, { connected: true, synced: Date.now() });
                      toast.success(`${s.name} connected. The AI can’t read it until you turn that on.`);
                    }}
                  >
                    Connect
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon="plug" title="No integration matches" description="Try another word, or clear the filters." />
      )}
    </AppShell>
  );
}
