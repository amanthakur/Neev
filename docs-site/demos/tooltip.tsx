"use client";

import { Button, Tooltip } from "@amanthakur/neev";

export default function TooltipDemo() {
  return (
    <div className="demo-row">
      <Tooltip content="Print packing slip">
        <Button size="icon" icon="printer" aria-label="Print" />
      </Tooltip>
      <Tooltip content="Copy tracking link" side="bottom">
        <Button size="icon" icon="link" aria-label="Copy link" />
      </Tooltip>
    </div>
  );
}
