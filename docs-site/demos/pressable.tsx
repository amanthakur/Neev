"use client";

import { Inline, Pressable, Stack, Text } from "neev";
import { useState } from "react";

const ORDERS = [
  ["#1042", "Meera Joshi", "₹6,400"],
  ["#1041", "Kabir Rao", "₹2,150"],
];

export default function PressableDemo() {
  const [open, setOpen] = useState("");
  return (
    <Stack gap="2xs" className="demo-stack">
      {ORDERS.map(([id, name, total]) => (
        <Pressable key={id} padding="m" onClick={() => setOpen(id)} aria-label={`Open order ${id} from ${name}`} style={{ width: "100%" }}>
          <Inline justify="between" grow>
            <Text weight="medium">{name}</Text>
            <Text tone="muted" tabular>{total}</Text>
          </Inline>
        </Pressable>
      ))}
      <Text size="sm" tone="muted" aria-live="polite">{open ? `Opened ${open}` : "Choose an order."}</Text>
    </Stack>
  );
}
