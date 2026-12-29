"use client";

// Example marketing page. Every figure is made up. The period changes the chart and the headline.
import { useState } from "react";
import { BarList, ComboChart, FunnelChart, Heatmap, RadialBarChart, SegmentedControl, StatCard, StatRow } from "@amanthakur/neev";
import { AppShell, Section } from "../_shell/app-shell";
import "../_shell/insights.css";

const WEEKS = [
  { week: "Week 39", signups: 214, target: 220 },
  { week: "Week 40", signups: 236, target: 230 },
  { week: "Week 41", signups: 251, target: 240 },
  { week: "Week 42", signups: 298, target: 260 },
  { week: "Week 43", signups: 342, target: 280 },
  { week: "Week 44", signups: 276, target: 290 },
  { week: "Week 45", signups: 310, target: 300 },
  { week: "Week 46", signups: 342, target: 320 },
  { week: "Week 47", signups: 401, target: 340 },
  { week: "Week 48", signups: 288, target: 340 },
  { week: "Week 49", signups: 452, target: 360 },
  { week: "Week 50", signups: 497, target: 380 },
];

// A made-up but steady pattern: busier on weekends and in the run-up to December.
const DAYS = Array.from({ length: 182 }, (_, i) => {
  const d = new Date(Date.UTC(2026, 5, 20 + i));
  const weekend = d.getUTCDay() === 0 || d.getUTCDay() === 6 ? 1.6 : 1;
  return { date: d.toISOString().slice(0, 10), value: Math.round(((i * 37) % 11) * weekend * (1 + i / 180)) };
});

export function Marketing() {
  const [range, setRange] = useState("6");
  const weeks = WEEKS.slice(-Number(range));
  const total = weeks.reduce((t, w) => t + w.signups, 0);
  const ahead = total - weeks.reduce((t, w) => t + w.target, 0);
  return (
    <AppShell page="marketing" title="Marketing" actions={<SegmentedControl size="sm" label="Period" value={range} onValueChange={setRange} options={[{ value: "6", label: "6 weeks" }, { value: "12", label: "Quarter" }]} />}>
      <section className="lead" aria-label="Sign-ups">
        <StatCard plain size="hero" label="New sign-ups" value={total.toLocaleString("en-IN")} note={<><b>{ahead} ahead</b> of target. The line marks the target for each week.</>} />
        <ComboChart
          key={range}
          hideCaption
          hideLegend
          title="Weekly sign-ups against target"
          description="Sign-ups beat the target in most weeks; week 48 dipped below it."
          data={weeks}
          x="week"
          series={[
            { key: "signups", label: "Sign-ups" },
            { key: "target", label: "Target", color: "var(--nv-ink-3)", dashed: true },
          ]}
          lines={["target"]}
          height={260}
        />
      </section>

      <StatRow aria-label="Key figures">
        <StatCard plain label="Visits" value="48,210" note="5,400 more than before" />
        <StatCard plain label="Cost per sign-up" value="₹130" note="Down from ₹139" />
        <StatCard plain label="Orders from email" value="612" note="20 more than before" />
        <StatCard plain label="Visits that order" value="4%" note="Same as before" />
      </StatRow>

      <div className="sec-pair">
        <Section title="From visit to order" description="Most people leave between the product page and the cart">
          <FunnelChart
              title="From visit to order"
              hideCaption
              description="Most people leave between product page and cart."
              stages={[
                { label: "Visited", value: 48_210 },
                { label: "Viewed a product", value: 21_400 },
                { label: "Added to cart", value: 4_820 },
                { label: "Ordered", value: 1_930 },
              ]}
            />
        </Section>
        <Section title="Visitors by device">
          <RadialBarChart
              hideCaption
              title="Visitors by device"
              centreLabel="visits"
              data={[
                { label: "Phone", value: 31_340 },
                { label: "Desktop", value: 13_980 },
                { label: "Tablet", value: 2_890 },
              ]}
            />
        </Section>
      </div>

      <Section title="Most visited pages">
        <BarList
              title="Pages"
              valueLabel="Visits"
              showShare
              items={[
                { label: "/collections/indigo-dabu", value: 9_840 },
                { label: "/products/kantha-quilt", value: 6_210 },
                { label: "/collections/stoles", value: 4_475 },
                { label: "/journal/how-block-printing-works", value: 3_120 },
                { label: "/wholesale", value: 1_860 },
              ]}
            />
      </Section>

      <Section title="Posts and campaigns">
        <Heatmap title="Posts and campaigns per day" unit="posts" days={DAYS} locale="en-GB" />
      </Section>
    </AppShell>
  );
}
