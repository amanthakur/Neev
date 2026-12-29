"use client";

import { Field, TimePicker } from "@amanthakur/neev";

export default function TimePickerDemo() {
  return (
    <div className="demo-stack">
      <Field label="Pickup time" description="The studio is open 10 am to 7 pm.">
        <TimePicker defaultValue="11:00" min="10:00" max="19:00" />
      </Field>
    </div>
  );
}
