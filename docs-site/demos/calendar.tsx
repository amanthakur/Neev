"use client";

import { Calendar, Text } from "@amanthakur/neev";
import { useState } from "react";

export default function CalendarDemo() {
  const [date, setDate] = useState("2026-12-18");
  return (
    <div className="demo-stack" style={{ alignItems: "center" }}>
      <Calendar value={date} onChange={setDate} min="2026-12-01" max="2027-03-31" isDisabled={(d) => new Date(d).getDay() === 0} />
      <Text size="sm" tone="muted" aria-live="polite">
        Dispatch on {date}. Sundays are closed.
      </Text>
    </div>
  );
}
