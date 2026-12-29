"use client";

import { Button, InlineDialog, Text } from "@amanthakur/neev";

export default function InlineDialogDemo() {
  return (
    <InlineDialog label="What is margin?" content={<Text>Margin is the price minus what the product cost you. A ₹4,000 quilt that cost ₹2,600 has a 35% margin.</Text>}>
      <Button variant="ghost" icon="help">
        What is margin?
      </Button>
    </InlineDialog>
  );
}
