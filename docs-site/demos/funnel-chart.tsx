"use client";

import { FunnelChart } from "@amanthakur/neev";

export default function FunnelChartDemo() {
  return (
    <div className="demo-wide">
      <FunnelChart
        title="From visit to order, December"
        description="Most people leave at the cart. Shipping costs are the usual reason."
        stages={[
          { label: "Visited the shop", value: 48200 },
          { label: "Viewed a product", value: 21900 },
          { label: "Added to cart", value: 4100 },
          { label: "Ordered", value: 1204 },
        ]}
      />
    </div>
  );
}
