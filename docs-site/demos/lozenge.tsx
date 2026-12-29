"use client";

import { Inline, Lozenge, Stack } from "@amanthakur/neev";

export default function LozengeDemo() {
  return (
    <Stack gap="m">
      <Inline gap="s" wrap>
        <Lozenge>Draft</Lozenge>
        <Lozenge tone="info">Printing</Lozenge>
        <Lozenge tone="success">Shipped</Lozenge>
        <Lozenge tone="warning">Low stock</Lozenge>
        <Lozenge tone="danger">Returned</Lozenge>
        <Lozenge tone="accent">New</Lozenge>
      </Inline>
      <Inline gap="s" wrap>
        <Lozenge bold>Draft</Lozenge>
        <Lozenge tone="info" bold>Printing</Lozenge>
        <Lozenge tone="success" bold>Shipped</Lozenge>
        <Lozenge tone="warning" bold>Low stock</Lozenge>
        <Lozenge tone="danger" bold>Returned</Lozenge>
        <Lozenge tone="accent" bold>New</Lozenge>
      </Inline>
    </Stack>
  );
}
