"use client";

import { Gauge } from "@amanthakur/neev";

export default function GaugeDemo() {
  return (
    <div className="demo-wide">
      <Gauge
        label="December goals"
        centre="3/4"
        rings={[
          { label: "Revenue", value: 0.88, display: "₹4.8L of ₹5.5L" },
          { label: "Orders shipped", value: 1, display: "1,204 of 1,200" },
          { label: "New customers", value: 0.62, display: "62 of 100" },
          { label: "Five-star reviews", value: 0.4, display: "12 of 30" },
        ]}
      />
    </div>
  );
}
