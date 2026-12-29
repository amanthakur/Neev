"use client";

import { Watchlist, toast } from "@amanthakur/neev";

const spark = (d: number) => Array.from({ length: 20 }, (_, i) => 50 + d * i + 2 * Math.sin(i));

export default function WatchlistDemo() {
  return (
    <div className="demo-wide">
      <Watchlist
        currency="INR"
        locale="en-IN"
        source="Demo data"
        onSelect={(s) => toast(`Opened ${s}`)}
        items={[
          { symbol: "INDG", name: "Indigo Mills", price: 1284.5, change: 0.9, spark: spark(0.3) },
          { symbol: "LOOM", name: "Loomwork", price: 642.1, change: 1.8, spark: spark(0.5) },
          { symbol: "SUTR", name: "Sutra Retail", price: 318.75, change: -1.2, spark: spark(-0.4) },
          { symbol: "KHDI", name: "Khadi House", price: 97.2, change: 2.6, spark: spark(0.7) },
        ]}
      />
    </div>
  );
}
