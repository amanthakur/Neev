"use client";

import { MarketSummary } from "@amanthakur/neev";

const spark = (d: number) => Array.from({ length: 20 }, (_, i) => 50 + d * i + 2 * Math.cos(i / 2));

export default function MarketSummaryDemo() {
  return (
    <div className="demo-wide">
      <MarketSummary
        title="Markets today"
        locale="en-IN"
        source="Demo data"
        note="Textiles led after strong export numbers."
        indices={[
          { name: "Demo 50", value: 24310.4, change: 0.6, spark: spark(0.2) },
          { name: "Demo Midcap", value: 51208.9, change: -0.3, spark: spark(-0.1) },
          { name: "Demo Textiles", value: 8120.2, change: 1.4, spark: spark(0.4) },
        ]}
        movers={[
          { symbol: "KHDI", name: "Khadi House", change: 2.6 },
          { symbol: "LOOM", name: "Loomwork", change: 1.8 },
          { symbol: "SUTR", name: "Sutra Retail", change: -1.2 },
        ]}
      />
    </div>
  );
}
