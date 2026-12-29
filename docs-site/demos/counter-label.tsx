"use client";

import { Button, CounterLabel } from "@amanthakur/neev";

export default function CounterLabelDemo() {
  return (
    <div className="demo-row">
      <CounterLabel count={3} />
      <CounterLabel count={12} tone="accent" label="unread" />
      <CounterLabel count={1480} label="orders" />
      <Button icon="inbox">
        Inbox <CounterLabel count={4} tone="accent" label="unread" />
      </Button>
    </div>
  );
}
