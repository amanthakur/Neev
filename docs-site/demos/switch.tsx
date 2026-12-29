"use client";

import { Switch } from "@amanthakur/neev";

export default function SwitchDemo() {
  return (
    <div className="demo-stack demo-narrow">
      <Switch label="Low stock alerts" defaultChecked />
      <Switch label="Weekly summary email" size="sm" />
    </div>
  );
}
