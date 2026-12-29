"use client";

import { BadgeGroup } from "@amanthakur/neev";

export default function BadgeGroupDemo() {
  return (
    <div className="demo-stack">
      <BadgeGroup badge="New" href="#command-menu">Search everything with ⌘K</BadgeGroup>
      <BadgeGroup badge="v2.0" tone="neutral" href="#changelog">Read what changed</BadgeGroup>
      <BadgeGroup badge="Fixed" tone="success" badgeEnd>Payouts arrive the next morning</BadgeGroup>
    </div>
  );
}
