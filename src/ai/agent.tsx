"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { Icon, type IconName } from "../lib/icons.tsx";
import { Button } from "../components/button.tsx";
import { ProgressBar } from "../components/progress.tsx";

/** Seconds since `start`, updated every second while `running`. */
function useElapsed(start: number | undefined, running: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running || start === undefined) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [running, start]);
  return start === undefined ? undefined : Math.max(0, Math.round((now - start) / 1000));
}

/** "48s", "2m 05s". */
export function formatDuration(seconds: number) {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  return `${m}m ${String(seconds % 60).padStart(2, "0")}s`;
}

/* ---------- Thinking trace ---------- */

export type ThinkingStep = {
  id: string;
  /** What the model is working out, in a few words: "Comparing December with November". */
  title: string;
  /** The thought itself. Keep it short; it is shown folded. */
  detail?: ReactNode;
  status: "running" | "done";
};

export type ThinkingTraceProps = {
  steps: ThinkingStep[];
  /** True while the model is still thinking. The trace opens itself, then folds when done. */
  streaming?: boolean;
  /** When thinking started, as Date.now(). Shows a live timer. */
  startedAt?: number;
  /** How long it thought, once finished. */
  durationMs?: number;
  className?: string;
};

/** The model's thinking as a short list of titled steps, with a timer. Use it for reasoning
 *  models; for a single block of reasoning text, use Reasoning. */
