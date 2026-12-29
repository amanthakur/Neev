"use client";

import { ProgressDots, Stack, Text } from "@amanthakur/neev";
import { useState } from "react";

const TIPS = ["Add your first product", "Connect a payment method", "Set your shipping zones", "Invite your team"];

export default function ProgressDotsDemo() {
  const [i, setI] = useState(0);
  return (
    <Stack gap="m" align="center">
      <Text weight="semibold">{TIPS[i]}</Text>
      <ProgressDots count={TIPS.length} selected={i} onSelect={setI} label="Tip" />
    </Stack>
  );
}
