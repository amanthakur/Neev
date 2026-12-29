"use client";

import { formatDuration } from "./duration.ts";
import { StepMark, WorkMark } from "./work.tsx";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { label, useLabels, type LabelText } from "../lib/labels.tsx";
import { useHeightMotion } from "../lib/motion.ts";
import { Icon, type IconSource } from "../lib/icons.tsx";
import { Button } from "../components/button.tsx";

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
  const tr = useLabels();
  const [open, setOpen] = useState<boolean | null>(null);
  const isOpen = open ?? streaming;
  const id = useId();
  const live = useElapsed(startedAt, streaming);
  const seconds = durationMs !== undefined ? Math.max(1, Math.round(durationMs / 1000)) : live;
  const current = steps.find((s) => s.status === "running");
  const head = streaming
    ? seconds === undefined
      ? tr("Thinking")
      : tr("Thinking for {seconds}", { seconds: formatDuration(seconds) })
    : `${seconds === undefined ? tr("Thought") : tr("Thought for {seconds}", { seconds: formatDuration(seconds) })}, ${steps.length === 1 ? tr("in 1 step") : tr("in {count} steps", { count: steps.length })}`;

  const fold = useHeightMotion<HTMLDivElement>(isOpen);
  return (
    <div ref={fold} className={cx("nv-thinking", className)} data-streaming={streaming || undefined}>
      <button type="button" className="nv-thinking__head" aria-expanded={isOpen} aria-controls={id} onClick={() => setOpen(!isOpen)}>
        {streaming && <WorkMark />}
        <span className="nv-thinking__title">{head}</span>{" "}
        {!isOpen && current && <span className="nv-thinking__now">{current.title}</span>}
        <Icon name="chevron-right" className="nv-thinking__chev" />
      </button>
      <span className="nv-sr-only" role="status">
        {streaming && current ? current.title : ""}
      </span>
      {isOpen && (
        <ol id={id} className="nv-thinking__steps">
          {steps.map((s) => (
            <li key={s.id} data-status={s.status}>
              <StepMark status={s.status} />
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
  /** h3 by default. */
  headingLevel?: 2 | 3 | 4;
  className?: string;
};

const PROGRESS_WORD: Record<AgentProgressStep["status"], LabelText> = {
  pending: label("not started"),
  running: label("in progress"),
  done: label("done"),
  error: label("failed"),
  skipped: label("skipped"),
};

/** A plan an agent works through, step by step, with how far it has got and a way to stop it.
 *  For a quick list of what happened while answering, AgentSteps is lighter. */
export function AgentProgress({ title, steps, startedAt, onStop, actions, collapsible, defaultCollapsed, headingLevel = 3, className }: AgentProgressProps) {
  const tr = useLabels();
  const H = `h${headingLevel}` as "h3";
  const listId = useId();
  const [collapsed, setCollapsed] = useState(!!defaultCollapsed);
  const finished = steps.filter((s) => s.status === "done" || s.status === "skipped").length;
  const left = steps.length - finished;
  const current = steps.find((s) => s.status === "running");
  const running = steps.some((s) => s.status === "running");
  const failed = steps.find((s) => s.status === "error");
  const seconds = useElapsed(startedAt, running);
  const state = failed ? tr("Stopped at an error") : running ? tr("Working") : finished === steps.length ? tr("Done") : tr("Waiting");
  const fold = useHeightMotion<HTMLElement>(collapsed);
  return (
    <section ref={fold} className={cx("nv-agent-progress", className)} aria-label={title} data-state={failed ? "error" : running ? "running" : "idle"}>
      <header className="nv-agent-progress__head">
        <div>
          <H className="nv-agent-progress__title">{title}</H>
          <p className="nv-agent-progress__meta">
            {running || (left > 0 && !failed) ? (left === 1 ? tr("1 step left") : tr("{left} steps left", { left })) : tr("{state}, {finished} of {count} steps", { state, finished, count: steps.length })}
            {seconds !== undefined && `, ${formatDuration(seconds)}`}
            {collapsed && current && <span className="nv-agent-progress__now">{tr(". Now:")} {current.label}</span>}
          </p>
        </div>
        <div className="nv-agent-progress__tools">
          {running && onStop && (
            <Button size="sm" onClick={onStop}>
              {tr("Stop")}
            </Button>
          )}
          {collapsible && (
            <Button
              size="icon-sm"
              variant="ghost"
              icon={collapsed ? "chevron-down" : "chevron-up"}
              aria-label={collapsed ? tr("Show steps") : tr("Hide steps")}
              aria-expanded={!collapsed}
              aria-controls={listId}
              onClick={() => setCollapsed(!collapsed)}
            />
          )}
        </div>
      </header>
      <ol id={listId} className="nv-agent-progress__steps" hidden={collapsed}>
        {steps.map((s) => (
          <li key={s.id} data-status={s.status} aria-current={s.status === "running" ? "step" : undefined}>
            <StepMark status={s.status} progress={s.progress} />
            <div className="nv-agent-progress__text">
              <span className="nv-agent-progress__label">
                {s.label}
                <span className="nv-sr-only">, {tr(PROGRESS_WORD[s.status])}</span>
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
export function AgentTaskList({ tasks, title: titleProp, defaultOpen = true, className }: AgentTaskListProps) {
  const tr = useLabels();
  const title = titleProp === undefined ? tr("Tasks") : titleProp;
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  const done = tasks.filter((t) => t.status === "done").length;
  const doing = tasks.find((t) => t.status === "doing");
  const fold = useHeightMotion<HTMLDivElement>(open);
  return (
    <div ref={fold} className={cx("nv-tasks", className)}>
      <button type="button" className="nv-tasks__head" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <span className="nv-tasks__title">{title}</span>{" "}
        <span className="nv-tasks__count">
          {done} {tr("of")} {tasks.length} {tr("done")}
        </span>
        <Icon name="chevron-down" className="nv-tasks__chev" />
      </button>
      <span className="nv-sr-only" role="status">
        {doing ? tr("Working on: {label}", { label: doing.label }) : ""}
      </span>
      {open && (
        <ul id={id} className="nv-tasks__list">
          {tasks.map((t) => (
            <li key={t.id} data-status={t.status}>
              <StepMark status={t.status === "todo" ? "pending" : t.status === "doing" ? "running" : t.status === "done" ? "done" : "skipped"} />
              <span className="nv-tasks__label">
                {t.label}
                <span className="nv-sr-only">
                  , {t.status === "todo" ? tr("to do") : t.status === "doing" ? tr("in progress") : t.status === "done" ? "done" : "cancelled"}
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
  icon?: IconSource;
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
  const tr = useLabels();
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  const verb = status === "running" ? tr("Using") : status === "error" ? tr("Couldn’t use") : tr("Used");
  const fold = useHeightMotion<HTMLDivElement>(open);
  return (
    <div ref={fold} className={cx("nv-tool", className)} data-status={status}>
      <button type="button" className="nv-tool__head" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {status === "running" ? <WorkMark /> : <Icon name={status === "error" ? "alert-circle" : icon} className="nv-tool__icon" />}
        <span className="nv-tool__name">
          {verb} <strong>{name}</strong>
        </span>{" "}
        {durationMs !== undefined && status !== "running" && <span className="nv-tool__time">{(durationMs / 1000).toFixed(1)}s</span>}
        <Icon name="chevron-right" className="nv-tool__chev" />
      </button>
      {open && (
        <div id={id} className="nv-tool__body">
          {input !== undefined && (
            <div>
              <p className="nv-tool__label">{tr("Input")}</p>
              <Payload value={input} />
            </div>
          )}
          {status === "error" ? (
            <div>
              <p className="nv-tool__label">{tr("Error")}</p>
              <p className="nv-tool__error">{error ?? tr("The tool returned an error.")}</p>
            </div>
          ) : output !== undefined ? (
            <div>
              <p className="nv-tool__label">{tr("Output")}</p>
              <Payload value={output} />
            </div>
          ) : (
            status === "running" && <p className="nv-tool__wait">{tr("Waiting for the result.")}</p>
          )}
        </div>
      )}
    </div>
  );
}
