"use client";

// The example dashboard. Copy this folder into your app to start from it.
import { useState, type FormEvent } from "react";
import {
  Badge,
  Chatbot,
  createMockResponder,
  BarChart,
  Button,
  Card,
  CardBody,
  CardHeader,
  DataTable,
  Dialog,
  DialogContent,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  EmptyState,
  Field,
  FormActions,
  FormLayout,
  FormSection,
  Input,
  LineChart,
  Select,
  Sidebar,
  SidebarFooter,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarItem,
  SidebarLayout,
  SidebarNav,
  SidebarTrigger,
  Skeleton,
  StatCard,
  Switch,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTrigger,
  Textarea,
  ThemeToggle,
  Toaster,
  Tooltip,
  TopBar,
  TopBarActions,
  TopBarTitle,
  toast,
  type Column,
} from "neev";
import { byChannel, lakh, monthly, orders, rupees, type Order, type OrderStatus } from "./data";
import "./dashboard.css";

const TONE: Record<OrderStatus, "success" | "accent" | "warning" | "danger"> = { Paid: "success", Shipped: "accent", Pending: "warning", Refunded: "danger" };

const columns: Column<Order>[] = [
  { key: "id", header: "Order", sortable: true, cell: (o) => <span className="mono strong">{o.id}</span> },
  {
    key: "customer",
    header: "Customer",
    sortable: true,
    // Search matches the city as well as the name.
    searchValue: (o) => `${o.customer} ${o.city}`,
    cell: (o) => (
      <span className="two-line">
        <strong>{o.customer}</strong>
        <span>{o.city}</span>
      </span>
    ),
  },
  { key: "item", header: "Item", cell: (o) => <span className="truncate">{o.item}</span> },
  { key: "channel", header: "Channel", sortable: true },
  { key: "status", header: "Status", sortable: true, cell: (o) => <Badge tone={TONE[o.status]}>{o.status}</Badge> },
  {
    key: "date",
    header: "Date",
    sortable: true,
    cell: (o) => new Date(o.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" }),
  },
  { key: "amount", header: "Amount", sortable: true, align: "end", cell: (o) => <span className="mono">{rupees(o.amount)}</span> },
  {
    key: "actions",
    header: <span className="nv-sr-only">Actions</span>,
    searchValue: () => "",
    cell: (o) => (
      <DropdownMenu>
        <DropdownMenuTrigger variant="ghost" size="icon-sm" icon="more" aria-label={`Actions for ${o.id}`} />
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>{o.id}</DropdownMenuLabel>
          <DropdownMenuItem icon="box" onSelect={() => toast(`Opened ${o.id}`)}>View order</DropdownMenuItem>
          <DropdownMenuItem icon="download" onSelect={() => toast.success(`Invoice for ${o.id} downloaded`)}>Download invoice</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem icon="undo" tone="danger" onSelect={() => toast.warning(`Refund started for ${o.id}`)}>Refund</DropdownMenuItem>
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
      <DialogTrigger variant="primary" icon="plus">
        <span className="label-sm-hidden">New order</span>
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

// Scripted answers for the example. A real app connects its own model with a responder.
const askLoom = createMockResponder(
  (messages) => {
    const q = messages[messages.length - 1].content.toLowerCase();
    if (q.includes("late"))
      return {
        status: ["Checking order dates"],
        steps: [{ id: "orders", label: "Read 46 open orders" }],
        text: "Two orders are past their ship date:\n\n- **#1038** for Meera Joshi, waiting on the dye house\n- **#1041** for Kabir Rao, waiting on payment\n\nThe rest are on time.",
      };
    if (q.includes("revenue") || q.includes("up"))
      return {
        status: ["Comparing this month with last"],
        text: "Revenue is up mostly because of **wholesale**: two new boutique buyers in Mumbai ordered table linen in bulk [1]. Website sales grew too, but less.",
        sources: [{ id: "1", title: "Orders by channel", meta: "This dashboard, Channels tab" }],
      };
    return { text: "I can explain the numbers on this dashboard, or find late and pending orders." };
  },
  { speed: 22 },
);

export function Dashboard() {
  const [loading, setLoading] = useState(false);
  const pending = orders.filter((o) => o.status === "Pending");
  const revenue = monthly[11].revenue;
  const lastMonth = monthly[10].revenue;
  const refresh = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast("Numbers updated");
    }, 1200);
  };

  return (
    <SidebarLayout>
      <Sidebar label="Studio">
        <SidebarHeader>
          <span className="logo" aria-hidden="true">i</span>
          <span className="studio nv-sidebar__hide-on-rail">
            <strong>Indigo Loom</strong>
            <span>Jaipur studio</span>
          </span>
        </SidebarHeader>
        <SidebarNav>
          <SidebarItem href="#" icon="grid" active>Overview</SidebarItem>
          <SidebarItem href="#" icon="bag" end={pending.length}>Orders</SidebarItem>
          <SidebarItem href="#" icon="users">Customers</SidebarItem>
          <SidebarItem href="#" icon="chart">Reports</SidebarItem>
          <SidebarGroupLabel>Studio</SidebarGroupLabel>
          <SidebarItem href="#" icon="box">Stock</SidebarItem>
          <SidebarItem href="#" icon="settings">Settings</SidebarItem>
        </SidebarNav>
        <SidebarFooter>
          <ThemeToggle />
        </SidebarFooter>
      </Sidebar>

      <SidebarInset>
        <TopBar>
          <SidebarTrigger />
          <TopBarTitle description="December 2026, all channels">Overview</TopBarTitle>
          <TopBarActions>
            <Tooltip content="Refresh numbers">
              <Button variant="ghost" size="icon" icon="refresh" aria-label="Refresh numbers" onClick={refresh} disabled={loading} />
            </Tooltip>
            <Button className="hide-sm" icon="download" onClick={() => toast.success("Report downloaded", { description: "december-2026.csv" })}>
              Export
            </Button>
            <NewOrder />
          </TopBarActions>
        </TopBar>

        <main className="dash" aria-busy={loading}>
          <section className="stats" aria-label="Key numbers">
            <StatCard label="Revenue" value={rupees(revenue)} change={((revenue - lastMonth) / lastMonth) * 100} changeLabel="vs November" icon="rupee" trend={monthly.map((m) => m.revenue)} loading={loading} />
            <StatCard label="Orders" value="1,204" change={6.2} changeLabel="vs November" icon="bag" trend={[820, 880, 910, 1010, 990, 1080, 1134, 1204]} loading={loading} />
            <StatCard label="Returning customers" value="38%" change={2.4} changeLabel="vs November" icon="users" loading={loading} />
            <StatCard label="Refund rate" value="1.8%" change={0.6} goodWhen="down" changeLabel="vs November" icon="undo" loading={loading} />
          </section>

          <div className="charts">
            <Card className="wide">
              <CardHeader level={2} title="Revenue this year" description="Monthly revenue against the target set in January." />
              <CardBody>
                {loading ? (
                  <Skeleton style={{ height: 280 }} />
                ) : (
                  <LineChart
                    data={monthly}
                    x="month"
                    series={[{ key: "revenue", label: "Revenue" }, { key: "target", label: "Target", color: "var(--nv-chart-3)", dashed: true }]}
                    title="Revenue and target by month, 2026"
                    description="Revenue beat the target every month, peaking at ₹5.5 lakh in November."
                    hideCaption
                    format={rupees}
                    formatAxis={lakh}
                    height={280}
                    area
                  />
                )}
              </CardBody>
            </Card>
            <Card>
              <CardHeader level={2} title="Orders by channel" description="Last 60 days." />
              <CardBody>
                {loading ? (
                  <Skeleton style={{ height: 240 }} />
                ) : (
                  <BarChart
                    data={byChannel}
                    x="channel"
                    series={[{ key: "orders", label: "Orders" }]}
                    title="Orders by channel, last 60 days"
                    description={`The website brings the most orders: ${byChannel[0].orders} of ${orders.length}.`}
                    hideCaption
                    layout="horizontal"
                    height={240}
                  />
                )}
              </CardBody>
            </Card>
          </div>

          <Card>
            <CardHeader level={2} title="Orders" description="Search by customer, city, item or order number." action={<Badge tone="warning">{pending.length} pending</Badge>} />
            <Tabs defaultValue="all">
              <TabsList aria-label="Filter orders">
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="pending">Pending</TabsTrigger>
                <TabsTrigger value="returns">Returns</TabsTrigger>
              </TabsList>
              <TabsPanel value="all">
                <DataTable label="All orders" columns={columns} data={orders} rowKey={(o) => o.id} searchPlaceholder="Search orders" initialSort={{ key: "date", direction: "desc" }} />
              </TabsPanel>
              <TabsPanel value="pending">
                <DataTable
                  label="Pending orders"
                  columns={columns}
                  data={pending}
                  rowKey={(o) => o.id}
                  searchPlaceholder="Search pending orders"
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
                <div className="dashed">
                  <EmptyState
                    icon="undo"
                    title="No return requests"
                    description="When a customer asks to return an order, it shows up here with the reason they gave."
                    action={<Button onClick={() => toast("Return policy opened")}>View return policy</Button>}
                  />
                </div>
              </TabsPanel>
            </Tabs>
          </Card>
        </main>
      </SidebarInset>
      <Toaster />
      <Chatbot
        respond={askLoom}
        title="Ask Loom"
        subtitle="AI assistant. Answers can be wrong."
        greeting="I can explain these numbers or find an order."
        suggestions={[
          { prompt: "Why is revenue up this month?", icon: "chart" },
          { prompt: "Which orders are late?", icon: "clock" },
        ]}
        limits={["Can’t refund or change orders"]}
      />
    </SidebarLayout>
  );
}
