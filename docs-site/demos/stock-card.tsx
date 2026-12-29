"use client";

import { StockCard } from "@amanthakur/neev";

const walk = (start: number, step: number, n: number) => Array.from({ length: n }, (_, i) => Math.round((start + step * i + Math.sin(i * 1.3) * start * 0.015) * 100) / 100);

export default function StockCardDemo() {
  return (
    <StockCard
      symbol="NEEV"
      name="Neev Textiles (example)"
      locale="en-IN"
      defaultRange="1M"
      series={{ "1D": walk(418, -0.3, 24), "1M": walk(380, 1.2, 30), "1Y": walk(290, 0.35, 52) }}
      stats={[
        { label: "Open", value: "₹418.20" },
        { label: "Day range", value: "₹411 to ₹423" },
        { label: "Volume", value: "1.2 lakh" },
        { label: "Market cap", value: "₹840 cr" },
      ]}
      source="Made-up prices for this example."
    />
  );
}
