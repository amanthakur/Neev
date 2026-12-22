"use client";

// Example finance dashboard. Every figure is made up.
import { useState } from "react";
import {
  AiSuggestion,
  AreaChart,
  Badge,
  Card,
  CardBody,
  CardHeader,
  SankeyChart,
  SegmentedControl,
  StageBars,
  StatCard,
  Table,
  toast,
} from "neev";
import { AppShell } from "../_shell/app-shell";
import "../_shell/insights.css";

const lakh = (v: number) => `₹${(v / 100_000).toLocaleString("en-IN", { maximumFractionDigits: 1 })}L`;
const rupees = (v: number) => `₹${v.toLocaleString("en-IN")}`;

const FLOW = [
  { month: "Jul", income: 612_000, spend: 488_000 },
  { month: "Aug", income: 655_000, spend: 502_000 },
  { month: "Sep", income: 701_000, spend: 530_000 },
  { month: "Oct", income: 918_000, spend: 640_000 },
  { month: "Nov", income: 1_024_000, spend: 702_000 },
  { month: "Dec", income: 846_000, spend: 611_000 },
];

const TRANSACTIONS = [
  { id: "1", date: "16 Dec", who: "Bagru Dyers Cooperative", what: "Natural indigo, 40 kg", amount: -86_400, status: "Paid" },
  { id: "2", date: "15 Dec", who: "Kalpana Home, Mumbai", what: "Wholesale invoice NV-W-218", amount: 214_600, status: "Received" },
  { id: "3", date: "14 Dec", who: "Delhivery", what: "Shipping, first half of December", amount: -38_920, status: "Paid" },
  { id: "4", date: "12 Dec", who: "Studio rent", what: "December", amount: -65_000, status: "Paid" },
  { id: "5", date: "11 Dec", who: "Sutra Stores, Pune", what: "Wholesale invoice NV-W-214", amount: 96_000, status: "Overdue" },
];

export function Finance() {
  const [range, setRange] = useState("6m");
  const [tip, setTip] = useState(true);
  return (
    <AppShell
      page="finance"
      title="Finance"
      description="July to December 2026"
      actions={<SegmentedControl size="sm" label="Period" value={range} onValueChange={setRange} options={[{ value: "3m", label: "3 months" }, { value: "6m", label: "6 months" }, { value: "1y", label: "Year" }]} />}
    >
      {tip && (
        <AiSuggestion
          title="Neev noticed"
          acceptLabel="Draft a reminder"
          onAccept={() => {
            setTip(false);
            toast("Reminder drafted for Sutra Stores. Review it in Ask Neev before it goes.");
          }}
          onDiscard={() => setTip(false)}
        >
          Sutra Stores is 7 days late on ₹96,000. They paid the last three invoices within 30 days, so a friendly reminder is likely enough.
        </AiSuggestion>
      )}

      <section className="ins__stats" aria-label="Key figures">
        <StatCard highlight featured label="Cash in the bank" value={lakh(1_842_000)} change={8.4} changeLabel="vs November" icon="rupee" trend={[12, 13, 13.6, 15.1, 17, 18.4]} />
        <StatCard featured label="Income in December" value={lakh(846_000)} change={-17.4} changeLabel="vs November" icon="trending-up" />
        <StatCard featured label="Spend in December" value={lakh(611_000)} change={-13} goodWhen="down" changeLabel="vs November" icon="credit" />
        <StatCard featured label="Owed to you" value={lakh(310_600)} change={4.1} goodWhen="down" changeLabel="vs November" icon="clock" />
      </section>

      <div className="ins__row">
        <Card className="ins__wide">
          <CardHeader level={2} title="Cash flow" description="Income and spend each month." />
          <CardBody>
            <AreaChart
              hideCaption
              title="Cash flow, July to December"
              description="Income stayed above spend every month, with the widest gap in November."
              data={FLOW}
              x="month"
              stacked={false}
              series={[
                { key: "income", label: "Income" },
                { key: "spend", label: "Spend" },
              ]}
              format={rupees}
              formatAxis={lakh}
            />
          </CardBody>
        </Card>
        <Card>
          <CardHeader level={2} title="Invoices" description="Wholesale, by stage." />
          <CardBody>
            <StageBars
              hideCaption
              title="Wholesale invoices by stage"
              unit="invoices"
              stages={[
                { label: "Paid", value: 41, color: "var(--nv-success)" },
                { label: "Sent", value: 12 },
                { label: "Due this week", value: 5, color: "var(--nv-warning)" },
                { label: "Overdue", value: 2, color: "var(--nv-danger)" },
              ]}
            />
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader level={2} title="Where December’s money went" description="From each channel into the business, and out to each cost." />
        <CardBody>
          <SankeyChart
            hideCaption
            title="December money flow"
            description="Wholesale brought in the most; materials were the biggest cost."
            format={lakh}
            nodes={[
              { id: "web", label: "Website" },
              { id: "whole", label: "Wholesale" },
              { id: "market", label: "Marketplace" },
              { id: "studio", label: "Studio" },
              { id: "mat", label: "Materials" },
              { id: "wages", label: "Wages" },
              { id: "ship", label: "Shipping" },
              { id: "rent", label: "Rent" },
              { id: "kept", label: "Kept" },
            ]}
            links={[
              { source: "web", target: "studio", value: 302_000 },
              { source: "whole", target: "studio", value: 386_000 },
              { source: "market", target: "studio", value: 158_000 },
              { source: "studio", target: "mat", value: 248_000 },
              { source: "studio", target: "wages", value: 210_000 },
              { source: "studio", target: "ship", value: 88_000 },
              { source: "studio", target: "rent", value: 65_000 },
              { source: "studio", target: "kept", value: 235_000 },
            ]}
          />
        </CardBody>
      </Card>

      <Card>
        <CardHeader level={2} title="Recent transactions" />
        <Table label="Recent transactions">
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Who</th>
              <th scope="col">What</th>
              <th scope="col">Status</th>
              <th scope="col" className="ins__num">
                Amount
              </th>
            </tr>
          </thead>
          <tbody>
            {TRANSACTIONS.map((t) => (
              <tr key={t.id}>
                <td>{t.date}</td>
                <td>{t.who}</td>
                <td>{t.what}</td>
                <td>
                  <Badge size="sm" tone={t.status === "Overdue" ? "danger" : t.status === "Received" ? "success" : "neutral"} dot>
                    {t.status}
                  </Badge>
                </td>
                <td className="ins__num" data-sign={t.status === "Received" ? "in" : undefined}>
                  {t.amount < 0 ? `−${rupees(-t.amount)}` : `+${rupees(t.amount)}`}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </AppShell>
  );
}
