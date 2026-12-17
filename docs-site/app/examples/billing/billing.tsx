"use client";

// Example billing page. Plans, usage and invoices are made up.
import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  FeaturedIcon,
  Icon,
  Meter,
  SectionHeader,
  SegmentedControl,
  Table,
  UsageLimit,
  toast,
  useConfirm,
} from "neev";
import { AppShell } from "../_shell/app-shell";
import "./billing.css";

const PLANS = [
  { id: "starter", name: "Starter", monthly: 0, blurb: "For trying Neev on your own.", features: ["1 seat", "50 AI messages a day", "5 GB of files"] },
  { id: "studio", name: "Studio", monthly: 1499, blurb: "For a small team running a shop.", features: ["Up to 5 seats", "500 AI messages a day", "40 image credits a month", "50 GB of files"] },
  { id: "workshop", name: "Workshop", monthly: 3999, blurb: "For several studios and wholesale.", features: ["Up to 20 seats", "Unlimited AI messages", "200 image credits a month", "Agents that run every morning"] },
];
const INVOICES = [
  { id: "NV-2026-12", date: "1 Dec 2026", amount: 1499, status: "Paid" },
  { id: "NV-2026-11", date: "1 Nov 2026", amount: 1499, status: "Paid" },
  { id: "NV-2026-10", date: "1 Oct 2026", amount: 1499, status: "Paid" },
  { id: "NV-2026-09", date: "1 Sep 2026", amount: 1499, status: "Refunded" },
];
const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export function Billing() {
  const [period, setPeriod] = useState("monthly");
  const [plan, setPlan] = useState("studio");
  const [confirm, dialog] = useConfirm();
  const price = (m: number) => (period === "yearly" ? Math.round(m * 10) : m);

  const choose = async (id: string) => {
    const p = PLANS.find((x) => x.id === id)!;
    const down = PLANS.findIndex((x) => x.id === id) < PLANS.findIndex((x) => x.id === plan);
    const ok = await confirm({
      title: `Switch to ${p.name}?`,
      description: down
        ? "You keep your current plan until 1 January, then move down. Anything over the new limits stays, but you can’t add more."
        : `You pay the difference for this month today, then ${rupees(price(p.monthly))} ${period === "yearly" ? "a year" : "a month"}.`,
      confirmLabel: `Switch to ${p.name}`,
      tone: down ? "danger" : "default",
    });
    if (ok) {
      setPlan(id);
      toast.success(`Switched to ${p.name}`);
    }
  };

  const current = PLANS.find((p) => p.id === plan)!;
  return (
    <AppShell page="billing" title="Billing" description="Plan, usage and invoices">
      <section className="bill__summary" aria-label="Current plan">
        <Card>
          <CardBody className="bill__plan">
            <FeaturedIcon icon="credit" appearance="light" />
            <div>
              <p className="bill__label">Current plan</p>
              <p className="bill__name">
                {current.name} <Badge tone="accent">{period === "yearly" ? "Yearly" : "Monthly"}</Badge>
              </p>
              <p className="shell__muted">
                {current.monthly ? `${rupees(price(current.monthly))} ${period === "yearly" ? "a year" : "a month"}. Next bill on 1 January 2027.` : "Free. No card needed."}
              </p>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="bill__card">
            <Icon name="credit" />
            <div>
              <p className="bill__label">Paid with</p>
              <p className="bill__name">Card ending 4821</p>
              <p className="shell__muted">Expires 08/2028. This is a made-up card.</p>
            </div>
            <Button size="sm" onClick={() => toast("In a real app this opens your payment provider’s page.")}>
              Change
            </Button>
          </CardBody>
        </Card>
      </section>

      <section aria-labelledby="usage-h" className="bill__section">
        <SectionHeader title="Usage this month" description="Resets on 1 January." headingLevel={2} />
        <div className="shell__grid">
          <UsageLimit label="AI messages today" used={412} limit={500} resets="at midnight" action={<Button size="xs">Get more</Button>} />
          <UsageLimit label="Image credits" used={40} limit={40} resets="on 1 January" action={<Button size="xs" onClick={() => choose("workshop")}>Upgrade</Button>} />
          <Card>
            <CardBody className="bill__meters">
              <Meter label="Seats" value={4} max={5} high={4} goodWhen="low" valueText="4 of 5" />
              <Meter label="Files" value={18.4} max={50} high={40} goodWhen="low" valueText="18.4 of 50 GB" />
            </CardBody>
          </Card>
        </div>
      </section>

      <section className="bill__section" aria-labelledby="plans-h">
        <SectionHeader
          title="Plans"
          description="Paying yearly gives you two months free."
          headingLevel={2}
          actions={<SegmentedControl label="Billing period" size="sm" value={period} onValueChange={setPeriod} options={[{ value: "monthly", label: "Monthly" }, { value: "yearly", label: "Yearly" }]} />}
        />
        <div className="bill__plans">
          {PLANS.map((p) => {
            const isCurrent = p.id === plan;
            return (
              <Card key={p.id} className="bill__option" data-current={isCurrent || undefined}>
                <CardHeader title={p.name} description={p.blurb} action={isCurrent ? <Badge tone="success" dot>Current</Badge> : undefined} />
                <CardBody className="bill__option-body">
                  <p className="bill__price">
                    {p.monthly ? rupees(price(p.monthly)) : "Free"}
                    {p.monthly > 0 && <span> {period === "yearly" ? "a year" : "a month"}</span>}
                  </p>
                  <ul>
                    {p.features.map((f) => (
                      <li key={f}>
                        <Icon name="check" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Button variant={isCurrent ? "secondary" : "primary"} disabled={isCurrent} onClick={() => choose(p.id)}>
                    {isCurrent ? "Your plan" : `Switch to ${p.name}`}
                  </Button>
                </CardBody>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="bill__section" aria-labelledby="inv-h">
        <SectionHeader title="Invoices" headingLevel={2} />
        <Table label="Invoices">
          <thead>
            <tr>
              <th scope="col">Invoice</th>
              <th scope="col">Date</th>
              <th scope="col" data-align="end">
                Amount
              </th>
              <th scope="col">Status</th>
              <th scope="col">
                <span className="nv-sr-only">Download</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {INVOICES.map((i) => (
              <tr key={i.id}>
                <th scope="row">{i.id}</th>
                <td>{i.date}</td>
                <td data-align="end">{rupees(i.amount)}</td>
                <td>
                  <Badge tone={i.status === "Paid" ? "success" : "neutral"} dot>
                    {i.status}
                  </Badge>
                </td>
                <td data-align="end">
                  <Button size="icon-sm" variant="ghost" icon="download" aria-label={`Download invoice ${i.id}`} onClick={() => toast("This example has no real invoices to download.")} />
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>
      {dialog}
    </AppShell>
  );
}
