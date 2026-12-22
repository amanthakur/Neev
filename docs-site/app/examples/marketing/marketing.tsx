"use client";

// Example marketing dashboard. Every figure is made up.
import { useState } from "react";
import { BarList, Card, CardBody, CardHeader, ComboChart, FunnelChart, Heatmap, RadialBarChart, SegmentedControl, StatCard } from "neev";
import { AppShell } from "../_shell/app-shell";
import "../_shell/insights.css";

const WEEKS = [
  { week: "W45", signups: 310, target: 300 },
  { week: "W46", signups: 342, target: 320 },
  { week: "W47", signups: 401, target: 340 },
  { week: "W48", signups: 288, target: 340 },
  { week: "W49", signups: 452, target: 360 },
  { week: "W50", signups: 497, target: 380 },
];

// A made-up but steady pattern: busier on weekends and in the run-up to December.
const DAYS = Array.from({ length: 182 }, (_, i) => {
  const d = new Date(Date.UTC(2026, 5, 20 + i));
  const weekend = d.getUTCDay() === 0 || d.getUTCDay() === 6 ? 1.6 : 1;
  return { date: d.toISOString().slice(0, 10), value: Math.round(((i * 37) % 11) * weekend * (1 + i / 180)) };
});

export function Marketing() {
  const [range, setRange] = useState("6w");
  return (
    <AppShell
      page="marketing"
      title="Marketing"
      description="Last 6 weeks"
      actions={<SegmentedControl size="sm" label="Period" value={range} onValueChange={setRange} options={[{ value: "6w", label: "6 weeks" }, { value: "q", label: "Quarter" }]} />}
    >
      <section className="ins__stats" aria-label="Key figures">
        <StatCard highlight featured label="Visits" value="48,210" change={12.6} changeLabel="vs last 6 weeks" icon="eye" trend={[6.1, 6.8, 7.4, 7.1, 9.6, 11.2]} />
        <StatCard featured label="Sign-ups" value="2,290" change={18.2} changeLabel="vs last 6 weeks" icon="users" />
        <StatCard featured label="Cost per sign-up" value="₹130" change={-6.4} goodWhen="down" changeLabel="vs last 6 weeks" icon="rupee" />
        <StatCard featured label="Orders from email" value="612" change={3.3} changeLabel="vs last 6 weeks" icon="mail" />
      </section>

      <div className="ins__row">
        <Card>
          <CardHeader level={2} title="Sign-ups against target" description="Bars are sign-ups each week; the dashed line is the target." />
          <CardBody>
            <ComboChart
              hideCaption
              title="Weekly sign-ups against target"
              description="Sign-ups beat the target in five of six weeks; week 48 dipped below it."
              data={WEEKS}
              x="week"
              series={[
                { key: "signups", label: "Sign-ups" },
                { key: "target", label: "Target", dashed: true },
              ]}
              lines={["target"]}
            />
          </CardBody>
        </Card>
        <Card>
          <CardHeader level={2} title="Visitors by device" />
          <CardBody>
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
          </CardBody>
        </Card>
      </div>

      <div className="ins__row ins__row--even">
        <Card>
          <CardBody>
            <FunnelChart
              title="From visit to order"
              description="Most people leave between product page and cart."
              stages={[
                { label: "Visited", value: 48_210 },
                { label: "Viewed a product", value: 21_400 },
                { label: "Added to cart", value: 4_820 },
                { label: "Ordered", value: 1_930 },
              ]}
            />
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <BarList
              title="Top pages by visits"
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
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardBody>
          <Heatmap title="Posts and campaigns per day" unit="posts" days={DAYS} locale="en-GB" />
        </CardBody>
      </Card>
    </AppShell>
  );
}
