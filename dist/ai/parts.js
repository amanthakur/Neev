"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useState } from "react";
import { cx } from "../lib/cx.js";
import { Icon } from "../lib/icons.js";
import { Button } from "../components/button.js";
import { Tooltip } from "../components/tooltip.js";
import { WorkMark } from "./work.js";
/* ---------- Disclosure ---------- */
/** The assistant's mark: a doorway cut from a printing block. Pass your own mark as children. Use it
 *  where people need to know who they are talking to, not beside every sentence. */
export function AiMark({ size = "md", className, label, children }) {
    return (_jsx("span", { className: cx("nv-ai-mark", className), "data-size": size, role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, children: children ?? (_jsxs("svg", { viewBox: "0 0 32 32", children: [_jsx("path", { className: "nv-ai-mark__arch", d: "M7.5 25V15.5a8.500 8.500 0 0 1 17 0V25z" }), _jsx("path", { className: "nv-ai-mark__door", d: "M13 25v-9.200a3 3 0 0 1 6 0V25z" })] })) }));
}
/** Says that something was made with AI, and that it can be wrong. Put it next to AI output. */
export function AiLabel({ children = "AI", note = "Made with AI. It can make mistakes, so check anything important.", className, }) {
    return (_jsx(Tooltip, { content: note, children: _jsx("span", { className: cx("nv-ai-label", className), tabIndex: 0, "aria-label": `${typeof children === "string" ? children : "AI"}. ${note}`, children: children }) }));
}
/* ---------- Working ---------- */
/** What the AI is doing right now. Say what is actually happening: "Reading 3 contracts", not
 *  "Processing". Screen readers hear it as a polite status. */
export function AiStatus({ children = "Thinking", className }) {
    return (_jsxs("p", { className: cx("nv-ai-status", className), role: "status", children: [_jsx(WorkMark, {}), _jsx("span", { children: children })] }));
}
/** The model's reasoning, folded away. Open while it streams, then it folds and says how long it took. */
export function Reasoning({ children, durationMs, streaming = false, className }) {
    const [open, setOpen] = useState(null);
    const isOpen = open ?? streaming;
    const seconds = durationMs ? Math.max(1, Math.round(durationMs / 1000)) : undefined;
    const id = useId();
    return (_jsxs("div", { className: cx("nv-reasoning", className), "data-open": isOpen || undefined, children: [_jsxs("button", { type: "button", "aria-expanded": isOpen, "aria-controls": id, onClick: () => setOpen(!isOpen), children: [streaming ? _jsx(WorkMark, {}) : _jsx(Icon, { name: "check" }), streaming ? "Thinking" : seconds ? `Thought for ${seconds} second${seconds === 1 ? "" : "s"}` : "Reasoning", _jsx(Icon, { name: "chevron-down", className: "nv-reasoning__chev" })] }), isOpen && (_jsx("div", { id: id, className: "nv-reasoning__body", children: children }))] }));
}
const STEP_ICON = { running: "loader", done: "check", error: "alert" };
/** What an agent did, step by step: searching, reading, calling tools. Failed steps say why. */
export function AgentSteps({ steps, label = "Steps", className }) {
    if (!steps.length)
        return null;
    return (_jsx("ol", { className: cx("nv-steps", className), "aria-label": label, children: steps.map((s) => (_jsxs("li", { "data-status": s.status, children: [_jsx(Icon, { name: STEP_ICON[s.status], className: s.status === "running" ? "nv-spin" : undefined }), _jsxs("span", { className: "nv-steps__text", children: [_jsx("span", { children: s.label }), s.detail && _jsx("span", { className: "nv-steps__detail", children: s.detail })] }), _jsx("span", { className: "nv-sr-only", children: s.status === "running" ? ", in progress" : s.status === "done" ? ", done" : ", failed" })] }, s.id))) }));
}
const LEVEL = {
    high: { label: "Sure", icon: "check" },
    medium: { label: "Fairly sure", icon: "info" },
    low: { label: "Not sure", icon: "alert" },
};
/** How sure the AI is, in plain words, and why. A score or a meter looks exact when it isn't, so
 *  give the reason and a way to check. */
export function Confidence({ level, label, reason, action, className, }) {
    const l = LEVEL[level];
    return (_jsxs("div", { className: cx("nv-confidence", className), "data-level": level, children: [_jsxs("p", { className: "nv-confidence__label", children: [_jsx(Icon, { name: l.icon }), label ?? l.label] }), reason && _jsx("p", { className: "nv-confidence__reason", children: reason }), action && _jsx("div", { className: "nv-confidence__action", children: action })] }));
}
/** AI suggests, people decide. Anything that matters waits here for a person to approve, change or
 *  turn it down, and the card says clearly what happened next. */
export function ApprovalCard({ title, description, children, risk = "reversible", state = "pending", onApprove, onReject, onEdit, approveLabel = "Approve", rejectLabel = "Not now", approvedMessage = "Approved.", rejectedMessage = "Nothing was changed.", className, ...props }) {
    const id = useId();
    return (_jsxs("section", { className: cx("nv-approval", className), "data-state": state, "aria-labelledby": id, ...props, children: [_jsxs("div", { className: "nv-approval__head", children: [_jsx("h3", { id: id, children: title }), state === "pending" && _jsx("span", { className: "nv-approval__wait", children: "Waiting for you" }), description && _jsx("p", { className: "nv-approval__description", children: description })] }), children && _jsx("div", { className: "nv-approval__body", children: children }), risk === "irreversible" && state === "pending" && (_jsxs("p", { className: "nv-approval__risk", children: [_jsx(Icon, { name: "alert" }), "This can\u2019t be undone after you approve it."] })), state === "pending" ? (_jsxs("div", { className: "nv-approval__actions", children: [_jsx(Button, { variant: "primary", onClick: onApprove, children: approveLabel }), onEdit && _jsx(Button, { onClick: onEdit, children: "Edit first" }), _jsx(Button, { variant: "ghost", onClick: onReject, children: rejectLabel })] })) : (_jsxs("p", { className: "nv-approval__result", role: "status", children: [_jsx(Icon, { name: state === "approved" ? "check-circle" : "close" }), state === "approved" ? approvedMessage : rejectedMessage] }))] }));
}
/** Suggested prompts, so nobody has to guess what to type, and the limits stated plainly. */
export function PromptSuggestions({ suggestions, onPick, limits, layout = "list", label = "Suggestions", className, }) {
    return (_jsxs("div", { className: cx("nv-prompts", className), "data-layout": layout, children: [_jsx("ul", { "aria-label": label, children: suggestions.map((s) => (_jsx("li", { children: _jsxs("button", { type: "button", onClick: () => onPick(s.prompt), children: [s.icon && layout !== "chips" && (_jsx(Icon, { name: s.icon, className: "nv-prompts__icon" })), _jsx("span", { className: "nv-prompts__text", children: s.label ?? s.prompt }), layout === "list" && _jsx(Icon, { name: "arrow-right", className: "nv-prompts__go" })] }) }, s.prompt))) }), limits && limits.length > 0 && (_jsx("ul", { className: "nv-prompts__limits", "aria-label": "What it can\u2019t do", children: limits.map((l) => (_jsxs("li", { children: [_jsx(Icon, { name: "info" }), l] }, l))) }))] }));
}
