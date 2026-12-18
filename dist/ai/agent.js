"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useRef, useState } from "react";
import { cx } from "../lib/cx.js";
import { Icon } from "../lib/icons.js";
import { Button } from "../components/button.js";
import { ProgressBar } from "../components/progress.js";
/** Seconds since `start`, updated every second while `running`. */
function useElapsed(start, running) {
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => {
        if (!running || start === undefined)
            return;
        const t = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(t);
    }, [running, start]);
    return start === undefined ? undefined : Math.max(0, Math.round((now - start) / 1000));
}
/** "48s", "2m 05s". */
export function formatDuration(seconds) {
    if (seconds < 60)
        return `${seconds}s`;
    const m = Math.floor(seconds / 60);
    return `${m}m ${String(seconds % 60).padStart(2, "0")}s`;
}
/** The model's thinking as a short list of titled steps, with a timer. Use it for reasoning
 *  models; for a single block of reasoning text, use Reasoning. */
export function ThinkingTrace({ steps, streaming = false, startedAt, durationMs, className }) {
    const [open, setOpen] = useState(null);
    const isOpen = open ?? streaming;
    const id = useId();
    const live = useElapsed(startedAt, streaming);
    const seconds = durationMs !== undefined ? Math.max(1, Math.round(durationMs / 1000)) : live;
    const current = steps.find((s) => s.status === "running");
    const head = streaming
        ? `Thinking${seconds !== undefined ? ` for ${formatDuration(seconds)}` : ""}`
        : `Thought${seconds !== undefined ? ` for ${formatDuration(seconds)}` : ""}, in ${steps.length} step${steps.length === 1 ? "" : "s"}`;
    return (_jsxs("div", { className: cx("nv-thinking", className), "data-streaming": streaming || undefined, children: [_jsxs("button", { type: "button", className: "nv-thinking__head", "aria-expanded": isOpen, "aria-controls": id, onClick: () => setOpen(!isOpen), children: [_jsx(Icon, { name: "spark", className: "nv-thinking__mark" }), _jsx("span", { className: "nv-thinking__title", children: head }), " ", !isOpen && current && _jsx("span", { className: "nv-thinking__now", children: current.title }), _jsx(Icon, { name: "chevron-down", className: "nv-thinking__chev" })] }), _jsx("span", { className: "nv-sr-only", role: "status", children: streaming && current ? current.title : "" }), isOpen && (_jsx("ol", { id: id, className: "nv-thinking__steps", children: steps.map((s) => (_jsxs("li", { "data-status": s.status, children: [_jsx("span", { className: "nv-thinking__dot", "aria-hidden": "true" }), _jsxs("div", { children: [_jsx("p", { className: "nv-thinking__step", children: s.title }), s.detail && _jsx("div", { className: "nv-thinking__detail", children: s.detail })] })] }, s.id))) }))] }));
}
function Ring({ value }) {
    const c = 2 * Math.PI * 8;
    return (_jsxs("svg", { viewBox: "0 0 20 20", className: "nv-agent-progress__ring", "aria-hidden": "true", children: [_jsx("circle", { cx: "10", cy: "10", r: "8", className: "nv-agent-progress__ring-track" }), _jsx("circle", { cx: "10", cy: "10", r: "8", className: "nv-agent-progress__ring-fill", strokeDasharray: `${Math.max(0, Math.min(1, value)) * c} ${c}` })] }));
}
const PROGRESS_ICON = {
    pending: "clock",
    running: "loader",
    done: "check",
    error: "alert",
    skipped: "minus",
};
const PROGRESS_WORD = {
    pending: "not started",
    running: "in progress",
    done: "done",
    error: "failed",
    skipped: "skipped",
};
/** A plan an agent works through, step by step, with how far it has got and a way to stop it.
 *  For a quick list of what happened while answering, AgentSteps is lighter. */
