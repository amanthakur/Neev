"use client";

import { Heatmap } from "@amanthakur/neev";

const days = Array.from({ length: 26 * 7 }, (_, i) => {
  const d = new Date(Date.UTC(2026, 5, 21 + i));
  const weekend = d.getUTCDay() === 0 || d.getUTCDay() === 6;
  const season = d.getUTCMonth() >= 9 ? 2 : 1;
  const value = Math.max(0, Math.round((Math.sin(i * 0.9) + 1.2) * 6 * season - (weekend ? 5 : 0)));
  return { date: d.toISOString().slice(0, 10), value };
});

export default function HeatmapDemo() {
  return (
    <div className="demo-wide">
      <Heatmap title="Orders per day, last six months" unit="orders" locale="en-GB" days={days} />
    </div>
  );
}
