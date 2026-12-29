"use client";

import { Banner, Stack } from "@amanthakur/neev";
import { useState } from "react";

export default function BannerDemo() {
  const [show, setShow] = useState(true);
  return (
    <Stack gap="s" className="demo-wide">
      <Banner tone="danger" action={{ label: "Update payment", href: "#billing" }}>
        Your card was declined, so new orders are paused.
      </Banner>
      <Banner tone="warning">Shipping to Assam is delayed by floods. Expect 3 extra days.</Banner>
      {show && (
        <Banner tone="announcement" onDismiss={() => setShow(false)}>
          The shop will be down for maintenance tonight from 1 to 2 am.
        </Banner>
      )}
    </Stack>
  );
}
