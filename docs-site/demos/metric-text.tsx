"use client";

import { Inline, MetricText, Stack, Text } from "@amanthakur/neev";

export default function MetricTextDemo() {
  return (
    <Inline gap="3xl" wrap align="end">
      {(["lg", "md", "sm"] as const).map((s) => (
        <Stack key={s} gap="2xs">
          <Text size="sm" tone="muted">{s}</Text>
          <MetricText size={s}>₹4,82,300</MetricText>
        </Stack>
      ))}
    </Inline>
  );
}
