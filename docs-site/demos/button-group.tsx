"use client";

import { useState } from "react";
import { Button, ButtonGroup } from "@amanthakur/neev";

export default function ButtonGroupDemo() {
  const [range, setRange] = useState("week");
  return (
    <div className="demo-stack">
      <ButtonGroup label="Date range">
        {["day", "week", "month", "year"].map((r) => (
          <Button key={r} aria-pressed={range === r} onClick={() => setRange(r)}>
            {r[0].toUpperCase() + r.slice(1)}
          </Button>
        ))}
      </ButtonGroup>
      <ButtonGroup label="Order actions">
        <Button icon="printer">Print</Button>
        <Button icon="copy">Duplicate</Button>
        <Button icon="download">Export</Button>
      </ButtonGroup>
    </div>
  );
}
