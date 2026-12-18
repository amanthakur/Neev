"use client";

// Example workspace settings: company, team and notification settings on tabs, and the same
// settings in a SettingsModal for apps that keep settings out of the page. Nothing is saved.
import { useState, type ReactNode } from "react";
import {
  Button,
  Checkbox,
  FileUploader,
  Input,
  SectionHeader,
  Select,
  SettingsModal,
  SocialButton,
  Switch,
  Table,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTrigger,
  Textarea,
  toast,
  type UploadItem,
} from "neev";
import { AppShell } from "../_shell/app-shell";
import "./workspace-settings.css";

function Row({ label, help, htmlFor, children }: { label: string; help?: string; htmlFor?: string; children: ReactNode }) {
  return (
    <div className="ws-row">
      <div className="ws-row__label">
        {htmlFor ? <label htmlFor={htmlFor}>{label}</label> : <span>{label}</span>}
        {help && <p>{help}</p>}
      </div>
      <div className="ws-row__control">{children}</div>
    </div>
  );
}

function Company({ prefix = "", bare }: { prefix?: string; bare?: boolean }) {
  const [logo, setLogo] = useState<UploadItem[]>([{ id: "logo", name: "neev-logo.svg", size: 6_200, status: "done" }]);
  return (
    <form
      className="ws-form"
      onSubmit={(e) => {
        e.preventDefault();
        toast.success("Company details saved");
      }}
    >
      {bare ? <p className="ws-lead">Shown on invoices, receipts and emails to customers.</p> : <SectionHeader title="Company" description="Shown on invoices, receipts and emails to customers." actions={<Button type="submit" variant="primary">Save changes</Button>} />}
      <Row label="Legal name" htmlFor={`${prefix}legal`}>
        <Input id={`${prefix}legal`} defaultValue="Neev Handblock Studio LLP" />
      </Row>
      <Row label="GSTIN" help="15 characters, on every invoice." htmlFor={`${prefix}gst`}>
        <Input id={`${prefix}gst`} defaultValue="08ABCDE1234F1Z5" maxLength={15} />
      </Row>
      <Row label="Logo" help="SVG or PNG, square.">
        <FileUploader label="Upload a logo" files={logo} multiple={false} accept="image/svg+xml,image/png" hint="SVG or PNG, up to 1 MB" maxSize={1_000_000} onAdd={(f) => setLogo([{ id: "logo", name: f[0].name, size: f[0].size, status: "done" }])} onRemove={() => setLogo([])} />
      </Row>
      <Row label="Address" htmlFor={`${prefix}addr`}>
        <Textarea id={`${prefix}addr`} rows={3} defaultValue={"Plot 14, Sanganer Industrial Area\nJaipur, Rajasthan 302029"} />
      </Row>
      <Row label="Time zone" help="Reports and reminders follow it." htmlFor={`${prefix}tz`}>
        <Select id={`${prefix}tz`} defaultValue="Asia/Kolkata">
          <option value="Asia/Kolkata">India (GMT+5:30)</option>
          <option value="Asia/Dubai">Dubai (GMT+4)</option>
          <option value="Europe/London">London (GMT+0)</option>
        </Select>
      </Row>
      {bare && (
        <div className="ws-save">
          <Button type="submit" variant="primary">
            Save changes
          </Button>
        </div>
      )}
    </form>
  );
}

