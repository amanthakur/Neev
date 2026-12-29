"use client";

import { BarChart, LineChart } from "@amanthakur/neev";

const months = [
  { month: "Jul", website: 186, wholesale: 80, revenue: 377000, target: 352000 },
  { month: "Aug", website: 205, wholesale: 92, revenue: 421000, target: 360000 },
  { month: "Sep", website: 237, wholesale: 120, revenue: 455000, target: 371000 },
  { month: "Oct", website: 273, wholesale: 140, revenue: 512000, target: 388000 },
  { month: "Nov", website: 309, wholesale: 155, revenue: 548000, target: 402000 },
  { month: "Dec", website: 288, wholesale: 171, revenue: 482300, target: 415000 },
];

const lakh = (v: number) => `₹${(v / 100000).toLocaleString("en-IN", { maximumFractionDigits: 1 })}L`;
const rupees = (v: number) => `₹${v.toLocaleString("en-IN")}`;

export default function ChartsDemo() {
  return (
    <div className="demo-stack demo-wide">
      <LineChart
        data={months}
        x="month"
        series={[{ key: "revenue", label: "Revenue" }, { key: "target", label: "Target", dashed: true }]}
        title="Revenue and target, July to December"
        description="Revenue beat the target every month and peaked in November."
        format={rupees}
        formatAxis={lakh}
        area
      />
      <BarChart
        data={months}
        x="month"
        series={[{ key: "website", label: "Website" }, { key: "wholesale", label: "Wholesale" }]}
        title="Orders by channel"
        description="Wholesale orders doubled since July."
      />
    </div>
  );
}
