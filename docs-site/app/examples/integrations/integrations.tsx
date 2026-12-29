"use client";

// Example integrations page. The services are generic, made-up ones.
import { useState } from "react";
import { NeevCharacter, Button, ChipGroup, EmptyState, Icon, RelativeTime, SearchField, Switch, toast, type IconSource } from "@amanthakur/neev";
import { chats, receipt, store, truck } from "@amanthakur/neev/icons";
import { AppShell } from "../_shell/app-shell";
import "./integrations.css";

type Service = { id: string; name: string; category: string; description: string; icon: IconSource; connected: boolean; ai: boolean; synced?: number; reads: string };
const now = Date.now();
const SERVICES: Service[] = [
  { id: "pay", name: "Payments", category: "Money", description: "See payments and payouts next to each order.", icon: "credit", connected: true, ai: false, synced: now - 4 * 60_000, reads: "payment status and payout dates, never card numbers" },
  { id: "ship", name: "Courier tracking", category: "Orders", description: "Track parcels and tell customers where their order is.", icon: truck, connected: true, ai: true, synced: now - 20 * 60_000, reads: "tracking numbers and delivery status" },
  { id: "mail", name: "Email inbox", category: "Messages", description: "Bring customer emails into Neev and draft replies.", icon: "mail", connected: true, ai: true, synced: now - 2 * 60_000, reads: "emails from customers, not your personal mail" },
  { id: "cal", name: "Calendar", category: "Messages", description: "See fairs, pickups and deadlines on the dashboard.", icon: "calendar", connected: false, ai: false, reads: "event titles and dates" },
  { id: "files", name: "Cloud files", category: "Files", description: "Use price lists and catalogues as knowledge for agents.", icon: "cloud", connected: false, ai: false, reads: "files in the folder you choose" },
  { id: "books", name: "Accounts", category: "Money", description: "Send invoices and refunds to your accounting software.", icon: receipt, connected: false, ai: false, reads: "invoice totals and dates" },
  { id: "chat", name: "Team chat", category: "Messages", description: "Post low-stock alerts and agent summaries to a channel.", icon: chats, connected: false, ai: false, reads: "nothing; it only posts" },
  { id: "market", name: "Marketplace", category: "Orders", description: "Pull marketplace orders in with your website orders.", icon: store, connected: true, ai: true, synced: now - 3 * 3_600_000, reads: "orders and reviews" },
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
        <SearchField label="Search apps" placeholder="Search apps" value={query} onChange={setQuery} />
        <ChipGroup label="Filter by kind" value={cats} onValueChange={setCats} options={categories.map((c) => ({ value: c, label: c, count: SERVICES.filter((s) => s.category === c).length }))} />
      </div>
      {shown.length ? (
        <ul className="int__list" aria-label="Apps">
          {shown.map((s) => (
            <li key={s.id}>
              <Icon name={s.icon} />
              <div className="int__text">
                <h2>{s.name}</h2>
                <p>{s.connected ? `Neev can see ${s.reads}.` : s.description}</p>
                {s.connected && (
                  <p className="int__synced">
                    Synced <RelativeTime date={s.synced ?? now} locale="en-GB" />
                  </p>
                )}
              </div>
              {s.connected && (
                <Switch
                  size="sm"
                  label="AI can read"
                  aria-label={`AI can read ${s.name}`}
                  checked={s.ai}
                  onCheckedChange={(ai) => {
                    set(s.id, { ai });
                    toast(ai ? `The AI can now read ${s.name.toLowerCase()}` : `The AI can no longer read ${s.name.toLowerCase()}`);
                  }}
                />
              )}
              <Button
                size="sm"
                variant={s.connected ? "ghost" : "secondary"}
                aria-label={`${s.connected ? "Disconnect" : "Connect"} ${s.name}`}
                onClick={() => {
                  if (s.connected) {
                    set(s.id, { connected: false, ai: false });
                    toast(`${s.name} disconnected`);
                  } else {
                    set(s.id, { connected: true, synced: Date.now() });
                    toast.success(`${s.name} connected. The AI can’t read it until you turn that on.`);
                  }
                }}
              >
                {s.connected ? "Disconnect" : "Connect"}
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState art={<NeevCharacter kind="pointed" look="down" size={88} />} title="No app matches" description="Try another word, or clear the filters." />
      )}
    </AppShell>
  );
}
