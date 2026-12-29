"use client";

import { SankeyChart } from "@amanthakur/neev";

export default function SankeyChartDemo() {
  return (
    <div className="demo-wide">
      <SankeyChart
        title="Where 10,000 visitors went"
        description="Most left from a product page; 4 in 100 ordered."
        nodes={[
          { id: "search", label: "Search" },
          { id: "social", label: "Social" },
          { id: "home", label: "Home page" },
          { id: "product", label: "Product page" },
          { id: "left", label: "Left" },
          { id: "cart", label: "Cart" },
          { id: "order", label: "Ordered" },
        ]}
        links={[
          { source: "search", target: "product", value: 4200 },
          { source: "social", target: "home", value: 3100 },
          { source: "social", target: "product", value: 2700 },
          { source: "home", target: "product", value: 1900 },
          { source: "home", target: "left", value: 1200 },
          { source: "product", target: "cart", value: 1400 },
          { source: "product", target: "left", value: 7400 },
          { source: "cart", target: "order", value: 400 },
        ]}
      />
    </div>
  );
}
