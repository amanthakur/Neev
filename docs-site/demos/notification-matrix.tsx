"use client";

import { useState } from "react";
import { NotificationMatrix, type NotificationValue } from "@amanthakur/neev";

const DEFAULTS: NotificationValue = {
  invite: { email: true, push: true },
  mention: { push: true, slack: true },
  invoice: { email: true },
  signin: { email: true, push: true },
};

export default function NotificationMatrixDemo() {
  const [value, setValue] = useState(DEFAULTS);
  return (
    <div className="demo-wide">
      <NotificationMatrix
        label="Notifications"
        value={value}
        onChange={setValue}
        defaults={DEFAULTS}
        channels={[
          { id: "email", label: "Email", icon: "mail" },
          { id: "push", label: "Push", icon: "bell" },
          { id: "slack", label: "Slack", icon: "chat" },
        ]}
        groups={[
          { title: "Workspace", events: [{ id: "invite", label: "New member joins" }, { id: "mention", label: "Mentions" }] },
          { title: "Billing", events: [{ id: "invoice", label: "Invoice paid" }] },
          { title: "Security", events: [{ id: "signin", label: "New sign-in", description: "Always emailed.", locked: ["email"] }] },
        ]}
      />
    </div>
  );
}
