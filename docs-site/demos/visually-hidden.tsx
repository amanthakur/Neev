"use client";

import { Button, Icon, VisuallyHidden } from "@amanthakur/neev";

export default function VisuallyHiddenDemo() {
  return (
    <Button>
      <Icon name="printer" />
      Print
      <VisuallyHidden> order #1042</VisuallyHidden>
    </Button>
  );
}
