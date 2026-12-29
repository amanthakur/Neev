"use client";

import { CounterLabel, NavList } from "@amanthakur/neev";

export default function NavListDemo() {
  return (
    <div className="demo-card demo-narrow">
      <NavList
        label="Studio settings"
        items={[
          { label: "General", href: "#general", icon: "settings" },
          { label: "Notifications", href: "#notifications", icon: "bell", trailing: <CounterLabel count={2} tone="accent" label="unread" /> },
          {
            title: "Access",
            items: [
              {
                label: "Team",
                icon: "users",
                children: [
                  { label: "Members", href: "#members", current: true },
                  { label: "Roles", href: "#roles" },
                ],
              },
              { label: "Security", href: "#security", icon: "lock" },
            ],
          },
          { title: "Money", items: [{ label: "Billing", href: "#billing", icon: "rupee" }, { label: "Payouts", href: "#payouts", icon: "download" }] },
        ]}
      />
    </div>
  );
}
