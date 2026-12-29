"use client";

import { DateTimePicker, Text } from "@amanthakur/neev";
import { useState } from "react";

export default function DateTimePickerDemo() {
  const [v, setV] = useState<string | null>("2026-12-18T15:30");
  return (
    <div className="demo-stack">
      <Text weight="semibold" id="dt-label">Delivery slot</Text>
      <DateTimePicker label="Delivery" value={v} onChange={setV} interval={30} />
      <Text size="sm" tone="muted">Value: {v ?? "none"}</Text>
    </div>
  );
}