export function AgentProgress({ title, steps, startedAt, onStop, actions, collapsible, defaultCollapsed, className }) {
    const listId = useId();
    const [collapsed, setCollapsed] = useState(!!defaultCollapsed);
    const finished = steps.filter((s) => s.status === "done" || s.status === "skipped").length;
    const left = steps.length - finished;
    const current = steps.find((s) => s.status === "running");
    const running = steps.some((s) => s.status === "running");
    const failed = steps.find((s) => s.status === "error");
    const seconds = useElapsed(startedAt, running);
    const state = failed ? "Stopped at an error" : running ? "Working" : finished === steps.length ? "Done" : "Waiting";
    return (_jsxs("section", { className: cx("nv-agent-progress", className), "aria-label": title, "data-state": failed ? "error" : running ? "running" : "idle", children: [_jsxs("header", { className: "nv-agent-progress__head", children: [_jsxs("div", { children: [_jsx("h3", { className: "nv-agent-progress__title", children: title }), _jsxs("p", { className: "nv-agent-progress__meta", children: [running || (left > 0 && !failed) ? `${left} ${left === 1 ? "step" : "steps"} left` : `${state}, ${finished} of ${steps.length} steps`, seconds !== undefined && `, ${formatDuration(seconds)}`, collapsed && current && _jsxs("span", { className: "nv-agent-progress__now", children: [". Now: ", current.label] })] })] }), _jsxs("div", { className: "nv-agent-progress__tools", children: [running && onStop && (_jsx(Button, { size: "sm", icon: "stop", onClick: onStop, children: "Stop" })), collapsible && (_jsx(Button, { size: "icon-sm", variant: "ghost", icon: collapsed ? "chevron-down" : "chevron-up", "aria-label": collapsed ? "Show steps" : "Hide steps", "aria-expanded": !collapsed, "aria-controls": listId, onClick: () => setCollapsed(!collapsed) }))] })] }), _jsx(ProgressBar, { label: `${title}: ${finished} of ${steps.length} steps`, value: steps.length ? finished / steps.length : 0, appearance: failed ? "danger" : finished === steps.length ? "success" : "default" }), _jsx("ol", { id: listId, className: "nv-agent-progress__steps", hidden: collapsed, children: steps.map((s) => (_jsxs("li", { "data-status": s.status, "aria-current": s.status === "running" ? "step" : undefined, children: [_jsx("span", { className: "nv-agent-progress__icon", "data-ring": s.status === "running" && s.progress !== undefined ? "" : undefined, children: s.status === "running" && s.progress !== undefined ? _jsx(Ring, { value: s.progress }) : _jsx(Icon, { name: PROGRESS_ICON[s.status], className: s.status === "running" ? "nv-spin" : undefined }) }), _jsxs("div", { className: "nv-agent-progress__text", children: [_jsxs("span", { className: "nv-agent-progress__label", children: [s.label, _jsxs("span", { className: "nv-sr-only", children: [", ", PROGRESS_WORD[s.status]] })] }), s.detail && _jsx("span", { className: "nv-agent-progress__detail", children: s.detail })] })] }, s.id))) }), actions && !running && _jsx("footer", { className: "nv-agent-progress__foot", children: actions })] }));
}
/** Plays a list of steps on a timer and returns them ready for AgentProgress, with a ring on the
 *  running step. For demos, onboarding and mock-ups; a real agent should report its own steps. */
