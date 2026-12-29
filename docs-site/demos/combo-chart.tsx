"use client";

import { ComboChart } from "@amanthakur/neev";

const data = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((month, i) => ({ month, orders: [620, 700, 690, 980, 1080, 1204][i], target: [650, 700, 750, 900, 1000, 1100][i] }));

export default function ComboChartDemo() {
  return (
    <div className="demo-wide">
      <ComboChart
        title="Orders against target"
        description="Orders beat the target every month since October."
        data={data}
        x="month"
        lines={["target"]}
        series={[
          { key: "orders", label: "Orders" },
          { key: "target", label: "Target", dashed: true },
        ]}
      />
    </div>
  );
}
