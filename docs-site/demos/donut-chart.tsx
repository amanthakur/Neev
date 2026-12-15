"use client";

import { DonutChart } from "neev";

const rupees = (v: number) => `₹${v.toLocaleString("en-IN")}`;

export default function DonutChartDemo() {
  return (
    <div className="demo-wide">
      <DonutChart
        title="Sales by channel, December"
        data={[
          { label: "Website", value: 214_600 },
          { label: "Wholesale", value: 132_400 },
          { label: "Marketplace", value: 98_300 },
          { label: "Studio store", value: 37_000 },
        ]}
        format={rupees}
        summary="The website brings in 44% of sales, more than wholesale and the marketplace together would suggest."
      />
    </div>
  );
}
