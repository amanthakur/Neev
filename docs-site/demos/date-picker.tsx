"use client";

import { DatePicker, Field } from "@amanthakur/neev";
import { useState } from "react";

export default function DatePickerDemo() {
  const [date, setDate] = useState<string | null>("2026-12-18");
  return (
    <div className="demo-stack">
      <Field label="Delivery date" description={date ? `Value: ${date}` : "Type a date or pick one."}>
        <DatePicker value={date} onChange={setDate} min="2026-12-01" />
      </Field>
    </div>
  );
}
