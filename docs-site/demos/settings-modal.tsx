"use client";

import { useState } from "react";
import { Button, Field, Input, Select, SettingsModal, Switch, toast } from "@amanthakur/neev";

export default function SettingsModalDemo() {
  const [open, setOpen] = useState(false);
  const save = (what: string) => () => toast.success(`${what} saved`);
  return (
    <div className="demo-stack">
      <Button icon="settings" onClick={() => setOpen(true)}>
        Open settings
      </Button>
      <SettingsModal
        open={open}
        onOpenChange={setOpen}
        sections={[
          {
            id: "profile",
            label: "Profile",
            icon: "user",
            content: (
              <div className="demo-stack">
                <Field label="Display name">
                  <Input defaultValue="Meera Iyer" />
                </Field>
                <Button variant="primary" onClick={save("Profile")}>Save profile</Button>
              </div>
            ),
          },
          {
            id: "ai",
            label: "Ask Neev",
            icon: "arch",
            content: (
              <div className="demo-stack">
                <Switch label="Use memories in new chats" defaultChecked />
                <Switch label="Search the web when it helps" />
                <Field label="Default model">
                  <Select defaultValue="fast">
                    <option value="fast">Neev Fast</option>
                    <option value="deep">Neev Deep</option>
                  </Select>
                </Field>
                <Button variant="primary" onClick={save("Assistant settings")}>Save</Button>
              </div>
            ),
          },
          { id: "alerts", label: "Notifications", icon: "bell", content: <Switch label="Email me when a long task finishes" defaultChecked /> },
        ]}
      />
    </div>
  );
}
