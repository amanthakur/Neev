"use client";

import { useState } from "react";
import { SearchField, Text } from "@amanthakur/neev";

const ORDERS = ["NV-4818 Kabir Mehta, Pune", "NV-4821 Zoya Khan, Mumbai", "NV-4830 Rohan Das, Jaipur", "NV-4833 Ananya Rao, Pune"];

export default function SearchFieldDemo() {
  const [q, setQ] = useState("");
  const hits = ORDERS.filter((o) => o.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="demo-stack">
      <SearchField label="Search orders" placeholder="Search orders" value={q} onChange={setQ} shortcut="/" />
      <Text tone="muted" aria-live="polite">
        {q ? `${hits.length} of ${ORDERS.length} orders match` : "Press / anywhere on this page to jump here."}
      </Text>
      <ul className="demo-list">
        {hits.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>
    </div>
  );
}
