"use client";

// An assistant's home page. It starts from what is already going on: files, the last call, two
// things worth doing and the day's tasks. People put the cards in the order they like. Asking opens
// the chat in the same place. Answers are scripted; replace `respond` with your own AI.
import { useEffect, useRef, useState } from "react";
import {
  AskComposer,
  Button,
  CallCard,
  CardBoard,
  ChatThread,
  RecentFiles,
  Sidebar,
  SidebarFooter,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarItem,
  SidebarLayout,
  SidebarNav,
  SidebarTrigger,
  SuggestedTask,
  TaskPanel,
  ThemeToggle,
  UsageLimit,
  useChat,
  type AskExtras,
  type ChatMessage,
  type IconName,
  type PanelTask,
  type RecentFile,
} from "neev";
import { NeevMark } from "@/components/neev-mark";
import { MENTIONS, MODELS, NEXT, TOOLS, pack, respond } from "../_shell/ask-data";
import "./assistant-home.css";

type View = "home" | "chat" | "tasks" | "calls" | "files" | "shared";

const TASKS: PanelTask[] = [
  { id: "photo", title: "Photograph the new stoles", who: "Asha", due: "Today", urgent: true },
  { id: "pune", title: "Reply to the Pune shop", who: "You", due: "Tomorrow" },
  { id: "sheet", title: "Check the double bedsheet count", who: "Kabir", due: "Friday" },
  { id: "bagru", title: "Approve the reorder to Bagru", who: "You", due: "Today", urgent: true },
  { id: "labels", title: "Print care labels for the quilts", who: "Asha", due: "Friday" },
  { id: "gst", title: "Send December invoices to the accountant", who: "You", due: "Tomorrow" },
  { id: "tags", title: "Order 500 swing tags", who: "Kabir", due: "Monday" },
];
// What Neev would do first: today, then money at risk, then the rest.
const BEST = ["bagru", "photo", "gst", "pune", "sheet", "labels", "tags"];

const FILES: (RecentFile & { from?: string; ask: string })[] = [
  { id: "f-stock", name: "January stock count", when: "2 hours ago", icon: "table", ask: "What does this say we should restock?" },
  { id: "f-price", name: "Bagru price list.pdf", when: "Yesterday", icon: "doc", from: "Ramesh Chhipa", ask: "What changed in these prices?" },
  { id: "f-photos", name: "Indigo dabu photos", when: "Friday", icon: "image", from: "Asha Rao", ask: "Which of these prints should we restock?" },
];

const CALLS = [
  { id: "call-bagru", name: "Bagru dye house", when: "Today, 10:30, 24 min", people: [{ name: "Ramesh Chhipa" }, { name: "Kabir Mehta" }], points: ["He can deliver 40 bedsheets by 12 January.", "Prices go up on 5 January.", "He wants half in advance."] },
  { id: "call-pune", name: "The Pune shop", when: "Monday, 16:00, 11 min", people: [{ name: "Sunita Deshpande" }], points: ["They want 20 runners on sale or return.", "They need photos before Friday."] },
];

const said = (id: string, you: string, neev: string): ChatMessage[] => [
  { id: `${id}-u`, role: "user", content: you, status: "done" },
  { id: `${id}-a`, role: "assistant", content: neev, status: "done" },
];
const PAST: { id: string; day: string; title: string; messages: ChatMessage[] }[] = [
  { id: "late", day: "Today", title: "Late quilt replies", messages: said("late", "Which customers have late quilts?", "Two: **Kabir Mehta** (4 days) and **Ananya Iyer** (2 days). Both parcels left Jaipur this morning. A reply to each is drafted, not sent.") },
  { id: "report", day: "Today", title: "December report", messages: said("report", "How did December go?", "December brought in **₹4,82,300** from 1,204 orders, up 8.4% on November. Table linen grew most.") },
  { id: "diwali", day: "Yesterday", title: "Diwali price check", messages: said("diwali", "Did the Diwali prices hold up?", "Mostly. Bedsheets sold at full price. Runners sold better after the 10% offer, but earned **₹6,200** less overall.") },
];

