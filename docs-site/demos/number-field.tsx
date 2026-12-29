"use client";

import { useState } from "react";
import { Label, NumberField, Text } from "@amanthakur/neev";

export default function NumberFieldDemo() {
  const [n, setN] = useState<number | null>(12);
  return (
    <div className="demo-stack">
      <div className="demo-field">
        <Label htmlFor="qty">Quantity</Label>
        <NumberField id="qty" value={n} onValueChange={setN} min={1} max={500} unit="pieces" />
      </div>
      <Text tone="muted">{n === null ? "Empty" : `${n} pieces`}. Try the arrow keys and Page Up.</Text>
      <div className="demo-field">
        <Label htmlFor="disc">Discount</Label>
        <NumberField id="disc" defaultValue={7.5} min={0} max={50} step={0.5} unit="%" size="sm" />
      </div>
    </div>
  );
}
