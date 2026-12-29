"use client";

import { Inline, ObjectIcon, Stack, Text, type ObjectType } from "@amanthakur/neev";

const ROWS: [ObjectType, string][] = [
  ["order", "Order #1042, Meera Joshi"],
  ["invoice", "Invoice INV-2026-118"],
  ["product", "Indigo dabu quilt"],
  ["customer", "Kabir Rao"],
  ["report", "December sales"],
];

export default function ObjectIconDemo() {
  return (
    <Stack gap="s" className="demo-stack">
      {ROWS.map(([type, text]) => (
        <Inline key={text} gap="s">
          <ObjectIcon type={type} />
          <Text>{text}</Text>
          <Text size="sm" tone="muted">{type}</Text>
        </Inline>
      ))}
    </Stack>
  );
}
