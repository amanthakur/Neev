"use client";

import { Combobox, Field, type ComboboxOption } from "@amanthakur/neev";

const CITIES: ComboboxOption[] = [
  { value: "jaipur", label: "Jaipur", group: "Rajasthan", description: "Studio" },
  { value: "udaipur", label: "Udaipur", group: "Rajasthan" },
  { value: "jodhpur", label: "Jodhpur", group: "Rajasthan" },
  { value: "mumbai", label: "Mumbai", group: "Maharashtra" },
  { value: "pune", label: "Pune", group: "Maharashtra", description: "Warehouse" },
  { value: "nagpur", label: "Nagpur", group: "Maharashtra", disabled: true },
  { value: "bengaluru", label: "Bengaluru", group: "Karnataka" },
  { value: "mysuru", label: "Mysuru", group: "Karnataka" },
];

export default function ComboboxDemo() {
  return (
    <div className="demo-stack">
      <Field label="Ship from">
        <Combobox options={CITIES} defaultValue="jaipur" clearable />
      </Field>
      <Field label="Deliver to" description="Pick as many cities as you need.">
        <Combobox options={CITIES} multiple defaultValue={["pune", "mumbai"]} placeholder="Add a city" />
      </Field>
    </div>
  );
}
