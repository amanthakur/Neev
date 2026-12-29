"use client";

import { ScatterChart } from "@amanthakur/neev";

const data = [
  { name: "Stole", price: 1200, units: 410, channel: "Website" },
  { name: "Runner", price: 1450, units: 580, channel: "Website" },
  { name: "Cushions", price: 2400, units: 300, channel: "Website" },
  { name: "Bedsheet", price: 3200, units: 1140, channel: "Website" },
  { name: "Quilt", price: 6800, units: 620, channel: "Website" },
  { name: "Napkins", price: 900, units: 260, channel: "Wholesale" },
  { name: "Bedsheet (hotel)", price: 2600, units: 1500, channel: "Wholesale" },
  { name: "Curtains", price: 5400, units: 180, channel: "Wholesale" },
];

export default function ScatterChartDemo() {
  return (
    <div className="demo-wide">
      <ScatterChart title="Price and units sold this year" description="Price matters less than the product: bedsheets sell well at any price." data={data} x="price" y="units" xLabel="Price" yLabel="Units sold" group="channel" formatX={(v) => `₹${v.toLocaleString("en-IN")}`} />
    </div>
  );
}
