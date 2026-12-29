"use client";

import { Stack, Text } from "@amanthakur/neev";

export default function TextDemo() {
  return (
    <Stack gap="s" className="demo-stack">
      <Text size="lg">Large, for long reading</Text>
      <Text>Medium, the default for interfaces</Text>
      <Text size="sm" tone="muted">Small and muted, for details</Text>
      <Text tone="success">Paid on 12 December</Text>
      <Text tone="danger">Payment failed</Text>
      <Text as="p" maxLines={2}>
        Printed by hand in Bagru with a mud-resist called dabu, then dipped in indigo three times. Each quilt has small breaks in the pattern where the mud
        cracked, so no two are the same.
      </Text>
    </Stack>
  );
}
