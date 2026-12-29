"use client";

import { Meter } from "@amanthakur/neev";

export default function MeterDemo() {
  return (
    <div className="demo-wide demo-stack">
      <Meter label="Storage" value={42} max={50} high={40} goodWhen="low" valueText="42 of 50 GB" />
      <Meter label="Seats used" value={3} max={5} high={4} goodWhen="low" valueText="3 of 5" />
      <Meter label="Password strength" value={3} max={4} low={2} high={2.5} valueText="Strong" />
    </div>
  );
}
