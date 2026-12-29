"use client";

// Example finance page. Every figure is made up. The period changes the chart and every figure.
import { useState, type CSSProperties } from "react";
import { AiSuggestion, LineChart, Lozenge, SankeyChart, SegmentedControl, StageBars, StatCard, StatRow, Table, toast } from "@amanthakur/neev";
import { AppShell, Section } from "../_shell/app-shell";
import "../_shell/insights.css";

const lakh = (v: number) => `₹${(v / 100_000).toLocaleString("en-IN", { maximumFractionDigits: 1 })}L`;
const rupees = (v: number) => `₹${v.toLocaleString("en-IN")}`;

const FLOW = [
  { month: "Jan", income: 498_000, spend: 421_000 },
  { month: "Feb", income: 476_000, spend: 430_000 },
  { month: "Mar", income: 560_000, spend: 452_000 },
  { month: "Apr", income: 541_000, spend: 447_000 },
  { month: "May", income: 602_000, spend: 476_000 },
  { month: "Jun", income: 634_000, spend: 481_000 },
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

const PERIODS = { "3": "3 months", "6": "6 months", "12": "Year" } as const;

export function Finance() {
  const [range, setRange] = useState<keyof typeof PERIODS>("6");
  const [tip, setTip] = useState(true);
  const flow = FLOW.slice(-Number(range));
  const sum = (k: "income" | "spend") => flow.reduce((t, m) => t + m[k], 0);
  const kept = sum("income") - sum("spend");
  return (
    <AppShell
      page="finance"
      title="Finance"
      actions={<SegmentedControl size="sm" label="Period" value={range} onValueChange={(v) => setRange(v as keyof typeof PERIODS)} options={Object.entries(PERIODS).map(([value, label]) => ({ value, label }))} />}
    >
      <section className="lead" aria-label="Income and spend">
        <div className="lead__top">
          <StatCard plain size="hero" label="Cash in the bank" value="₹18,42,000" note={<><b>₹1,42,800 more</b> than on 22 November</>} />
          <ul className="lead__key" aria-hidden="true">
            <li><i style={{ "--c": "var(--nv-chart-1)" } as CSSProperties} />Income</li>
            <li><i style={{ "--c": "var(--nv-chart-rest)" } as CSSProperties} />Spend</li>
          </ul>
        </div>
        <LineChart
          key={range}
          data={flow}
          x="month"
          series={[{ key: "income", label: "Income" }, { key: "spend", label: "Spend", color: "var(--nv-chart-rest)" }]}
          title="Income and spend by month"
          description="Income stayed above spend every month, with the widest gap in November."
          hideCaption hideLegend area
          format={rupees}
          formatAxis={lakh}
          height={260}
        />
      </section>

      <StatRow aria-label={`Figures for the last ${PERIODS[range].toLowerCase()}`}>
        <StatCard plain label="Income" value={lakh(sum("income"))} note={`${lakh(flow[flow.length - 1].income)} in December`} />
        <StatCard plain label="Spend" value={lakh(sum("spend"))} note={`${lakh(flow[flow.length - 1].spend)} in December`} />
        <StatCard plain label="Kept" value={lakh(kept)} note={`${Math.round((kept / sum("income")) * 100)}% of income`} />
        <StatCard plain label="Owed to you" value="₹3.1L" note="7 invoices open" />
      </StatRow>

      {tip && (
        <AiSuggestion
          title="Sutra Stores is 7 days late on ₹96,000"
          acceptLabel="Draft a reminder"
          discardLabel="Not now"
          onAccept={() => {
            setTip(false);
            toast("Reminder drafted for Sutra Stores", { description: "Read it in Ask Neev before it goes." });
          }}
          onDiscard={() => setTip(false)}
        >
          They paid the last three invoices within 30 days, so a friendly note should be enough.
        </AiSuggestion>
      )}

      <Section title="Payments">
        <Table label="Recent transactions">
          <thead>
            <tr>
              <th scope="col">Payment</th>
              <th scope="col">Date</th>
              <th scope="col">Status</th>
              <th scope="col" className="ins__num">
                Amount
              </th>
            </tr>
          </thead>
          <tbody>
            {TRANSACTIONS.map((t) => (
              <tr key={t.id}>
                <td>
                  <span className="thing">
                    <span>
                      <strong>{t.who}</strong>
                      <small>{t.what}</small>
                    </span>
                  </span>
                </td>
                <td>{t.date}</td>
                <td>
                  <Lozenge tone={t.status === "Overdue" ? "danger" : t.status === "Received" ? "success" : "neutral"}>
                    {t.status}
                  </Lozenge>
                </td>
                <td className="ins__num" data-sign={t.status === "Received" ? "in" : undefined}>
                  {t.amount < 0 ? `−${rupees(-t.amount)}` : `+${rupees(t.amount)}`}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Section>

      <div className="sec-pair sec-pair--wide">
        <Section title="Where December’s money went">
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
        </Section>
        <Section title="Wholesale invoices">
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
        </Section>
      </div>
    </AppShell>
  );
}
