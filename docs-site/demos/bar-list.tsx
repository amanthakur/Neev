"use client";

import { BarList } from "@amanthakur/neev";

export default function BarListDemo() {
  return (
    <div className="demo-wide">
      <BarList
        title="Orders by city, December"
        valueLabel="Orders"
        showShare
        items={[
          { label: "Mumbai", value: 312 },
          { label: "Bengaluru", value: 244 },
          { label: "Delhi", value: 201 },
          { label: "Pune", value: 158 },
          { label: "Jaipur", value: 96 },
        ]}
      />
    </div>
  );
}
