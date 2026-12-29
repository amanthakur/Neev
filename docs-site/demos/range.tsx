"use client";

import { Range } from "@amanthakur/neev";

export default function RangeDemo() {
  return (
    <div className="demo-stack">
      <Range
        label="Festival discount"
        min={0}
        max={40}
        step={5}
        defaultValue={15}
        formatValue={(v) => `${v}%`}
        marks={[
          { value: 0, label: "0%" },
          { value: 20, label: "20%" },
          { value: 40, label: "40%" },
        ]}
      />
    </div>
  );
}