function Team({ prefix = "", bare }: { prefix?: string; bare?: boolean }) {
  return (
    <div className="ws-form">
      {bare ? <p className="ws-lead">How people join and what they can do at first.</p> : <SectionHeader title="Team" description="How people join and what they can do at first." />}
      <Row label="New people join as" htmlFor={`${prefix}role`}>
        <Select id={`${prefix}role`} defaultValue="member">
          <option value="viewer">Viewer: can see orders and reports</option>
          <option value="member">Member: can also change orders and stock</option>
          <option value="admin">Admin: can also change billing and people</option>
        </Select>
      </Row>
      <Row label="Who can invite" help="Owners can always invite.">
        <div className="ws-stack">
          <Switch label="Admins" defaultChecked />
          <Switch label="Members" />
        </div>
      </Row>
      <Row label="Sign-in" help="Add your company's sign-in so people don't need a separate password. Use the provider's own logo.">
        <div className="ws-stack ws-narrow">
          <SocialButton provider="your company account" action="Set up sign-in with" onClick={() => toast("Opens your identity provider’s setup. Nothing changed.")} />
        </div>
      </Row>
      <Row label="Ask Neev for the team" help="Members can use the assistant on shared orders and reports.">
        <Switch label="Allow" defaultChecked />
      </Row>
    </div>
  );
}

const EVENTS = [
  { id: "order", label: "New order", help: "When a customer pays" },
  { id: "stock", label: "Low stock", help: "Less than a week of sales left" },
  { id: "invoice", label: "Invoice overdue", help: "A wholesale buyer is late" },
  { id: "ai", label: "Ask Neev finished a task", help: "Long tasks you started" },
];
const CHANNELS = ["Email", "Push", "WhatsApp"] as const;

function Notifications({ bare }: { bare?: boolean }) {
  const [on, setOn] = useState<Record<string, boolean>>({ "order-Push": true, "order-Email": true, "stock-Email": true, "invoice-Email": true, "invoice-WhatsApp": true, "ai-Push": true });
  return (
    <div className="ws-form">
      {bare ? <p className="ws-lead">Pick where each kind of update reaches you.</p> : <SectionHeader title="Notifications" description="Pick where each kind of update reaches you." actions={<Button variant="primary" onClick={() => toast.success("Notification settings saved")}>Save changes</Button>} />}
      <Table label="Notification channels">
        <thead>
          <tr>
            <th scope="col">Update</th>
            {CHANNELS.map((c) => (
              <th key={c} scope="col" className="ws-center">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {EVENTS.map((e) => (
            <tr key={e.id}>
              <th scope="row" className="ws-event">
                {e.label}
                <span>{e.help}</span>
              </th>
              {CHANNELS.map((c) => (
                <td key={c} className="ws-center">
                  <Checkbox aria-label={`${e.label} by ${c}`} checked={!!on[`${e.id}-${c}`]} onChange={(ev) => setOn((all) => ({ ...all, [`${e.id}-${c}`]: ev.target.checked }))} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </Table>
      <Row label="Quiet hours" help="Push and WhatsApp wait until morning. Email still arrives.">
        <Switch label="10 pm to 8 am" defaultChecked />
      </Row>
      {bare && (
        <div className="ws-save">
          <Button variant="primary" onClick={() => toast.success("Notification settings saved")}>
            Save changes
          </Button>
        </div>
      )}
    </div>
  );
}

export function WorkspaceSettings() {
  const [modal, setModal] = useState(false);
  return (
    <AppShell page="workspace" title="Workspace settings" description="Neev Handblock Studio" actions={<Button icon="settings" onClick={() => setModal(true)}>Open as a modal</Button>}>
      <Tabs defaultValue="company" variant="line">
        <TabsList aria-label="Settings sections">
          <TabsTrigger value="company">Company</TabsTrigger>
          <TabsTrigger value="team">Team</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
        </TabsList>
        <TabsPanel value="company">
          <Company />
        </TabsPanel>
        <TabsPanel value="team">
          <Team />
        </TabsPanel>
        <TabsPanel value="notifications">
          <Notifications />
        </TabsPanel>
      </Tabs>
      <SettingsModal
        open={modal}
        onOpenChange={setModal}
        sections={[
          { id: "company", label: "Company", icon: "home", content: <Company prefix="m-" bare /> },
          { id: "team", label: "Team", icon: "users", content: <Team prefix="m-" bare /> },
          { id: "notifications", label: "Notifications", icon: "bell", content: <Notifications bare /> },
        ]}
      />
    </AppShell>
  );
}
