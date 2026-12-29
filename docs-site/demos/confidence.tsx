"use client";

import { Button, Confidence } from "@amanthakur/neev";

export default function ConfidenceDemo() {
  return (
    <div className="demo-stack">
      <Confidence level="high" reason="The invoice and the order record show the same total." />
      <Confidence level="medium" reason="The delivery date comes from the courier’s estimate." />
      <Confidence
        level="low"
        reason="Only one old email mentions this discount."
        action={
          <Button size="sm" variant="secondary" icon="search">
            Check the email
          </Button>
        }
      />
    </div>
  );
}