export function ThinkingTrace({ steps, streaming = false, startedAt, durationMs, className }: ThinkingTraceProps) {
  const [open, setOpen] = useState<boolean | null>(null);
  const isOpen = open ?? streaming;
  const id = useId();
  const live = useElapsed(startedAt, streaming);
  const seconds = durationMs !== undefined ? Math.max(1, Math.round(durationMs / 1000)) : live;
  const current = steps.find((s) => s.status === "running");
  const head = streaming
    ? `Thinking${seconds !== undefined ? ` for ${formatDuration(seconds)}` : ""}`
    : `Thought${seconds !== undefined ? ` for ${formatDuration(seconds)}` : ""}, in ${steps.length} step${steps.length === 1 ? "" : "s"}`;

  return (
    <div className={cx("nv-thinking", className)} data-streaming={streaming || undefined}>
      <button type="button" className="nv-thinking__head" aria-expanded={isOpen} aria-controls={id} onClick={() => setOpen(!isOpen)}>
        <Icon name="spark" className="nv-thinking__mark" />
        <span className="nv-thinking__title">{head}</span>{" "}
        {!isOpen && current && <span className="nv-thinking__now">{current.title}</span>}
        <Icon name="chevron-down" className="nv-thinking__chev" />
      </button>
      <span className="nv-sr-only" role="status">
        {streaming && current ? current.title : ""}
      </span>
      {isOpen && (
        <ol id={id} className="nv-thinking__steps">
          {steps.map((s) => (
            <li key={s.id} data-status={s.status}>
              <span className="nv-thinking__dot" aria-hidden="true" />
              <div>
                <p className="nv-thinking__step">{s.title}</p>
                {s.detail && <div className="nv-thinking__detail">{s.detail}</div>}
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

/* ---------- Agent progress ---------- */

export type AgentProgressStep = {
  id: string;
  label: string;
  status: "pending" | "running" | "done" | "error" | "skipped";
  /** A result or a reason: "Found 14 orders", "Skipped: no refunds this month". */
  detail?: ReactNode;
  /** How far the running step has got, from 0 to 1. Shows a ring instead of a spinner. */
  progress?: number;
};

export type AgentProgressProps = {
  /** The job, in a sentence: "Preparing the December sales report". */
  title: string;
  steps: AgentProgressStep[];
  /** When the run started, as Date.now(). Shows a live timer while something is running. */
  startedAt?: number;
  /** Shows a Stop button while the agent is working. */
  onStop?: () => void;
  /** Buttons for when it finishes, like Open report. */
  actions?: ReactNode;
  /** Lets people fold the steps away. Progress keeps going while folded. */
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  className?: string;
};

function Ring({ value }: { value: number }) {
  const c = 2 * Math.PI * 8;
  return (
    <svg viewBox="0 0 20 20" className="nv-agent-progress__ring" aria-hidden="true">
      <circle cx="10" cy="10" r="8" className="nv-agent-progress__ring-track" />
      <circle cx="10" cy="10" r="8" className="nv-agent-progress__ring-fill" strokeDasharray={`${Math.max(0, Math.min(1, value)) * c} ${c}`} />
    </svg>
  );
}

const PROGRESS_ICON: Record<AgentProgressStep["status"], IconName> = {
  pending: "clock",
  running: "loader",
  done: "check",
  error: "alert",
  skipped: "minus",
};
const PROGRESS_WORD: Record<AgentProgressStep["status"], string> = {
  pending: "not started",
  running: "in progress",
  done: "done",
  error: "failed",
  skipped: "skipped",
};

/** A plan an agent works through, step by step, with how far it has got and a way to stop it.
 *  For a quick list of what happened while answering, AgentSteps is lighter. */
export function AgentProgress({ title, steps, startedAt, onStop, actions, collapsible, defaultCollapsed, className }: AgentProgressProps) {
  const listId = useId();
  const [collapsed, setCollapsed] = useState(!!defaultCollapsed);
  const finished = steps.filter((s) => s.status === "done" || s.status === "skipped").length;
  const left = steps.length - finished;
  const current = steps.find((s) => s.status === "running");
  const running = steps.some((s) => s.status === "running");
  const failed = steps.find((s) => s.status === "error");
  const seconds = useElapsed(startedAt, running);
  const state = failed ? "Stopped at an error" : running ? "Working" : finished === steps.length ? "Done" : "Waiting";
  return (
    <section className={cx("nv-agent-progress", className)} aria-label={title} data-state={failed ? "error" : running ? "running" : "idle"}>
      <header className="nv-agent-progress__head">
        <div>
          <h3 className="nv-agent-progress__title">{title}</h3>
          <p className="nv-agent-progress__meta">
            {running || (left > 0 && !failed) ? `${left} ${left === 1 ? "step" : "steps"} left` : `${state}, ${finished} of ${steps.length} steps`}
            {seconds !== undefined && `, ${formatDuration(seconds)}`}
            {collapsed && current && <span className="nv-agent-progress__now">. Now: {current.label}</span>}
          </p>
        </div>
        <div className="nv-agent-progress__tools">
          {running && onStop && (
            <Button size="sm" icon="stop" onClick={onStop}>
              Stop
            </Button>
          )}
          {collapsible && (
            <Button
              size="icon-sm"
              variant="ghost"
              icon={collapsed ? "chevron-down" : "chevron-up"}
              aria-label={collapsed ? "Show steps" : "Hide steps"}
              aria-expanded={!collapsed}
              aria-controls={listId}
              onClick={() => setCollapsed(!collapsed)}
            />
          )}
        </div>
      </header>
      <ProgressBar label={`${title}: ${finished} of ${steps.length} steps`} value={steps.length ? finished / steps.length : 0} appearance={failed ? "danger" : finished === steps.length ? "success" : "default"} />
      <ol id={listId} className="nv-agent-progress__steps" hidden={collapsed}>
        {steps.map((s) => (
          <li key={s.id} data-status={s.status} aria-current={s.status === "running" ? "step" : undefined}>
            <span className="nv-agent-progress__icon" data-ring={s.status === "running" && s.progress !== undefined ? "" : undefined}>
              {s.status === "running" && s.progress !== undefined ? <Ring value={s.progress} /> : <Icon name={PROGRESS_ICON[s.status]} className={s.status === "running" ? "nv-spin" : undefined} />}
            </span>
            <div className="nv-agent-progress__text">
              <span className="nv-agent-progress__label">
                {s.label}
                <span className="nv-sr-only">, {PROGRESS_WORD[s.status]}</span>
              </span>
              {s.detail && <span className="nv-agent-progress__detail">{s.detail}</span>}
            </div>
          </li>
        ))}
      </ol>
      {actions && !running && <footer className="nv-agent-progress__foot">{actions}</footer>}
    </section>
  );
}

/* ---------- Step runner ---------- */

export type StepRunnerOptions = {
  /** Time each step takes, in milliseconds. */
  stepDuration?: number;
  /** How long the finished state shows before onFinished, in milliseconds. */
  completionDelay?: number;
  onFinished?: () => void;
  /** Start straight away. Otherwise call start(). */
  autoStart?: boolean;
};

/** Plays a list of steps on a timer and returns them ready for AgentProgress, with a ring on the
 *  running step. For demos, onboarding and mock-ups; a real agent should report its own steps. */
export function useStepRunner(labels: string[], { stepDuration = 2400, completionDelay = 1000, onFinished, autoStart = true }: StepRunnerOptions = {}) {
  const [startedAt, setStartedAt] = useState<number | undefined>(() => (autoStart ? Date.now() : undefined));
  const [now, setNow] = useState(() => Date.now());
  const finished = useRef(false);
  const done = useRef(onFinished);
  useEffect(() => {
    done.current = onFinished;
  }, [onFinished]);
  const total = labels.length * stepDuration;
  const elapsed = startedAt === undefined ? 0 : now - startedAt;
  const complete = startedAt !== undefined && elapsed >= total;

  useEffect(() => {
    if (startedAt === undefined || complete) return;
    const t = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(t);
  }, [startedAt, complete]);
  useEffect(() => {
    if (!complete || finished.current) return;
    finished.current = true;
    const t = setTimeout(() => done.current?.(), completionDelay);
    return () => clearTimeout(t);
  }, [complete, completionDelay]);

  const index = Math.floor(elapsed / stepDuration);
  const steps: AgentProgressStep[] = labels.map((label, i) => ({
    id: String(i),
    label,
    status: startedAt === undefined ? "pending" : i < index || complete ? "done" : i === index ? "running" : "pending",
    progress: i === index && !complete ? (elapsed % stepDuration) / stepDuration : undefined,
  }));
  return {
    steps,
    startedAt,
    running: startedAt !== undefined && !complete,
    done: complete,
    /** Seconds left, rounded up. */
    secondsLeft: startedAt === undefined ? Math.ceil(total / 1000) : Math.max(0, Math.ceil((total - elapsed) / 1000)),
    start: () => {
      finished.current = false;
      const t = Date.now();
      setNow(t);
      setStartedAt(t);
    },
  };
}

/* ---------- Agent task list ---------- */

export type AgentTask = {
  id: string;
  label: string;
  status: "todo" | "doing" | "done" | "cancelled";
  /** Who is on it, for multi-agent work: "Research agent". */
  owner?: string;
};

export type AgentTaskListProps = {
  tasks: AgentTask[];
  /** The heading. */
  title?: string;
  /** Start folded. People can open it. */
  defaultOpen?: boolean;
  className?: string;
};

/** The to-do list an agent writes for itself and ticks off as it works. Updates as tasks change. */
export function AgentTaskList({ tasks, title = "Tasks", defaultOpen = true, className }: AgentTaskListProps) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  const done = tasks.filter((t) => t.status === "done").length;
  const doing = tasks.find((t) => t.status === "doing");
  return (
    <div className={cx("nv-tasks", className)}>
      <button type="button" className="nv-tasks__head" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <Icon name="list" />
        <span className="nv-tasks__title">{title}</span>{" "}
        <span className="nv-tasks__count">
          {done} of {tasks.length} done
        </span>
        <Icon name="chevron-down" className="nv-tasks__chev" />
      </button>
      <span className="nv-sr-only" role="status">
        {doing ? `Working on: ${doing.label}` : ""}
      </span>
      {open && (
        <ul id={id} className="nv-tasks__list">
          {tasks.map((t) => (
            <li key={t.id} data-status={t.status}>
              <span className="nv-tasks__box" aria-hidden="true">
                {t.status === "done" && <Icon name="check" />}
                {t.status === "doing" && <Icon name="loader" className="nv-spin" />}
                {t.status === "cancelled" && <Icon name="minus" />}
              </span>
              <span className="nv-tasks__label">
                {t.label}
                <span className="nv-sr-only">
                  , {t.status === "todo" ? "to do" : t.status === "doing" ? "in progress" : t.status === "done" ? "done" : "cancelled"}
                </span>
              </span>
              {t.owner && <span className="nv-tasks__owner">{t.owner}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------- Tool call ---------- */

export type ToolCallProps = {
  /** What the tool does, as people would say it: "Search orders". */
  name: string;
  status: "running" | "done" | "error";
  icon?: IconName;
  /** What the agent passed in. Objects are shown as formatted JSON. */
  input?: unknown;
  /** What came back. Objects are shown as formatted JSON. */
  output?: unknown;
  /** The error, when status is error. Say what failed and what happens next. */
  error?: ReactNode;
  durationMs?: number;
  defaultOpen?: boolean;
  className?: string;
};

function Payload({ value }: { value: unknown }) {
  if (value === undefined || value === null) return null;
  if (typeof value === "string" || typeof value === "number") return <pre className="nv-tool__code">{String(value)}</pre>;
  if (typeof value === "object" && "$$typeof" in (value as object)) return <div>{value as ReactNode}</div>;
  return <pre className="nv-tool__code">{JSON.stringify(value, null, 2)}</pre>;
}

/** One tool the agent used: its name, status and time, with the input and output folded inside.
 *  Shows people exactly what the agent did on their behalf. */
export function ToolCall({ name, status, icon = "tool", input, output, error, durationMs, defaultOpen = false, className }: ToolCallProps) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  const verb = status === "running" ? "Using" : status === "error" ? "Couldn’t use" : "Used";
  return (
    <div className={cx("nv-tool", className)} data-status={status}>
      <button type="button" className="nv-tool__head" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <span className="nv-tool__icon">
          <Icon name={status === "running" ? "loader" : icon} className={status === "running" ? "nv-spin" : undefined} />
        </span>
        <span className="nv-tool__name">
          {verb} <strong>{name}</strong>
        </span>{" "}
        {durationMs !== undefined && status !== "running" && <span className="nv-tool__time">{(durationMs / 1000).toFixed(1)}s</span>}
        {status === "error" && <Icon name="alert" className="nv-tool__err" />}
        <Icon name="chevron-down" className="nv-tool__chev" />
      </button>
      {open && (
        <div id={id} className="nv-tool__body">
          {input !== undefined && (
            <div>
              <p className="nv-tool__label">Input</p>
              <Payload value={input} />
            </div>
          )}
          {status === "error" ? (
            <div>
              <p className="nv-tool__label">Error</p>
              <p className="nv-tool__error">{error ?? "The tool returned an error."}</p>
            </div>
          ) : output !== undefined ? (
            <div>
              <p className="nv-tool__label">Output</p>
              <Payload value={output} />
            </div>
          ) : (
            status === "running" && <p className="nv-tool__wait">Waiting for the result.</p>
          )}
        </div>
      )}
    </div>
  );
}
