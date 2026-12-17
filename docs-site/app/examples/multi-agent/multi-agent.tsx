"use client";

// Example multi-agent chat. Three agents take turns on one job; the run is scripted with timers.
import { useEffect, useRef, useState } from "react";
import {
  AgentProgress,
  AgentTaskList,
  Avatar,
  ChatComposer,
  Message,
  ThemeToggle,
  WorkingIndicator,
  type AgentProgressStep,
  type AgentTask,
  type ChatMessage,
} from "neev";
import "./multi-agent.css";

type AgentId = "research" | "writer" | "review";
const AGENTS: Record<AgentId, { name: string; role: string }> = {
  research: { name: "Research", role: "Finds facts and numbers" },
  writer: { name: "Writer", role: "Drafts the copy" },
  review: { name: "Reviewer", role: "Checks tone and facts" },
};

type Turn = ChatMessage & { agent?: AgentId };
type Run = { turns: Turn[]; tasks: AgentTask[]; steps: AgentProgressStep[]; busy: AgentId | null; status?: string };

const START: Run = {
  turns: [],
  tasks: [],
  steps: [],
  busy: null,
};

const tasks = (a: AgentTask["status"], b: AgentTask["status"], c: AgentTask["status"]): AgentTask[] => [
  { id: "t1", label: "Collect what sold best this year", status: a, owner: "Research" },
  { id: "t2", label: "Draft the newsletter", status: b, owner: "Writer" },
  { id: "t3", label: "Check facts and tone", status: c, owner: "Reviewer" },
];
const steps = (a: AgentProgressStep["status"], b: AgentProgressStep["status"], c: AgentProgressStep["status"]): AgentProgressStep[] => [
  { id: "s1", label: "Research", status: a, detail: a === "done" ? "Top 3 products found" : undefined },
  { id: "s2", label: "Write", status: b, detail: b === "done" ? "310 words" : undefined },
  { id: "s3", label: "Review", status: c, detail: c === "done" ? "2 fixes made" : undefined },
];

/** The scripted run: each event changes the run after a pause. */
const script = (ask: string): { wait: number; apply: (r: Run) => Run }[] => [
  { wait: 300, apply: (r) => ({ ...r, turns: [...r.turns, { id: "u", role: "user", content: ask }], tasks: tasks("todo", "todo", "todo"), steps: steps("pending", "pending", "pending") }) },
  {
    wait: 500,
    apply: (r) => ({
      ...r,
      busy: "research",
      status: "Research is reading this year’s orders",
      tasks: tasks("doing", "todo", "todo"),
      steps: steps("running", "pending", "pending"),
      turns: [...r.turns, { id: "r1", role: "assistant", agent: "research", status: "streaming", content: "", parts: [{ id: "tool", kind: "tool", data: { name: "Query orders", status: "running", icon: "table", input: { year: 2026, rank: "units" } } }] }],
    }),
  },
  {
    wait: 1600,
    apply: (r) => ({
      ...r,
      turns: r.turns.map((t) =>
        t.id === "r1"
          ? {
              ...t,
              status: "done",
              parts: [{ id: "tool", kind: "tool", data: { name: "Query orders", status: "done", icon: "table", durationMs: 1430, output: { top: ["Indigo dabu bedsheet", "Kantha quilt", "Sanganeri runner"] } } }],
              content: "Best sellers this year: **indigo dabu bedsheets** (1,140 sold), **kantha quilts** (620) and **Sanganeri table runners** (580). Handing over to Writer.",
            }
          : t,
      ),
      tasks: tasks("done", "todo", "todo"),
      steps: steps("done", "pending", "pending"),
    }),
  },
  {
    wait: 700,
    apply: (r) => ({
      ...r,
      busy: "writer",
      status: "Writer is drafting the newsletter",
      tasks: tasks("done", "doing", "todo"),
      steps: steps("done", "running", "pending"),
      turns: [...r.turns, { id: "w1", role: "assistant", agent: "writer", status: "streaming", content: "" }],
    }),
  },
  {
    wait: 1800,
    apply: (r) => ({
      ...r,
      turns: r.turns.map((t) =>
        t.id === "w1"
          ? {
              ...t,
              status: "done",
              content:
                "**Subject: The three things you loved most this year**\n\nThis year you chose indigo. Our dabu bedsheets sold out four times, kantha quilts kept the winter warm, and Sanganeri runners set more tables than ever. Thank you for buying slow, hand-printed cloth.",
            }
          : t,
      ),
      tasks: tasks("done", "done", "todo"),
      steps: steps("done", "done", "pending"),
    }),
  },
  {
    wait: 700,
    apply: (r) => ({
      ...r,
      busy: "review",
      status: "Reviewer is checking facts and tone",
      tasks: tasks("done", "done", "doing"),
      steps: steps("done", "done", "running"),
      turns: [...r.turns, { id: "v1", role: "assistant", agent: "review", status: "streaming", content: "" }],
    }),
  },
  {
    wait: 1600,
    apply: (r) => ({
      ...r,
      busy: null,
      status: undefined,
      turns: r.turns.map((t) =>
        t.id === "v1"
          ? {
              ...t,
              status: "done",
              content: "Two fixes: the bedsheets sold out **three** times, not four, and “buying slow” reads oddly, so I changed it to “choosing hand-printed cloth”. Ready to send.",
            }
          : t,
      ),
      tasks: tasks("done", "done", "done"),
      steps: steps("done", "done", "done"),
    }),
  },
];

