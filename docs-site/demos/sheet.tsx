"use client";

import { useState } from "react";
import { Button, Checkbox, Sheet } from "@amanthakur/neev";

export default function SheetDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div className="demo-row">
      <Button onClick={() => setOpen(true)}>Filter orders</Button>
      <Sheet open={open} onOpenChange={setOpen} title="Filter orders" description="Drag the top to resize, or throw it down to close.">
        <div className="demo-stack">
          {["Paid", "Waiting for payment", "Shipped", "Returned", "Cancelled"].map((s) => (
            <Checkbox key={s} label={s} defaultChecked={s === "Paid"} />
          ))}
          <Button variant="primary" onClick={() => setOpen(false)}>
            Show 42 orders
          </Button>
        </div>
      </Sheet>
    </div>
  );
}
