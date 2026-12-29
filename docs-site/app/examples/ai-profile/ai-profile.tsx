"use client";

// Example AI profile: what the assistant remembers, and the controls to change it.
// Memories are made up and nothing is stored.
import { useState } from "react";
import {
  NeevCharacter,
  Button,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  Field,
  Label,
  RelativeTime,
  SearchField,
  SectionHeader,
  SegmentedControl,
  Switch,
  Textarea,
  UsageLimit,
  toast,
  useDone,
  useConfirm,
} from "@amanthakur/neev";
import { AppShell } from "../_shell/app-shell";
import "./ai-profile.css";

type Memory = { id: string; text: string; source: string; saved: number; kind: "Preference" | "Fact" | "Work" };
const H = 3_600_000;
const now = Date.now();
const FIRST: Memory[] = [
  { id: "1", text: "Writes product descriptions in British English, without exclamation marks.", source: "Chat about the quilt listing", saved: now - 2 * H, kind: "Preference" },
  { id: "2", text: "Ships from Jaipur; Mumbai orders go with Delhivery, the rest with Blue Dart.", source: "Chat about late orders", saved: now - 26 * H, kind: "Work" },
  { id: "3", text: "Wholesale buyers get 30 days to pay; retail is paid upfront.", source: "You told Neev to remember this", saved: now - 4 * 24 * H, kind: "Fact" },
  { id: "4", text: "Prefers totals in lakh and crore, not millions.", source: "Chat about the December report", saved: now - 9 * 24 * H, kind: "Preference" },
  { id: "5", text: "Meera owns dyes and wholesale; Kabir owns the website.", source: "Chat about who to assign", saved: now - 15 * 24 * H, kind: "Work" },
];

export function AiProfile() {
  const [memories, setMemories] = useState(FIRST);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [useMemory, setUseMemory] = useState(true);
  const [saved, markSaved] = useDone();
  const [pastChats, setPastChats] = useState(true);
  const [tone, setTone] = useState("plain");
  const [confirm, dialog] = useConfirm();

  const shown = memories.filter((m) => `${m.text} ${m.kind}`.toLowerCase().includes(query.trim().toLowerCase()));

  const forget = async (m: Memory) => {
    const ok = await confirm({ title: "Forget this?", description: `“${m.text}” Neev won’t use it in new chats. Chats where it was already used don’t change.`, confirmLabel: "Forget it", tone: "danger" });
    if (!ok) return;
    setMemories((all) => all.filter((x) => x.id !== m.id));
    toast("Forgotten");
  };
  const forgetAll = async () => {
    const ok = await confirm({ title: `Forget all ${memories.length} memories?`, description: "Neev starts fresh in new chats. This can’t be undone.", confirmLabel: `Forget ${memories.length} memories`, tone: "danger" });
    if (!ok) return;
    setMemories([]);
    toast("All memories forgotten");
  };
  const save = (id: string) => {
    if (!draft.trim()) return toast("A memory can’t be empty. Forget it instead.");
    setMemories((all) => all.map((m) => (m.id === id ? { ...m, text: draft.trim(), saved: Date.now(), source: "Edited by you" } : m)));
    setEditing(null);
    toast("Memory updated");
  };

  return (
    <AppShell page="ai-profile" title="Memory">
      <div className="aip">
        <div className="aip__main">
          <SectionHeader
            title="What Neev remembers"
            description={useMemory ? `${memories.length} things Neev picked up from your chats, or that you asked it to keep.` : "Memory is off. Neev keeps these but won’t use them."}
            actions={
              memories.length > 0 && (
                <Button variant="ghost" onClick={forgetAll}>
                  Forget all
                </Button>
              )
            }
          />
          {memories.length > 0 && <SearchField value={query} onChange={setQuery} label="Search memories" placeholder="Search memories" />}
          {memories.length === 0 ? (
            <EmptyState art={<NeevCharacter kind="round" mood="asleep" size={88} />} title="Nothing remembered yet" description="Tell Neev “remember that…” in a chat, and it shows up here." action={<Button href="../ai-chat/">Open a chat</Button>} />
          ) : shown.length === 0 ? (
            <p className="aip__none">No memory mentions “{query}”.</p>
          ) : (
            <ul className="aip__list" data-off={useMemory ? undefined : ""}>
              {shown.map((m) => (
                <li key={m.id} className="aip__memory">
                  {editing === m.id ? (
                    <form
                      className="aip__edit"
                      onSubmit={(e) => {
                        e.preventDefault();
                        save(m.id);
                      }}
                    >
                      <Label htmlFor={`edit-${m.id}`}>Edit memory</Label>
                      <Textarea id={`edit-${m.id}`} rows={2} value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus />
                      <div className="aip__edit-actions">
                        <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>
                          Cancel
                        </Button>
                        <Button size="sm" variant="primary" type="submit">
                          Save
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <p className="aip__text">{m.text}</p>
                      <p className="aip__meta">
                        <span>{m.kind}</span>
                        <span>{m.source}</span>
                        <RelativeTime date={m.saved} switchAfterDays={7} />
                      </p>
                      <div className="aip__actions">
                        <Button
                          size="icon-sm"
                          variant="ghost"
                          icon="pen"
                          aria-label={`Edit: ${m.text}`}
                          onClick={() => {
                            setEditing(m.id);
                            setDraft(m.text);
                          }}
                        />
                        <Button size="icon-sm" variant="ghost" icon="trash" aria-label={`Forget: ${m.text}`} onClick={() => forget(m)} />
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <aside className="aip__side">
          <Card plain>
            <CardHeader level={2} title="How Neev uses memory" />
            <CardBody className="aip__switches">
              <div className="aip__switch">
                <Switch label="Use memories in new chats" checked={useMemory} onCheckedChange={setUseMemory} aria-describedby="mem-help" />
                <p id="mem-help">Neev reads your memories before it answers.</p>
              </div>
              <div className="aip__switch">
                <Switch label="Learn from past chats" checked={pastChats} onCheckedChange={setPastChats} aria-describedby="past-help" />
                <p id="past-help">Neev suggests new memories from what you discuss. Each one shows up here.</p>
              </div>
            </CardBody>
          </Card>
          <Card plain>
            <CardHeader level={2} title="How Neev answers" />
            <CardBody className="aip__switches">
              <div className="aip__field">
                <span className="aip__label" aria-hidden="true">
                  Tone
                </span>
                <SegmentedControl
                  label="Tone"
                  fullWidth
                  value={tone}
                  onValueChange={setTone}
                  options={[
                    { value: "plain", label: "Plain" },
                    { value: "warm", label: "Warm" },
                    { value: "brief", label: "Brief" },
                  ]}
                />
              </div>
              <Field label="Instructions for every chat" description="Up to 500 characters.">
                <Textarea rows={4} maxLength={500} defaultValue="Answer with numbers first. Say when you’re not sure. Never send a message to a customer without asking me." />
              </Field>
              <Button variant="primary" done={saved && "Saved"} onClick={markSaved}>
                Save instructions
              </Button>
            </CardBody>
          </Card>
          <Card plain>
            <CardHeader level={2} title="Your data" />
            <CardBody className="aip__switches">
              <UsageLimit label="Memories" used={memories.length} limit={50} appearance="inline" />
              <Button onClick={() => toast("Your memories are being prepared. You’ll get an email.")}>
                Download my memories
              </Button>
            </CardBody>
          </Card>
        </aside>
      </div>
      {dialog}
    </AppShell>
  );
}