export function MultiAgent() {
  const [run, setRun] = useState<Run>(START);
  const [started, setStarted] = useState<number | undefined>();
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    end.current?.scrollIntoView?.({ block: "end", behavior: "smooth" });
  }, [run.turns]);

  const stop = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setRun((r) => ({
      ...r,
      busy: null,
      status: undefined,
      turns: r.turns.map((t) => (t.status === "streaming" ? { ...t, status: "stopped" } : t)),
      steps: r.steps.map((s) => (s.status === "running" ? { ...s, status: "skipped", detail: "Stopped" } : s)),
    }));
  };
  const start = (text: string) => {
    stop();
    setRun(START);
    setStarted(Date.now());
    let at = 0;
    for (const e of script(text || "Write our year-end newsletter")) {
      at += e.wait;
      timers.current.push(setTimeout(() => setRun((r) => e.apply(r)), at));
    }
  };

  const working = run.busy !== null;
  return (
    <div className="ma">
      <aside className="ma__agents" aria-label="Agents">
        <div className="ma__brand">
          <span className="ma__logo" aria-hidden="true">n</span>
          <strong>Newsletter crew</strong>
        </div>
        <h2 className="ma__h">Agents</h2>
        <ul>
          {(Object.keys(AGENTS) as AgentId[]).map((id) => (
            <li key={id} data-busy={run.busy === id || undefined}>
              <Avatar name={AGENTS[id].name} size="sm" />
              <span>
                <strong>{AGENTS[id].name}</strong>
                <span>{run.busy === id ? "Working" : AGENTS[id].role}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="ma__theme">
          <ThemeToggle />
        </div>
      </aside>

      <main className="ma__main">
        <header className="ma__head">
          <h1>Year-end newsletter</h1>
          <p>Research, Writer and Reviewer work on it in turn. You can stop them at any point.</p>
        </header>
        <div className="ma__thread" role="log" aria-label="Agent conversation" aria-live="off">
          {run.turns.length === 0 ? (
            <div className="ma__empty">
              <p>Ask the crew for something. In this example they always write the year-end newsletter.</p>
            </div>
          ) : (
            run.turns.map((t) => (
              <Message
                key={t.id}
                message={t}
                assistantName={t.agent ? AGENTS[t.agent].name : "Assistant"}
                avatar={t.agent ? <Avatar name={AGENTS[t.agent].name} size="sm" /> : undefined}
                activity={t.agent && run.busy === t.agent ? run.status : undefined}
              />
            ))
          )}
          <div ref={end} />
        </div>
        <div className="ma__composer">
          {working && <WorkingIndicator label={run.status} startedAt={started} onStop={stop} />}
          <ChatComposer onSend={start} busy={working} onStop={stop} placeholder="Ask the crew" disclaimer="Agents can make mistakes. Check the draft before you send it." />
        </div>
      </main>

      <aside className="ma__side" aria-label="Run">
        {run.steps.length > 0 ? (
          <>
            <AgentProgress title="Newsletter run" steps={run.steps} startedAt={working ? started : undefined} onStop={stop} />
            <AgentTaskList tasks={run.tasks} />
          </>
        ) : (
          <p className="ma__muted">Tasks and progress show here once the crew starts.</p>
        )}
      </aside>
    </div>
  );
}
