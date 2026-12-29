"use client";

import { RadarChart } from "@amanthakur/neev";

const data = [
  { k: "Price", a: 4, b: 3 },
  { k: "Colour fastness", a: 3, b: 5 },
  { k: "Delivery time", a: 5, b: 3 },
  { k: "Minimum order", a: 4, b: 2 },
  { k: "Support", a: 3, b: 4 },
];

export default function RadarChartDemo() {
  return (
    <div className="demo-wide">
      <RadarChart
        title="Dye suppliers, scored out of 5"
        description="Indigo Vat House is faster and cheaper; Kesari’s colours last longer."
        data={data}
        x="k"
        max={5}
        series={[
          { key: "a", label: "Indigo Vat House" },
          { key: "b", label: "Kesari Colours" },
        ]}
      />
    </div>
  );
}
