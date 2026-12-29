"use client";

import { Button, Lozenge, Panel, Stack, Text } from "@amanthakur/neev";
import { useState } from "react";

export default function PanelDemo() {
  const [open, setOpen] = useState(true);
  return (
    <div className="demo-wide demo-panel">
      <div className="demo-panel__main">
        <Text weight="semibold">Orders</Text>
        <Text size="sm" tone="muted">The panel shows the selected order beside the list. Drag its left edge, or focus it and press the arrow keys.</Text>
        {!open && (
          <Button size="sm" onClick={() => setOpen(true)}>
            Show order #1042
          </Button>
        )}
      </div>
      {open && (
        <Panel title="Order #1042" onClose={() => setOpen(false)} resizable defaultWidth={300} minWidth={240} maxWidth={420} footer={<Button size="sm" variant="primary">Mark as shipped</Button>}>
          <Stack gap="m">
            <Lozenge tone="info">Printing</Lozenge>
            <Text as="p">Meera Joshi, Pune</Text>
            <Text as="p" size="sm" tone="muted">Indigo dabu quilt ×1, kantha throw ×1</Text>
          </Stack>
        </Panel>
      )}
    </div>
  );
}
