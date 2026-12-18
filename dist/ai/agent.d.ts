import { type ReactNode } from "react";
import { type IconName } from "../lib/icons.tsx";
/** "48s", "2m 05s". */
export declare function formatDuration(seconds: number): string;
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
export declare function ThinkingTrace({ steps, streaming, startedAt, durationMs, className }: ThinkingTraceProps): import("react").JSX.Element;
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
/** A plan an agent works through, step by step, with how far it has got and a way to stop it.
 *  For a quick list of what happened while answering, AgentSteps is lighter. */
export declare function AgentProgress({ title, steps, startedAt, onStop, actions, collapsible, defaultCollapsed, className }: AgentProgressProps): import("react").JSX.Element;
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
export declare function useStepRunner(labels: string[], { stepDuration, completionDelay, onFinished, autoStart }?: StepRunnerOptions): {
    steps: AgentProgressStep[];
    startedAt: number | undefined;
    running: boolean;
    done: boolean;
    /** Seconds left, rounded up. */
    secondsLeft: number;
    start: () => void;
};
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
export declare function AgentTaskList({ tasks, title, defaultOpen, className }: AgentTaskListProps): import("react").JSX.Element;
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
/** One tool the agent used: its name, status and time, with the input and output folded inside.
 *  Shows people exactly what the agent did on their behalf. */
export declare function ToolCall({ name, status, icon, input, output, error, durationMs, defaultOpen, className }: ToolCallProps): import("react").JSX.Element;
