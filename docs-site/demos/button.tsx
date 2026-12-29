"use client";

import { Button, useDone } from "@amanthakur/neev";

export default function ButtonDemo() {
  const [saved, markSaved] = useDone();
  return (
    <div className="demo-stack">
      <div className="demo-row">
        <Button variant="primary" icon="plus">New report</Button>
        <Button icon="download">Export</Button>
        <Button variant="ghost">Cancel</Button>
        <Button variant="danger" icon="trash">Delete</Button>
        <Button variant="link">View history</Button>
        <Button done={saved && "Saved"} onClick={markSaved}>Save changes</Button>
        <Button variant="primary" loading>Saving</Button>
      </div>
      <div className="demo-row">
        <Button size="xs">Extra small</Button>
        <Button size="sm">Small</Button>
        <Button>Medium</Button>
        <Button size="lg">Large</Button>
        <Button size="xl" variant="primary">Extra large</Button>
      </div>
      <div className="demo-row">
        <Button size="icon-xs" icon="plus" aria-label="Add, extra small" />
        <Button size="icon-sm" icon="plus" aria-label="Add, small" />
        <Button size="icon" icon="plus" aria-label="Add" />
        <Button size="icon-lg" icon="plus" aria-label="Add, large" />
        <Button size="icon-xl" icon="plus" aria-label="Add, extra large" />
      </div>
    </div>
  );
}
