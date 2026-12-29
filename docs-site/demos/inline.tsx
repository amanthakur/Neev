"use client";

import { Badge, Button, Inline, Text } from "@amanthakur/neev";

export default function InlineDemo() {
  return (
    <div className="demo-stack demo-wide">
      <Inline gap="s" separator="·">
        <Text size="sm" tone="muted">Order #1042</Text>
        <Text size="sm" tone="muted">Pune</Text>
        <Text size="sm" tone="muted">2 items</Text>
      </Inline>
      <Inline gap="s" wrap>
        <Badge tone="success">Paid</Badge>
        <Badge>Website</Badge>
        <Badge tone="accent">Gift wrap</Badge>
      </Inline>
      <Inline justify="between">
        <Text weight="semibold">₹6,400</Text>
        <Inline gap="s">
          <Button size="sm">Print</Button>
          <Button size="sm" variant="primary">Ship</Button>
        </Inline>
      </Inline>
    </div>
  );
}
