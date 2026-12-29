"use client";

// Example notification settings. Changes apply as they're made; nothing is saved anywhere.
import { useState, type ReactNode } from "react";
import { Button, NotificationMatrix, SectionHeader, SegmentedControl, Select, Switch, toast, type NotificationValue } from "@amanthakur/neev";
import { AppShell } from "../_shell/app-shell";
import "./notification-settings.css";

const DEFAULTS: NotificationValue = {
  member: { email: true, slack: true },
  role: { email: true },
  paid: { email: true },
  failed: { email: true, push: true, slack: true },
  usage: { email: true, slack: true },
  mention: { push: true, slack: true },
  assigned: { push: true },
  comment: { push: true },
  signin: { push: true },
  apikey: { email: true, slack: true },
};

function Row({ label, help, htmlFor, children }: { label: string; help?: string; htmlFor?: string; children: ReactNode }) {
  return (
    <div className="ns-row">
      <div className="ns-row__label">
        {htmlFor ? <label htmlFor={htmlFor}>{label}</label> : <span>{label}</span>}
        {help && <p>{help}</p>}
      </div>
      <div className="ns-row__control">{children}</div>
    </div>
  );
}

export function NotificationSettings() {
  const [value, setValue] = useState<NotificationValue>(structuredClone(DEFAULTS));
  const [digest, setDigest] = useState("daily");
  const [quiet, setQuiet] = useState(true);
  const [desktop, setDesktop] = useState(true);
  return (
    <AppShell
      page="notifications"
      title="Notifications"
      description="Changes save as you make them"
      actions={
        <Button icon="send" onClick={() => toast("Test sent to meera@neevstudio.in, #studio-alerts and 2 devices")}>
          Send test
        </Button>
      }
    >
      <section className="ns-section" aria-label="Channels">
        <SectionHeader title="Channels" description="Choose where each kind of update reaches you." divider={false} headingLevel={2} />
        <NotificationMatrix
          label="Notifications by channel"
          value={value}
          onChange={setValue}
          defaults={DEFAULTS}
          channels={[
            { id: "email", label: "Email", icon: "mail" },
            { id: "push", label: "Push", icon: "bell" },
            { id: "slack", label: "Slack", icon: "chat" },
          ]}
          groups={[
            { title: "Workspace", events: [{ id: "member", label: "New member joins" }, { id: "role", label: "Role changes" }] },
            { title: "Billing", events: [{ id: "paid", label: "Invoice paid" }, { id: "failed", label: "Payment failed" }, { id: "usage", label: "Usage reaches 80%" }] },
            { title: "Projects", events: [{ id: "mention", label: "Mentions" }, { id: "assigned", label: "Assigned to you" }, { id: "comment", label: "Comments on your tasks" }] },
            { title: "Security", events: [{ id: "signin", label: "New sign-in", description: "Always emailed, so you can act on one you don't recognise.", locked: ["email"] }, { id: "apikey", label: "API key created" }] },
          ]}
        />
      </section>

      <section className="ns-section" aria-label="Where they go">
        <SectionHeader title="Where they go" description="The inbox, channel and devices behind each column." headingLevel={2} />
        <Row label="Email" help="Your account address.">
          <p className="ns-value">
            meera@neevstudio.in <a href="../account/">Change</a>
          </p>
        </Row>
        <Row label="Slack" help="Connected to the Neev Studio workspace in Integrations." htmlFor="ns-slack">
          <Select id="ns-slack" defaultValue="alerts">
            <option value="alerts">#studio-alerts</option>
            <option value="general">#general</option>
            <option value="dm">Direct message to you</option>
          </Select>
        </Row>
        <Row label="Push" help="This browser and the Neev app on your phone.">
          <p className="ns-value">2 devices</p>
        </Row>
      </section>

      <section className="ns-section" aria-label="Delivery">
        <SectionHeader title="Delivery" description="When and how notifications arrive." headingLevel={2} />
        <Row label="Summary email" help={digest === "off" ? "No summary. Each update arrives on its own." : digest === "daily" ? "One email each morning with the day's updates." : "One email on the day you pick."}>
          <SegmentedControl label="Summary email" value={digest} onValueChange={setDigest} options={[{ value: "off", label: "Off" }, { value: "daily", label: "Daily" }, { value: "weekly", label: "Weekly" }]} />
        </Row>
        {digest === "weekly" && (
          <Row label="Summary day" help="Sent at 8 am in your time zone." htmlFor="ns-day">
            <Select id="ns-day" defaultValue="mon">
              {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map((d) => (
                <option key={d} value={d.slice(0, 3).toLowerCase()}>
                  {d}
                </option>
              ))}
            </Select>
          </Row>
        )}
        <Row label="Quiet hours" help="Push and Slack wait until morning. Email still arrives.">
          <div className="ns-stack">
            <Switch label="Pause at night" checked={quiet} onCheckedChange={setQuiet} />
            {quiet && (
              <div className="ns-times">
                <Select size="sm" aria-label="Quiet from" defaultValue="22">
                  {[20, 21, 22, 23].map((h) => (
                    <option key={h} value={h}>{`${h - 12}:00 pm`}</option>
                  ))}
                </Select>
                <span>to</span>
                <Select size="sm" aria-label="Quiet until" defaultValue="8">
                  {[6, 7, 8, 9].map((h) => (
                    <option key={h} value={h}>{`${h}:00 am`}</option>
                  ))}
                </Select>
              </div>
            )}
          </div>
        </Row>
        <Row label="On this computer" help="Shows alerts while Neev is open.">
          <Switch label="Desktop notifications" checked={desktop} onCheckedChange={setDesktop} />
        </Row>
        <Row label="Sound" htmlFor="ns-sound">
          <Select id="ns-sound" defaultValue="chime">
            {["Chime", "Pop", "Glass", "Ping", "None"].map((s) => (
              <option key={s} value={s.toLowerCase()}>
                {s}
              </option>
            ))}
          </Select>
        </Row>
      </section>
    </AppShell>
  );
}
