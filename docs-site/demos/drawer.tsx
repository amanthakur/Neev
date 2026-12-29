"use client";

import { Button, Drawer, Inline, Lozenge, Stack, Text } from "@amanthakur/neev";
import { useState } from "react";

export default function DrawerDemo() {
  const [side, setSide] = useState<"right" | "left" | "bottom" | null>(null);
  return (
    <>
      <Inline gap="s" wrap>
        <Button onClick={() => setSide("right")}>Order details</Button>
        <Button onClick={() => setSide("left")}>From the left</Button>
        <Button onClick={() => setSide("bottom")}>From the bottom</Button>
      </Inline>
      <Drawer
        open={side !== null}
        onOpenChange={(o) => !o && setSide(null)}
        side={side ?? "right"}
        title="Order #1042"
        description="Meera Joshi, Pune"
        footer={
          <>
            <Button onClick={() => setSide(null)}>Close</Button>
            <Button variant="primary" onClick={() => setSide(null)}>
              Mark as shipped
            </Button>
          </>
        }
      >
        <Stack gap="l">
          <Inline gap="s">
            <Lozenge tone="info">Printing</Lozenge>
            <Text size="sm" tone="muted">Placed 12 Dec</Text>
          </Inline>
          <Text as="p">Indigo dabu quilt, double, ×1. Kantha throw, rust, ×1.</Text>
          <Text as="p" weight="semibold">₹6,400 paid by UPI</Text>
        </Stack>
      </Drawer>
    </>
  );
}
