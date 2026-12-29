"use client";

// The example overview: one number, one chart, four figures, then the orders. Copy this folder into
// your app to start from it.
import { useState, type CSSProperties, type FormEvent } from "react";
import {
  NeevCharacter,
  ActivityFeed,
  BarChart,
  Button,
  DataTable,
  Dialog,
  DialogContent,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  EmptyState,
  Field,
  FormActions,
  FormLayout,
  FormSection,
  Input,
  LineChart,
  Lozenge,
  NotificationList,
  Popup,
  SegmentedControl,
  Select,
  StatCard,
  StatRow,
  Switch,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTrigger,
  Textarea,
  toast,
  type Column,
  type NotificationItem,
} from "@amanthakur/neev";
import { AppShell, Section } from "../_shell/app-shell";
import { Cloth, printFor } from "../_shell/cloth";
import { byChannel, daily, lakh, monthly, orders, rupees, type Order, type OrderStatus } from "./data";
import "../_shell/insights.css";
import "./dashboard.css";

const TONE: Record<OrderStatus, "success" | "info" | "warning" | "danger"> = { Paid: "info", Shipped: "success", Pending: "warning", Refunded: "danger" };

const columns: Column<Order>[] = [
  {
    key: "item",
    header: "Order",
    sortable: true,
    // Search finds the item, the customer, the city and the order number.
    searchValue: (o) => `${o.item} ${o.customer} ${o.city} ${o.id}`,
    cell: (o) => (
      <span className="thing">
        <Cloth print={printFor(o.item)} />
        <span>
          <strong>{o.item}</strong>
          <small>{o.customer}, {o.city}</small>
        </span>
      </span>
    ),
  },
  { key: "channel", header: "Channel", sortable: true, cell: (o) => <span className="dash__soft">{o.channel}</span> },
  {
    key: "date",
    header: "Date",
    sortable: true,
    cell: (o) => <span className="dash__soft">{new Date(o.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" })}</span>,
  },
  { key: "status", header: "Status", sortable: true, cell: (o) => <Lozenge tone={TONE[o.status]}>{o.status}</Lozenge> },
  { key: "amount", header: "Amount", sortable: true, align: "end", cell: (o) => <span className="num">{rupees(o.amount)}</span> },
  {
    key: "actions",
    header: <span className="nv-sr-only">Actions</span>,
    searchValue: () => "",
    align: "end",
    cell: (o) => (
      <DropdownMenu>
        <DropdownMenuTrigger variant="ghost" size="icon-sm" icon="more" aria-label={`Actions for ${o.id}`} />
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => toast(`Opened ${o.id}`)}>View order</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => toast.success(`Invoice for ${o.id} downloaded`)}>Download invoice</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem tone="danger" onSelect={() => toast.warning(`Refund started for ${o.id}`)}>Refund</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];

function NewOrder() {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string>();
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("customer") ?? "").trim();
    if (!name) return setError("Enter the customer’s name.");
    setError(undefined);
    setOpen(false);
    toast.success("Order created", { description: `${name} will get a confirmation email.` });
  };
  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); setError(undefined); }}>
      <DialogTrigger variant="primary">
        New order
      </DialogTrigger>
      <DialogContent title="New order" description="For phone and studio orders. Website orders arrive on their own." size="lg">
        <FormLayout onSubmit={submit}>
          <FormSection title="Customer" description="Who it’s for and where it goes.">
            <Field label="Name" error={error}>
              <Input name="customer" autoComplete="name" />
            </Field>
            <Field label="City">
              <Input name="city" autoComplete="address-level2" />
            </Field>
            <Field label="Item" wide>
              <Select name="item" defaultValue="bedsheet">
                <option value="bedsheet">Indigo dabu bedsheet</option>
                <option value="runner">Sanganeri table runner</option>
                <option value="quilt">Kantha quilt</option>
              </Select>
            </Field>
            <Field label="Note for the packer" description="Printed on the packing slip." wide>
              <Textarea name="note" />
            </Field>
            <Field label="Gift wrap">
              <Switch name="gift" />
            </Field>
          </FormSection>
          <FormActions>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Create order</Button>
          </FormActions>
        </FormLayout>
      </DialogContent>
    </Dialog>
  );
}

const firstNotes: NotificationItem[] = [
  { id: "n1", title: "Kabir Mehta asked to change his address", body: "Order NV-4818 hasn’t shipped yet.", time: "8 min ago", unread: true, actor: { name: "Kabir Mehta" } },
  { id: "n2", title: "Indigo dabu bedsheets are low", body: "6 left. They sell about 4 a week.", time: "1 h ago", unread: true, icon: "box", tone: "warning" },
  { id: "n3", title: "November payout sent", body: "₹4,82,300 reached the studio account.", time: "Yesterday", icon: "rupee", tone: "success" },
];

function Notifications() {
  const [items, setItems] = useState(firstNotes);
  const unread = items.filter((n) => n.unread).length;
  return (
    <Popup
      label="Notifications"
      placement={{ side: "bottom", align: "end" }}
      trigger={(p) => (
        <span className="bell">
          <Button {...p} variant="ghost" size="icon" icon="bell" aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"} />
          {unread > 0 && <span className="bell__dot" aria-hidden="true" />}
        </span>
      )}
    >
      <NotificationList
        className="notes"
        items={items}
        onOpen={(id) => setItems((all) => all.map((x) => (x.id === id ? { ...x, unread: false } : x)))}
        onMarkAllRead={() => setItems((all) => all.map((x) => ({ ...x, unread: false })))}
      />
    </Popup>
  );
}

