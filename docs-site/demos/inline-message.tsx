"use client";

import { InlineMessage, Inline } from "@amanthakur/neev";

export default function InlineMessageDemo() {
  return (
    <Inline gap="xl" wrap>
      <InlineMessage tone="danger" title="2 problems">
        The address is missing a PIN code, and the phone number has 9 digits.
      </InlineMessage>
      <InlineMessage tone="warning" title="Low stock" secondaryText="6 left">
        At this week’s pace, the quilts sell out in 9 days.
      </InlineMessage>
      <InlineMessage tone="info" title="Synced" secondaryText="2 min ago">
        Orders sync with the marketplace every 5 minutes.
      </InlineMessage>
    </Inline>
  );
}
