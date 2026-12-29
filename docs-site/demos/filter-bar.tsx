"use client";

import { useState } from "react";
import { Button, Checkbox, FilterBar, Popup, Stack } from "@amanthakur/neev";

const STATUSES = ["Paid", "Pending", "Shipped", "Refunded"];

export default function FilterBarDemo() {
  const [q, setQ] = useState("");
  const [chosen, setChosen] = useState<string[]>(["Pending"]);
  const toggle = (s: string) => setChosen((c) => (c.includes(s) ? c.filter((x) => x !== s) : [...c, s]));
  const count = Math.max(0, 64 - chosen.length * 9 - q.length * 4);
  return (
    <div className="demo-wide">
      <FilterBar
        search={{ value: q, onChange: setQ, placeholder: "Search orders", label: "Search orders" }}
        applied={chosen.map((s) => ({ id: s, label: s }))}
        onRemove={(id) => setChosen((c) => c.filter((x) => x !== id))}
        onClearAll={() => setChosen([])}
        resultLabel={`${count} orders`}
      >
        <Popup label="Status" trigger={(p) => <Button {...p} icon="filter">Status</Button>}>
          <Stack gap="s">
            {STATUSES.map((s) => (
              <Checkbox key={s} label={s} checked={chosen.includes(s)} onChange={() => toggle(s)} />
            ))}
          </Stack>
        </Popup>
      </FilterBar>
    </div>
  );
}
