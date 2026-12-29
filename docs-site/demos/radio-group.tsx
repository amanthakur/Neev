"use client";

import { Radio, RadioGroup } from "@amanthakur/neev";

export default function RadioGroupDemo() {
  return (
    <RadioGroup label="Delivery" defaultValue="standard">
      <Radio value="standard" label="Standard" description="4–6 days, free over ₹2,000" />
      <Radio value="express" label="Express" description="1–2 days, ₹180" />
      <Radio value="pickup" label="Pick up from the studio" />
    </RadioGroup>
  );
}
