"use client";

import { ProgressCircle } from "@amanthakur/neev";

export default function ProgressCircleDemo() {
  return (
    <div className="demo-row">
      <ProgressCircle label="Profile complete" value={0.4} size="sm" />
      <ProgressCircle label="Orders shipped today" value={0.72} />
      <ProgressCircle label="Storage used" value={0.92} tone="warning" size="lg">
        9.2 GB
      </ProgressCircle>
    </div>
  );
}
