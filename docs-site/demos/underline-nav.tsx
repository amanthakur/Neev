"use client";

import { useState } from "react";
import { Range, UnderlineNav } from "@amanthakur/neev";

const TABS = [
  { label: "Overview", icon: "grid" as const },
  { label: "Orders", icon: "bag" as const, counter: 13 },
  { label: "Customers", icon: "users" as const, counter: 482 },
  { label: "Stock", icon: "box" as const },
  { label: "Reports", icon: "chart" as const },
  { label: "Payouts", icon: "rupee" as const },
  { label: "Settings", icon: "settings" as const },
];

export default function UnderlineNavDemo() {
  const [current, setCurrent] = useState("Orders");
  const [width, setWidth] = useState(100);
  return (
    <div className="demo-wide demo-stack">
      <div className="demo-resize" style={{ width: `${width}%` }}>
        <UnderlineNav label="Studio" items={TABS.map((t) => ({ ...t, current: t.label === current, onClick: () => setCurrent(t.label) }))} />
      </div>
      <div className="demo-range">
        <Range label="Width" min={30} max={100} value={width} onChange={setWidth} formatValue={(v) => `${v}%`} />
      </div>
    </div>
  );
}
