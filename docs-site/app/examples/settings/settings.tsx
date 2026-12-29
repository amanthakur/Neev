"use client";

// Example settings page. Rows put the label and its help on the left and the control on the right,
// then stack on phones. Copy this folder into your app to start from it.
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  Avatar,
  Button,
  Divider,
  FileUploader,
  Input,
  PageHeader,
  Radio,
  RadioGroup,
  SectionHeader,
  Select,
  Switch,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTrigger,
  Textarea,
  ThemeToggle,
  Toaster,
  toast,
  useDone,
  type UploadItem,
} from "@amanthakur/neev";
import "./settings.css";

function Row({ label, help, htmlFor, children }: { label: string; help?: string; htmlFor?: string; children: ReactNode }) {
  return (
    <div className="set-row">
      <div className="set-row__label">
        {htmlFor ? <label htmlFor={htmlFor}>{label}</label> : <span>{label}</span>}
        {help && <p>{help}</p>}
      </div>
      <div className="set-row__control">{children}</div>
    </div>
  );
}

function Profile() {
  const [files, setFiles] = useState<UploadItem[]>([{ id: "f0", name: "meera-portrait.jpg", size: 482_000, status: "done" }]);
  const [saved, markSaved] = useDone();
  const next = useRef(1);
  const add = (list: File[]) => {
    const added = list.map((f) => ({ id: `f${next.current++}`, name: f.name, size: f.size, progress: 0.2, status: "uploading" as const }));
    setFiles((all) => [...all, ...added]);
    setTimeout(() => setFiles((all) => all.map((x) => (added.some((a) => a.id === x.id) ? { ...x, status: "done", progress: 1 } : x))), 1400);
  };
  const save = (e: FormEvent) => {
    e.preventDefault();
    markSaved();
  };
  return (
    <form onSubmit={save} className="set-form">
      <SectionHeader
        title="Profile"
        description="Your name and photo appear on receipts and in replies to customers."
        actions={
          <>
            <Button type="reset">Cancel</Button>
            <Button type="submit" variant="primary" done={saved && "Saved"}>Save changes</Button>
          </>
        }
      />
      <Row label="Name" htmlFor="first">
        <div className="set-pair">
          <Input id="first" defaultValue="Meera" aria-label="First name" autoComplete="given-name" />
          <Input defaultValue="Iyer" aria-label="Last name" autoComplete="family-name" />
        </div>
      </Row>
      <Row label="Email" help="Order alerts go here." htmlFor="email">
        <Input id="email" type="email" icon="mail" defaultValue="meera@neevstudio.in" autoComplete="email" />
      </Row>
      <Row label="Photo" help="Square, at least 400 px wide.">
        <div className="set-photo">
          <Avatar name="Meera Iyer" size="xl" />
          <FileUploader label="Upload a photo" files={files} onAdd={add} onRemove={(id) => setFiles((all) => all.filter((f) => f.id !== id))} accept="image/png,image/jpeg" maxSize={2_000_000} multiple={false} hint="PNG or JPG, up to 2 MB" />
        </div>
      </Row>
      <Row label="Role" htmlFor="role">
        <Select id="role" defaultValue="owner">
          <option value="owner">Owner</option>
          <option value="manager">Studio manager</option>
          <option value="packer">Packer</option>
        </Select>
      </Row>
      <Row label="About you" help="Shown on the studio page. 200 characters." htmlFor="bio">
        <Textarea id="bio" rows={3} maxLength={200} defaultValue="Third-generation block printer. I look after dyes and the wholesale orders." />
      </Row>
      <div className="set-actions">
        <Button type="reset">Cancel</Button>
        <Button type="submit" variant="primary" done={saved && "Saved"}>Save changes</Button>
      </div>
    </form>
  );
}

function Notifications() {
  return (
    <div className="set-form">
      <SectionHeader title="Notifications" description="Choose what reaches you, and how often." />
      <Row label="New orders" help="When a customer pays.">
        <div className="set-switches">
          <Switch label="Email" defaultChecked />
          <Switch label="Push" defaultChecked />
        </div>
      </Row>
      <Row label="Low stock" help="When an item has fewer than a week of sales left.">
        <div className="set-switches">
          <Switch label="Email" defaultChecked />
          <Switch label="Push" />
        </div>
      </Row>
      <Row label="Summary email">
        <RadioGroup label="Summary email" hideLabel name="digest" defaultValue="weekly">
          <Radio value="daily" label="Every morning" description="Yesterday’s orders, refunds and stock." />
          <Radio value="weekly" label="Every Monday" description="The week in one email." />
          <Radio value="never" label="Never" />
        </RadioGroup>
      </Row>
      <Row label="Theme" help="Follows your device until you pick one.">
        <ThemeToggle />
      </Row>
      <Divider>Danger zone</Divider>
      <Row label="Close the studio account" help="Orders and customers are deleted after 30 days. You can reopen it until then.">
        <Button variant="danger" onClick={() => toast("Nothing was closed. This is an example.")}>Close account</Button>
      </Row>
    </div>
  );
}

export function Settings() {
  return (
    <main className="set">
      <PageHeader
        title="Settings"
        description="Manage your profile and how Neev keeps you posted."
      />
      <Tabs defaultValue="profile" variant="line">
        <TabsList aria-label="Settings sections">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
        </TabsList>
        <TabsPanel value="profile">
          <Profile />
        </TabsPanel>
        <TabsPanel value="notifications">
          <Notifications />
        </TabsPanel>
      </Tabs>
      <Toaster />
    </main>
  );
}