export function useStepRunner(labels, { stepDuration = 2400, completionDelay = 1000, onFinished, autoStart = true } = {}) {
    const [startedAt, setStartedAt] = useState(() => (autoStart ? Date.now() : undefined));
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
        if (startedAt === undefined || complete)
            return;
        const t = setInterval(() => setNow(Date.now()), 100);
        return () => clearInterval(t);
    }, [startedAt, complete]);
    useEffect(() => {
        if (!complete || finished.current)
            return;
        finished.current = true;
        const t = setTimeout(() => done.current?.(), completionDelay);
        return () => clearTimeout(t);
    }, [complete, completionDelay]);
    const index = Math.floor(elapsed / stepDuration);
    const steps = labels.map((label, i) => ({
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
/** The to-do list an agent writes for itself and ticks off as it works. Updates as tasks change. */
export function AgentTaskList({ tasks, title = "Tasks", defaultOpen = true, className }) {
    const [open, setOpen] = useState(defaultOpen);
    const id = useId();
    const done = tasks.filter((t) => t.status === "done").length;
    const doing = tasks.find((t) => t.status === "doing");
    return (_jsxs("div", { className: cx("nv-tasks", className), children: [_jsxs("button", { type: "button", className: "nv-tasks__head", "aria-expanded": open, "aria-controls": id, onClick: () => setOpen(!open), children: [_jsx(Icon, { name: "list" }), _jsx("span", { className: "nv-tasks__title", children: title }), " ", _jsxs("span", { className: "nv-tasks__count", children: [done, " of ", tasks.length, " done"] }), _jsx(Icon, { name: "chevron-down", className: "nv-tasks__chev" })] }), _jsx("span", { className: "nv-sr-only", role: "status", children: doing ? `Working on: ${doing.label}` : "" }), open && (_jsx("ul", { id: id, className: "nv-tasks__list", children: tasks.map((t) => (_jsxs("li", { "data-status": t.status, children: [_jsxs("span", { className: "nv-tasks__box", "aria-hidden": "true", children: [t.status === "done" && _jsx(Icon, { name: "check" }), t.status === "doing" && _jsx(Icon, { name: "loader", className: "nv-spin" }), t.status === "cancelled" && _jsx(Icon, { name: "minus" })] }), _jsxs("span", { className: "nv-tasks__label", children: [t.label, _jsxs("span", { className: "nv-sr-only", children: [", ", t.status === "todo" ? "to do" : t.status === "doing" ? "in progress" : t.status === "done" ? "done" : "cancelled"] })] }), t.owner && _jsx("span", { className: "nv-tasks__owner", children: t.owner })] }, t.id))) }))] }));
}
function Payload({ value }) {
    if (value === undefined || value === null)
        return null;
    if (typeof value === "string" || typeof value === "number")
        return _jsx("pre", { className: "nv-tool__code", children: String(value) });
    if (typeof value === "object" && "$$typeof" in value)
        return _jsx("div", { children: value });
    return _jsx("pre", { className: "nv-tool__code", children: JSON.stringify(value, null, 2) });
}
/** One tool the agent used: its name, status and time, with the input and output folded inside.
 *  Shows people exactly what the agent did on their behalf. */
export function ToolCall({ name, status, icon = "tool", input, output, error, durationMs, defaultOpen = false, className }) {
    const [open, setOpen] = useState(defaultOpen);
    const id = useId();
    const verb = status === "running" ? "Using" : status === "error" ? "Couldn’t use" : "Used";
    return (_jsxs("div", { className: cx("nv-tool", className), "data-status": status, children: [_jsxs("button", { type: "button", className: "nv-tool__head", "aria-expanded": open, "aria-controls": id, onClick: () => setOpen(!open), children: [_jsx("span", { className: "nv-tool__icon", children: _jsx(Icon, { name: status === "running" ? "loader" : icon, className: status === "running" ? "nv-spin" : undefined }) }), _jsxs("span", { className: "nv-tool__name", children: [verb, " ", _jsx("strong", { children: name })] }), " ", durationMs !== undefined && status !== "running" && _jsxs("span", { className: "nv-tool__time", children: [(durationMs / 1000).toFixed(1), "s"] }), status === "error" && _jsx(Icon, { name: "alert", className: "nv-tool__err" }), _jsx(Icon, { name: "chevron-down", className: "nv-tool__chev" })] }), open && (_jsxs("div", { id: id, className: "nv-tool__body", children: [input !== undefined && (_jsxs("div", { children: [_jsx("p", { className: "nv-tool__label", children: "Input" }), _jsx(Payload, { value: input })] })), status === "error" ? (_jsxs("div", { children: [_jsx("p", { className: "nv-tool__label", children: "Error" }), _jsx("p", { className: "nv-tool__error", children: error ?? "The tool returned an error." })] })) : output !== undefined ? (_jsxs("div", { children: [_jsx("p", { className: "nv-tool__label", children: "Output" }), _jsx(Payload, { value: output })] })) : (status === "running" && _jsx("p", { className: "nv-tool__wait", children: "Waiting for the result." }))] }))] }));
}
