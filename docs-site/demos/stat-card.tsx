"use client";

import { StatCard } from "neev";

export default function StatCardDemo() {
  return (
    <div className="demo-grid-3">
      <StatCard highlight label="Revenue" value="₹4,82,300" change={8.4} changeLabel="vs November" icon="rupee" trend={[312, 298, 356, 341, 389, 402, 455, 482]} />
      <StatCard label="Refund rate" value="1.8%" change={0.6} goodWhen="down" changeLabel="vs November" icon="undo" />
      <StatCard label="Time to ship" value="1.4 days" icon="clock" loading />
    </div>
  );
}