const NAV: { view: View; label: string; icon: IconName }[] = [
  { view: "home", label: "Home", icon: "home" },
  { view: "chat", label: "New chat", icon: "new-chat" },
  { view: "tasks", label: "Tasks", icon: "list" },
  { view: "calls", label: "Calls", icon: "phone" },
  { view: "files", label: "Files", icon: "folder" },
  { view: "shared", label: "Shared with you", icon: "users" },
];
const TITLE: Record<View, string> = { home: "Home", chat: "New chat", tasks: "Tasks", calls: "Calls", files: "Files", shared: "Shared with you" };

function Call({ call, title }: { call: (typeof CALLS)[number]; title?: string }) {
  const [state, setState] = useState<"idle" | "reading" | "done">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <CallCard
      title={title ?? call.name}
      name={call.name}
      when={call.when}
      people={call.people}
      summarising={state === "reading"}
      onSummarise={() => {
        setState("reading");
        timer.current = setTimeout(() => setState("done"), 1100);
      }}
      summary={
        state === "done" && (
          <ul>
            {call.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        )
      }
    />
  );
}

export function AssistantHome() {
  const chat = useChat({ respond });
  const [view, setView] = useState<View>("home");
  const [past, setPast] = useState<string | null>(null);
  const [order, setOrder] = useState(["files", "call", "late", "restock", "tasks"]);
  const [tasks, setTasks] = useState(TASKS);
  const [before, setBefore] = useState<PanelTask[] | null>(null);
  const [arranging, setArranging] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const main = useRef<HTMLElement>(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const busy = chat.status === "streaming";
  const lastIsAnswer = chat.messages.at(-1)?.role === "assistant";

  const show = (next: View) => {
    if (next === "chat") chat.clear();
    setPast(null);
    setView(next);
    main.current?.scrollTo({ top: 0 });
  };
  const ask = (text: string, extras: Pick<AskExtras, "mentions" | "files"> = { mentions: [], files: [] }) => {
    // From any page but the chat, asking starts a new one.
    if (view !== "chat") chat.setMessages([]);
    setView("chat");
    chat.send(text, pack(extras));
  };
  const about = (id: string, text: string) => ask(text, { mentions: MENTIONS.filter((m) => m.id === id), files: [] });
  const openPast = (id: string) => {
    chat.setMessages(PAST.find((p) => p.id === id)!.messages);
    setPast(id);
    setView("chat");
  };

  const files = (list: typeof FILES) => list.map((f) => ({ ...f, onSelect: () => about(f.id, f.ask) }));
  const taskPanel = (limit?: number) => (
    <TaskPanel
      tasks={tasks}
      limit={limit}
      onDoneChange={(id, done) => setTasks((all) => all.map((t) => (t.id === id ? { ...t, done } : t)))}
      arranging={arranging}
      onArrange={() => {
        setArranging(true);
        timer.current = setTimeout(() => {
          setBefore((b) => b ?? tasks);
          setTasks((all) => [...all].sort((a, b) => Number(!!a.done) - Number(!!b.done) || BEST.indexOf(a.id) - BEST.indexOf(b.id)));
          setArranging(false);
        }, 900);
      }}
      arranged={before && "Due today comes first, then anything that holds up money."}
      onUndoArrange={() => {
        const old = before!.map((t) => t.id);
        setTasks((all) => [...all].sort((a, b) => old.indexOf(a.id) - old.indexOf(b.id)));
        setBefore(null);
      }}
    />
  );

  const cards = {
    files: { label: "Recent files", content: <RecentFiles files={files(FILES)} /> },
    call: { label: "Your last call", content: <Call call={CALLS[0]} title="Your last call" /> },
    late: { label: "Write to the two customers", content: <SuggestedTask reason="Because 2 parcels are late" task="Write to the two customers" onStart={() => ask("Write to the two customers with late quilts")} /> },
    restock: { label: "Plan the January restock", content: <SuggestedTask reason="Because indigo sold out twice" task="Plan the January restock" onStart={() => ask("Plan the January restock")} /> },
    tasks: { label: "Tasks", wide: true, content: taskPanel(4) },
  };

  return (
    <SidebarLayout className="ah">
      <Sidebar label="Assistant">
        <SidebarHeader>
          <a className="ah__brand" href="../dashboard/" aria-label="Neev Studio, overview">
            <NeevMark size={28} />
            <strong className="nv-sidebar__hide-on-rail">Neev Studio</strong>
          </a>
          <SidebarTrigger />
        </SidebarHeader>
        <SidebarNav label="Assistant">
          {NAV.map((n) => (
            <SidebarItem key={n.view} as="button" icon={n.icon} active={view === n.view && !past} onClick={() => show(n.view)}>
              {n.label}
            </SidebarItem>
          ))}
          {["Today", "Yesterday"].map((day) => (
            <div key={day} className="ah__past nv-sidebar__hide-on-rail">
              <SidebarGroupLabel>{day}</SidebarGroupLabel>
              {PAST.filter((p) => p.day === day).map((p) => (
                <SidebarItem key={p.id} as="button" active={past === p.id} onClick={() => openPast(p.id)}>
                  {p.title}
                </SidebarItem>
              ))}
            </div>
          ))}
        </SidebarNav>
        <SidebarFooter>
          <div className="ah__limit nv-sidebar__hide-on-rail">
            <UsageLimit label="Reports" used={25} limit={30} resets="on 1 January" appearance="inline" action={<a href="../billing/">See plans</a>} />
          </div>
          <div className="ah__theme nv-sidebar__hide-on-rail">
            <ThemeToggle />
          </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="ah__inset">
        <main ref={main} className="ah__main" data-view={view}>
          <div className="ah__bar">
            <SidebarTrigger />
          </div>
          {view === "home" ? (
            <div className="ah__page">
              <h1 className="ah__hello">
                Good morning, Meera. <span>What shall we work on?</span>
              </h1>
              <CardBoard label="Your home page" cards={order.map((id) => ({ id, ...cards[id as keyof typeof cards] }))} onReorder={setOrder} />
            </div>
          ) : view === "chat" ? (
            <div className="ah__page ah__page--chat">
              <h1 className={chat.messages.length ? "nv-sr-only" : "ah__hello"}>{past ? PAST.find((p) => p.id === past)!.title : chat.messages.length ? "Chat with Neev" : "What shall we work on?"}</h1>
              {chat.messages.length > 0 && <ChatThread className="ah__thread" messages={chat.messages} activity={chat.activity} assistantName="Neev" onRetry={chat.retry} onEdit={chat.edit} onFeedback={chat.setFeedback} label="Chat with Neev" />}
            </div>
          ) : (
            <div className="ah__page">
              <h1 className="ah__title">{TITLE[view]}</h1>
              {view === "tasks" && taskPanel()}
              {view === "calls" && (
                <div className="ah__calls">
                  {CALLS.map((c) => (
                    <Call key={c.id} call={c} title={c.id === "call-bagru" ? "Your last call" : "Earlier"} />
                  ))}
                </div>
              )}
              {view === "files" && <RecentFiles title="Opened lately" files={files(FILES)} />}
              {view === "shared" && <RecentFiles title="From other people" files={files(FILES.filter((f) => f.from)).map((f) => ({ ...f, when: `${f.from}, ${f.when.toLowerCase()}` }))} />}
            </div>
          )}
        </main>
        <div className="ah__ask">
          <AskComposer
            compact={view !== "chat"}
            onSend={ask}
            busy={busy}
            onStop={chat.stop}
            mentions={MENTIONS}
            models={MODELS}
            tools={TOOLS}
            defaultTools={["shop"]}
            ideas={view === "chat" && lastIsAnswer ? NEXT : []}
            attachments
            voice
            placeholder={view === "chat" && chat.messages.length ? "Ask a follow-up. Type @ to add something." : "Ask anything, or type @"}
            disclaimer="Neev can make mistakes. Answers are scripted in this example."
          />
          {view !== "home" && (
            <Button className="nv-sr-only ah__back" onClick={() => show("home")}>
              Back to home
            </Button>
          )}
        </div>
      </SidebarInset>
    </SidebarLayout>
  );
}
