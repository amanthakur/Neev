"use client";

import { ContextMenu, toast } from "@amanthakur/neev";

export default function ContextMenuDemo() {
  return (
    <div className="demo-wide">
      <ContextMenu
        label="Order actions"
        items={[
          { label: "Open order", icon: "eye", onSelect: () => toast("Order opened") },
          { label: "Duplicate", icon: "copy", onSelect: () => toast("Order duplicated") },
          { label: "Print packing slip", icon: "printer", onSelect: () => toast("Sent to printer") },
          "separator",
          { label: "Cancel order", icon: "trash", danger: true, onSelect: () => toast("Order cancelled") },
        ]}
      >
        <div className="demo-target" tabIndex={0}>
          Right-click here, or focus it and press Shift+F10
        </div>
      </ContextMenu>
    </div>
  );
}
