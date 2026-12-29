"use client";

import { Lozenge, MenuGroup, MenuItem, MenuSection } from "@amanthakur/neev";
import { useState } from "react";

export default function MenuDemo() {
  const [current, setCurrent] = useState("general");
  const item = (id: string) => ({ selected: current === id, onClick: () => setCurrent(id) });
  return (
    <div className="demo-stack" style={{ padding: "var(--nv-space-2xs)", borderRadius: "var(--nv-radius-lg)", background: "var(--nv-surface)", boxShadow: "var(--nv-e1)" }}>
      <MenuGroup>
        <MenuSection title="Shop settings">
          <MenuItem icon="settings" {...item("general")}>General</MenuItem>
          <MenuItem icon="box" description="Zones, couriers and rates" {...item("shipping")}>Shipping</MenuItem>
          <MenuItem icon="rupee" after={<Lozenge tone="warning">Action needed</Lozenge>} {...item("payments")}>Payments</MenuItem>
        </MenuSection>
        <MenuSection title="Account" separator>
          <MenuItem icon="users" after="4" {...item("team")}>Team</MenuItem>
          <MenuItem icon="lock" disabled>Security</MenuItem>
        </MenuSection>
      </MenuGroup>
    </div>
  );
}
