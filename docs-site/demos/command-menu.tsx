"use client";

import { useState } from "react";
import { Button, CommandMenu, Text, toast } from "@amanthakur/neev";

export default function CommandMenuDemo() {
  const [open, setOpen] = useState(false);
  const run = (what: string) => () => toast(what);
  return (
    <div className="demo-stack">
      <Button icon="search" onClick={() => setOpen(true)}>Search</Button>
      <Text tone="muted">Or press ⌘K / Ctrl+K anywhere on this page.</Text>
      <CommandMenu
        open={open}
        onOpenChange={setOpen}
        placeholder="Search orders, customers and pages"
        groups={[
          {
            title: "Go to",
            items: [
              { id: "orders", label: "Orders", icon: "bag", onSelect: run("Orders") },
              { id: "customers", label: "Customers", icon: "users", onSelect: run("Customers") },
              { id: "stock", label: "Stock", icon: "box", keywords: "inventory items", onSelect: run("Stock") },
            ],
          },
          {
            title: "Create",
            items: [
              { id: "order", label: "New order", icon: "plus", onSelect: run("New order") },
              { id: "invoice", label: "New invoice", icon: "doc", description: "Bill a wholesale customer", keywords: "bill", onSelect: run("New invoice") },
            ],
          },
          {
            title: "Settings",
            items: [
              { id: "theme", label: "Change theme", icon: "moon", onSelect: run("Theme") },
              { id: "team", label: "Invite a teammate", icon: "users", disabled: true, onSelect: run("Invite") },
            ],
          },
        ]}
      />
    </div>
  );
}
