"use client";

import { Inline, SortableList, Text } from "@amanthakur/neev";
import { useState } from "react";

type Stop = { id: string; city: string; orders: number };

export default function SortableListDemo() {
  const [stops, setStops] = useState<Stop[]>([
    { id: "jai", city: "Jaipur studio", orders: 0 },
    { id: "ajm", city: "Ajmer", orders: 3 },
    { id: "udr", city: "Udaipur", orders: 5 },
    { id: "jod", city: "Jodhpur", orders: 2 },
  ]);
  return (
    <div className="demo-stack">
      <SortableList
        label="Delivery stops"
        items={stops}
        getKey={(s) => s.id}
        getLabel={(s) => s.city}
        onReorder={setStops}
        renderItem={(s) => (
          <Inline justify="between">
            <Text weight="medium">{s.city}</Text>
            <Text size="sm" tone="muted">{s.orders ? `${s.orders} orders` : "Start"}</Text>
          </Inline>
        )}
      />
    </div>
  );
}
