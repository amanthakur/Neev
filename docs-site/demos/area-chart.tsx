"use client";

import { AreaChart } from "@amanthakur/neev";

const data = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((month, i) => ({ month, web: [180, 210, 230, 320, 410, 460][i], wholesale: [90, 110, 100, 150, 190, 230][i], shop: [40, 45, 50, 70, 80, 95][i] }));

export default function AreaChartDemo() {
  return (
    <div className="demo-wide">
      <AreaChart
        title="Sales by channel"
        description="Every channel grew through the festival season; the website grew most."
        data={data}
        x="month"
        series={[
          { key: "web", label: "Website" },
          { key: "wholesale", label: "Wholesale" },
          { key: "shop", label: "Studio store" },
        ]}
        format={(v) => `₹${v}k`}
      />
    </div>
  );
}