const VIEWS = {
  month: { label: "Revenue so far", value: 482_300, lead: "₹37,400 more", rest: " than this point in November", keys: ["December", "November"] },
  year: { label: "Revenue in 2026", value: monthly.reduce((t, m) => t + m.revenue, 0), lead: "₹7,65,300 more", rest: " than the target set in January", keys: ["Revenue", "Target"] },
} as const;

export function Dashboard() {
  const [view, setView] = useState<keyof typeof VIEWS>("month");
  const pending = orders.filter((o) => o.status === "Pending");
  const v = VIEWS[view];

  return (
    <AppShell
      page="overview"
      title={view === "month" ? "December" : "2026"}
      actions={
        <>
          <Notifications />
          <Button className="hide-sm" onClick={() => toast.success("Report downloaded", { description: view === "month" ? "december-2026.csv" : "2026.csv" })}>Export</Button>
          <NewOrder />
        </>
      }
    >
      <section className="lead" aria-label="Revenue">
        <div className="lead__top">
          <StatCard plain size="hero" label={v.label} value={rupees(v.value)} note={<><b>{v.lead}</b>{v.rest}</>} />
          <div className="lead__side">
            <SegmentedControl size="sm" label="Period" value={view} onValueChange={(x) => setView(x as keyof typeof VIEWS)} options={[{ value: "month", label: "Month" }, { value: "year", label: "Year" }]} />
            <ul className="lead__key" aria-hidden="true">
              <li><i style={{ "--c": "var(--nv-chart-1)" } as CSSProperties} />{v.keys[0]}</li>
              <li><i style={{ "--c": "var(--nv-chart-rest)" } as CSSProperties} />{v.keys[1]}</li>
            </ul>
          </div>
        </div>
        {view === "month" ? (
          <LineChart
            key="month"
            data={daily}
            x="day"
            series={[{ key: "december", label: "December" }, { key: "november", label: "November", color: "var(--nv-chart-rest)" }]}
            title="Revenue each day, December against November"
            description="December has been ahead of November since the 12th."
            hideCaption hideLegend hideAxis area
            ticks={["1 Dec", "8", "15", "22", "31 Dec"]}
            format={rupees}
            height={240}
          />
        ) : (
          <LineChart
            key="year"
            data={monthly}
            x="month"
            series={[{ key: "revenue", label: "Revenue" }, { key: "target", label: "Target", color: "var(--nv-chart-rest)" }]}
            title="Revenue and target by month, 2026"
            description="Revenue beat the target every month, peaking at ₹5.5 lakh in November."
            hideCaption hideLegend hideAxis area
            format={rupees}
            formatAxis={lakh}
            height={240}
          />
        )}
      </section>

      <StatRow aria-label="Key figures">
        <StatCard plain label="Orders" value="1,204" note="71 more than November" />
        <StatCard plain label="Average order" value="₹401" note="Up from ₹393" />
        <StatCard plain label="Returning customers" value="38%" note="Up from 36%" />
        <StatCard plain label="Refunds" value="1.8%" note="Up from 1.2%" />
      </StatRow>

      <Section title="Orders" description={`${pending.length} are waiting to be packed`}>
        <Tabs defaultValue="all">
          <TabsList aria-label="Filter orders">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="pending">To pack</TabsTrigger>
            <TabsTrigger value="returns">Returns</TabsTrigger>
          </TabsList>
          <TabsPanel value="all">
            <DataTable label="All orders" columns={columns} data={orders} rowKey={(o) => o.id} pageSize={5} pageSizes={[5, 10, 25]} searchPlaceholder="Search orders" initialSort={{ key: "date", direction: "desc" }} />
          </TabsPanel>
          <TabsPanel value="pending">
            <DataTable
              label="Orders to pack"
              columns={columns}
              data={pending}
              rowKey={(o) => o.id}
              pageSize={5}
              pageSizes={[5, 10, 25]}
              searchPlaceholder="Search orders to pack"
              selectable
              rowLabel={(o) => `order ${o.id}`}
              bulkActions={(keys, clear) => (
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => {
                    toast.success(`${keys.length} ${keys.length === 1 ? "order" : "orders"} marked as shipped`);
                    clear();
                  }}
                >
                  Mark as shipped
                </Button>
              )}
            />
          </TabsPanel>
          <TabsPanel value="returns">
            <EmptyState art={<NeevCharacter kind="cusped" mood="happy" size={88} />} title="No return requests" description="When a customer asks to return an order, it shows up here with the reason they gave." action={<Button onClick={() => toast("Return policy opened")}>View return policy</Button>} />
          </TabsPanel>
        </Tabs>
      </Section>

      <div className="sec-pair">
        <Section title="Where orders come from">
          <BarChart data={byChannel} x="channel" series={[{ key: "orders", label: "Orders" }]} highlight="Website" title="Orders by channel, last 60 days" description={`The website brings the most orders: ${byChannel[0].orders} of ${orders.length}.`} hideCaption layout="horizontal" height={184} />
        </Section>
        <Section title="Today">
          <ActivityFeed
            label="Today in the studio"
            items={[
              { id: "a1", actor: { name: "Meera Iyer" }, action: "shipped 4 orders to Mumbai", time: "10:42" },
              { id: "a2", actor: { name: "Rohan Das" }, action: "added 20 cushion covers to stock", time: "09:15" },
              { id: "a3", icon: "arch", action: "Neev drafted a reply to Kabir Mehta", time: "08:58" },
              { id: "a4", actor: { name: "Zoya Khan" }, action: "refunded order NV-4790", time: "08:20" },
            ]}
          />
        </Section>
      </div>
    </AppShell>
  );
}
