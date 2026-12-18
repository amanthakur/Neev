"use client";

// Example multi-agent chat. A crew of agents, each with its own face and voice, works in group
// and one-to-one chats. Conversations and agent edits are kept in this browser. Every reply is
// scripted with timers; connect your own agents where `runGroup` and `runDirect` are.
import { useEffect, useRef, useState } from "react";
import {
  AgentAvatar,
  AgentAvatarGroup,
  AgentCreator,
  AgentLimitsCard,
  AgentProgress,
  AgentTaskList,
  AgentThinking,
  Button,
  ChatComposer,
  ContextMenu,
  Drawer,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Input,
  Message,
  SearchField,
  Select,
  ThemeToggle,
  toast,
  type AgentProfile,
  type AgentProgressStep,
  type AgentTask,
  type ChatMessage,
} from "neev";
import "./multi-agent.css";

const base = { language: "auto", voice: "system", speed: 1, notify: true };
const ROSTER: Record<string, AgentProfile> = {
  research: { ...base, name: "Ira", label: "Researcher", description: "Finds facts and numbers in orders, reviews and the web.", shape: "pebble", expression: "curious", color: "sky" },
  writer: { ...base, name: "Kavi", label: "Writer", description: "Drafts newsletters, product copy and replies.", shape: "petal", expression: "happy", color: "rose" },
  review: { ...base, name: "Tara", label: "Reviewer", description: "Checks facts, tone and spelling before anything goes out.", shape: "gem", expression: "focused", color: "jade" },
  analyst: { ...base, name: "Mehul", label: "Analyst", description: "Works out prices, margins and forecasts.", shape: "square", expression: "calm", color: "indigo" },
  translator: { ...base, name: "Noor", label: "Translator", description: "Translates between English, Hindi and Marathi.", shape: "cloud", expression: "calm", color: "amber" },
  designer: { ...base, name: "Zia", label: "Designer", description: "Suggests layouts, photos and colours for campaigns.", shape: "bloom", expression: "surprised", color: "slate" },
};
type AgentId = keyof typeof ROSTER;

type Turn = ChatMessage & { agent?: AgentId };
type Convo = { id: string; title: string; pinned?: boolean; members: AgentId[]; turns: Turn[]; updated: number };
type Run = { busy: AgentId | null; status?: string; tasks: AgentTask[]; steps: AgentProgressStep[] };

