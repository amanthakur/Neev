"use client";

import { RadialBarChart } from "@amanthakur/neev";

export default function RadialBarChartDemo() {
  return (
    <div className="demo-split">
      <RadialBarChart title="Visitors by device" centreLabel="visits" data={[{ label: "Phone", value: 31_340 }, { label: "Desktop", value: 13_980 }, { label: "Tablet", value: 2_890 }]} />
      <RadialBarChart
        title="December ad budget"
        max={60_000}
        centre="72%"
        centreLabel="used"
        format={(v) => `₹${v.toLocaleString("en-IN")}`}
        data={[
          { label: "Search ads", value: 26_000 },
          { label: "Social ads", value: 17_200 },
        ]}
      />
    </div>
  );
}
