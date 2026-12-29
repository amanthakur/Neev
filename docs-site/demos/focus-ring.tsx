"use client";

import { FocusRing, Text } from "@amanthakur/neev";

export default function FocusRingDemo() {
  return (
    <FocusRing>
      <div tabIndex={0} role="note" style={{ padding: "var(--nv-space-l)", borderRadius: "var(--nv-radius-md)", background: "var(--nv-surface-2)" }}>
        <Text>Press Tab to focus this note and see the ring.</Text>
      </div>
    </FocusRing>
  );
}
