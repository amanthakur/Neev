"use client";

import { useState } from "react";
import { Button, CloseButton, SectionMessage } from "@amanthakur/neev";

export default function CloseButtonDemo() {
  const [open, setOpen] = useState(true);
  return open ? (
    <div className="demo-wide demo-close">
      <SectionMessage tone="info" title="Fair season">
        Orders from the January fair arrive in bulk. Shipping may take two extra days.
      </SectionMessage>
      <CloseButton label="Dismiss the fair season message" onClick={() => setOpen(false)} />
    </div>
  ) : (
    <Button onClick={() => setOpen(true)}>Show the message again</Button>
  );
}
