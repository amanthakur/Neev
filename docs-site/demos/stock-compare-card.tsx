"use client";

import { StockCompareCard } from "@amanthakur/neev";

const walk = (seed: number, drift: number) => Array.from({ length: 30 }, (_, i) => 100 + drift * i + 1.2 * Math.sin(i / 2 + seed) + 0.6 * Math.cos(i * 1.3 + seed));

export default function StockCompareCardDemo() {
  return (
    <div className="demo-wide">
      <StockCompareCard
        period="1 month"
        from="Nov 18"
        to="Dec 18"
        source="Demo data"
        series={[
          { symbol: "INDG", name: "Indigo Mills", values: walk(0, 0.35) },
          { symbol: "LOOM", name: "Loomwork", values: walk(2, 0.15) },
          { symbol: "SUTR", name: "Sutra Retail", values: walk(4, -0.12) },
        ]}
      />
    </div>
  );
}