const SEED: Convo[] = [
  { id: "newsletter", title: "Year-end newsletter", pinned: true, members: ["research", "writer", "review"], turns: [], updated: 3 },
  {
    id: "pricing",
    title: "Prices for the spring range",
    members: ["analyst"],
    updated: 2,
    turns: [
      { id: "p1", role: "user", content: "What should the new block-printed stoles cost?" },
      { id: "p2", role: "assistant", agent: "analyst", status: "done", content: "Price them at **₹1,450**. Materials and printing come to ₹610, so that keeps the same 58% margin as the cotton stoles, and it sits just under the ₹1,500 most buyers filter by." },
    ],
  },
  {
    id: "care",
    title: "Care cards in Hindi",
    members: ["translator"],
    updated: 1,
    turns: [
      { id: "c1", role: "user", content: "Translate “Wash cold, dry in shade” for the care card." },
      { id: "c2", role: "assistant", agent: "translator", status: "done", content: "**ठंडे पानी में धोएँ, छाँव में सुखाएँ।** Short enough for the card, and it reads naturally." },
    ],
  },
];
const KEY = "neev-example-multi-agent";
const load = (): { convos: Convo[]; roster: Record<string, AgentProfile> } | null => {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const tasks = (a: AgentTask["status"], b: AgentTask["status"], c: AgentTask["status"], r: Record<string, AgentProfile>): AgentTask[] => [
  { id: "t1", label: "Collect what sold best this year", status: a, owner: r.research.name },
  { id: "t2", label: "Draft the newsletter", status: b, owner: r.writer.name },
  { id: "t3", label: "Check facts and tone", status: c, owner: r.review.name },
];
const steps = (a: AgentProgressStep["status"], b: AgentProgressStep["status"], c: AgentProgressStep["status"]): AgentProgressStep[] => [
  { id: "s1", label: "Research", status: a, detail: a === "done" ? "Top 3 products found" : undefined },
  { id: "s2", label: "Write", status: b, detail: b === "done" ? "310 words" : undefined },
  { id: "s3", label: "Review", status: c, detail: c === "done" ? "2 fixes made" : undefined },
];
const IDLE: Run = { busy: null, tasks: [], steps: [] };

export function MultiAgent() {
  const [convos, setConvos] = useState<Convo[]>(SEED);
  const [roster, setRoster] = useState(ROSTER);
  const [currentId, setCurrentId] = useState("newsletter");
  const [run, setRun] = useState<Run>(IDLE);
  const [started, setStarted] = useState(0);
  const [query, setQuery] = useState("");
  const [renaming, setRenaming] = useState<string | null>(null);
  const [editing, setEditing] = useState<AgentId | null>(null);
  const [loaded, setLoaded] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const end = useRef<HTMLDivElement>(null);

  // Keep conversations and agent edits in this browser.
  useEffect(() => {
    const saved = load();
    if (saved) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setConvos(saved.convos.map((c) => ({ ...c, turns: c.turns.map((t) => (t.status === "streaming" ? { ...t, status: "stopped" } : t)) })));
      setRoster({ ...ROSTER, ...saved.roster });
    }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({ convos, roster }));
    } catch {
      // Private mode or full storage: keep working without saving.
    }
  }, [convos, roster, loaded]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const convo = convos.find((c) => c.id === currentId) ?? convos[0];
  useEffect(() => {
    end.current?.scrollIntoView?.({ block: "end", behavior: "smooth" });
  }, [convo?.turns.length, run.busy]);

  const update = (id: string, fn: (c: Convo) => Convo) => setConvos((all) => all.map((c) => (c.id === id ? { ...fn(c), updated: Date.now() } : c)));
  const say = (id: string, turn: Turn) => update(id, (c) => ({ ...c, turns: [...c.turns.filter((t) => t.id !== turn.id), turn] }));
  const later = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));

  const stop = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setRun((r) => ({ ...r, busy: null, status: undefined, steps: r.steps.map((s) => (s.status === "running" ? { ...s, status: "skipped", detail: "Stopped" } : s)) }));
    setConvos((all) => all.map((c) => ({ ...c, turns: c.turns.map((t) => (t.status === "streaming" ? { ...t, status: "stopped" } : t)) })));
  };

  const runGroup = (id: string) => {
    const r = roster;
    const turn = (agent: AgentId, n: string, content: string, status: Turn["status"]): Turn => ({ id: `${n}-${id}-${started}`, role: "assistant", agent, status, content });
    setRun({ busy: "research", status: `${r.research.name} is reading this year’s orders`, tasks: tasks("doing", "todo", "todo", r), steps: steps("running", "pending", "pending") });
    say(id, turn("research", "r", "", "streaming"));
    later(1800, () => {
      say(id, turn("research", "r", `Best sellers this year: **indigo dabu bedsheets** (1,140 sold), **kantha quilts** (620) and **Sanganeri table runners** (580). Over to ${r.writer.name}.`, "done"));
      setRun({ busy: "writer", status: `${r.writer.name} is drafting the newsletter`, tasks: tasks("done", "doing", "todo", r), steps: steps("done", "running", "pending") });
      say(id, turn("writer", "w", "", "streaming"));
    });
    later(4000, () => {
      say(id, turn("writer", "w", "**Subject: The three things you loved most this year**\n\nThis year you chose indigo. Our dabu bedsheets sold out four times, kantha quilts kept the winter warm, and Sanganeri runners set more tables than ever.", "done"));
      setRun({ busy: "review", status: `${r.review.name} is checking facts and tone`, tasks: tasks("done", "done", "doing", r), steps: steps("done", "done", "running") });
      say(id, turn("review", "v", "", "streaming"));
    });
    later(5800, () => {
      say(id, turn("review", "v", "One fix: the bedsheets sold out **three** times, not four. Everything else checks out. Ready to send.", "done"));
      setRun((x) => ({ ...x, busy: null, status: undefined, tasks: tasks("done", "done", "done", r), steps: steps("done", "done", "done") }));
    });
  };

  const runDirect = (id: string, agent: AgentId, ask: string) => {
    const n = `d-${Date.now()}`;
    setRun({ busy: agent, status: `${roster[agent].name} is working on it`, tasks: [], steps: [] });
    say(id, { id: n, role: "assistant", agent, status: "streaming", content: "" });
    later(1600, () => {
      say(id, { id: n, role: "assistant", agent, status: "done", content: `On it. Here’s my take on “${ask.slice(0, 60)}”: in this example I reply with a fixed answer, so connect a real agent to get a real one.` });
      setRun(IDLE);
    });
  };

  const send = (text: string) => {
    if (!convo || run.busy) return;
    const ask = text.trim() || "Write our year-end newsletter";
    stop();
    setStarted(Date.now());
    say(convo.id, { id: `u-${Date.now()}`, role: "user", content: ask });
    if (convo.members.length > 1) runGroup(convo.id);
    else runDirect(convo.id, convo.members[0], ask);
  };

  const newChat = (members: AgentId[]) => {
    const id = `c-${Date.now()}`;
    setConvos((all) => [{ id, title: members.length > 1 ? "New group chat" : `Chat with ${roster[members[0]].name}`, members, turns: [], updated: Date.now() }, ...all]);
    setCurrentId(id);
    setRun(IDLE);
  };
  const remove = (id: string) => {
    const gone = convos.find((c) => c.id === id);
    setConvos((all) => all.filter((c) => c.id !== id));
    if (id === currentId) setCurrentId(convos.find((c) => c.id !== id)?.id ?? "");
    if (gone) toast("Chat deleted", { action: { label: "Undo", onClick: () => setConvos((all) => [gone, ...all]) } });
  };

  const shown = convos
    .filter((c) => `${c.title} ${c.members.map((m) => roster[m].name).join(" ")}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.updated - a.updated);
  const working = run.busy !== null;
  const avatarOf = (id: AgentId, size: "sm" | "md" = "sm") => <AgentAvatar {...roster[id]} size={size} state={run.busy === id ? "thinking" : "idle"} decorative />;

  return (
    <div className="ma">
      <aside className="ma__side" aria-label="Chats">
        <div className="ma__brand">
          <span className="ma__logo" aria-hidden="true">
            n
          </span>
          <strong>Studio crew</strong>
          <DropdownMenu>
            <DropdownMenuTrigger size="icon-sm" variant="ghost" icon="plus" aria-label="New chat" />
            <DropdownMenuContent label="New chat" align="end">
              <DropdownMenuItem icon="users" onSelect={() => newChat(["research", "writer", "review"])}>
                Group chat with the newsletter crew
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {(Object.keys(roster) as AgentId[]).map((a) => (
                <DropdownMenuItem key={a} onSelect={() => newChat([a])}>
                  {roster[a].name}, {roster[a].label.toLowerCase()}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <SearchField value={query} onChange={setQuery} label="Search chats" placeholder="Search chats" size="sm" />
        <ul className="ma__convos">
          {shown.map((c) => (
            <li key={c.id}>
              {renaming === c.id ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setRenaming(null);
                  }}
                >
                  <Input size="sm" autoFocus aria-label="Chat name" value={c.title} onChange={(e) => update(c.id, (x) => ({ ...x, title: e.target.value }))} onBlur={() => setRenaming(null)} />
                </form>
              ) : (
                <ContextMenu
                  label={`Actions for ${c.title}`}
                  items={[
                    { label: c.pinned ? "Unpin" : "Pin to top", icon: "star", onSelect: () => update(c.id, (x) => ({ ...x, pinned: !x.pinned })) },
                    { label: "Rename", icon: "pen", onSelect: () => setRenaming(c.id) },
                    "separator",
                    { label: "Delete", icon: "trash", danger: true, onSelect: () => remove(c.id) },
                  ]}
                >
                  <button type="button" className="ma__convo" aria-current={c.id === convo?.id ? "true" : undefined} onClick={() => (setCurrentId(c.id), setRun(IDLE))}>
                    <AgentAvatarGroup agents={c.members.map((m) => roster[m])} size="xs" max={3} />
                    <span className="ma__convo-title">{c.title}</span>
                    {c.pinned && <span className="nv-sr-only">, pinned</span>}
                  </button>
                </ContextMenu>
              )}
            </li>
          ))}
        </ul>
        <p className="ma__hint">Right-click a chat, or press Shift+F10, to pin, rename or delete it.</p>
        <div className="ma__theme">
          <ThemeToggle />
        </div>
      </aside>

      {convo ? (
        <main className="ma__main">
          <header className="ma__head">
            <AgentAvatarGroup agents={convo.members.map((m) => ({ ...roster[m], state: run.busy === m ? "thinking" : "idle" }))} size="sm" />
            <div className="ma__phone-pick">
              <Select size="sm" aria-label="Chat" value={convo.id} onChange={(e) => (setCurrentId(e.target.value), setRun(IDLE))}>
                {shown.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </Select>
            </div>
            <div className="ma__head-text">
              <h1>{convo.title}</h1>
              <p>{convo.members.map((m) => `${roster[m].name} (${roster[m].label.toLowerCase()})`).join(", ")}</p>
            </div>
            <Button size="sm" icon="pen" onClick={() => setEditing(convo.members[0])}>
              Edit agents
            </Button>
          </header>
          <div className="ma__thread" role="log" aria-label="Conversation" aria-live="off">
            {convo.turns.length === 0 ? (
              <div className="ma__empty">
                <AgentAvatarGroup agents={convo.members.map((m) => roster[m])} size="md" />
                <p>{convo.members.length > 1 ? "Ask the crew for something. In this example they always write the year-end newsletter." : `Ask ${roster[convo.members[0]].name} anything.`}</p>
              </div>
            ) : (
              convo.turns.map((t) => <Message key={t.id} message={t} assistantName={t.agent ? roster[t.agent].name : "Assistant"} avatar={t.agent ? avatarOf(t.agent) : undefined} />)
            )}
            <div ref={end} />
          </div>
          <div className="ma__composer">
            {working && (
              <div className="ma__working">
                {avatarOf(run.busy!)}
                <AgentThinking label={run.status} variant="orbit" startedAt={started} />
                <Button size="sm" variant="ghost" icon="stop" onClick={stop}>
                  Stop
                </Button>
              </div>
            )}
            <ChatComposer onSend={send} busy={working} onStop={stop} placeholder={convo.members.length > 1 ? "Ask the crew" : `Message ${roster[convo.members[0]].name}`} disclaimer="Agents can make mistakes. Check their work before you send it." />
          </div>
        </main>
      ) : (
        <main className="ma__main ma__empty">
          <p>No chats. Start one with the + button.</p>
        </main>
      )}

      <aside className="ma__run" aria-label="Run">
        {run.steps.length > 0 && <AgentProgress title="Newsletter run" steps={run.steps} startedAt={working ? started : undefined} onStop={stop} collapsible />}
        {run.tasks.length > 0 && <AgentTaskList tasks={run.tasks} />}
        <AgentLimitsCard
          context={{ max: 200_000, segments: [{ label: "Messages", tokens: 8_000 + (convo?.turns.length ?? 0) * 1_400 }, { label: "Agent briefs", tokens: 4_200 * (convo?.members.length ?? 1) }, { label: "Tools", tokens: 6_100 }, { label: "Order data", tokens: 22_000, deferred: true }] }}
          plan="Studio"
          limits={[{ label: "Daily agent runs", used: 0.42, resets: "at midnight" }]}
        />
      </aside>

      <Drawer open={editing !== null} onOpenChange={(o) => !o && setEditing(null)} title="Edit agents" description="Changes apply to every chat with this agent." size="md">
        {editing && convo && (
          <div className="ma__editor">
            {convo.members.length > 1 && (
              <div className="ma__pills" role="group" aria-label="Agent to edit">
                {convo.members.map((m) => (
                  <button key={m} type="button" aria-pressed={m === editing} onClick={() => setEditing(m)}>
                    <AgentAvatar {...roster[m]} size="xs" decorative />
                    {roster[m].name}
                  </button>
                ))}
              </div>
            )}
            <AgentCreator bare title={`Edit ${roster[editing].name}`} agent={roster[editing]} onChange={(a) => setRoster((r) => ({ ...r, [editing]: a }))} />
          </div>
        )}
      </Drawer>
    </div>
  );
}
