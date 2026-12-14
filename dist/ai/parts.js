"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useState } from "react";
import { cx } from "../lib/cx.js";
import { Icon } from "../lib/icons.js";
import { Button } from "../components/button.js";
import { Tooltip } from "../components/tooltip.js";
/* ---------- Disclosure ---------- */
/** The AI mark: a spark on the AI gradient. Use it as the assistant's avatar and on AI features. */
export function AiMark({ size = "md", className, label }) {
    return (_jsx("span", { className: cx("nv-ai-mark", className), "data-size": size, role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, children: _jsx(Icon, { name: "spark" }) }));
}
/** Says that something was made with AI, and that it can be wrong. Put it next to AI output. */
export function AiLabel({ children = "AI", note = "Made with AI. It can make mistakes, so check anything important.", className, }) {
    return (_jsx(Tooltip, { content: note, children: _jsxs("span", { className: cx("nv-ai-label", className), tabIndex: 0, "aria-label": `${typeof children === "string" ? children : "AI"}. ${note}`, children: [_jsx(Icon, { name: "spark" }), children] }) }));
}
/* ---------- Working ---------- */
/** What the AI is doing right now. Say what is actually happening: "Reading 3 contracts", not
 *  "Processing". Screen readers hear it as a polite status. */
export function AiStatus({ children = "Thinking", className }) {
    return (_jsxs("p", { className: cx("nv-ai-status", className), role: "status", children: [_jsx("span", { className: "nv-ai-status__orb", "aria-hidden": "true" }), _jsx("span", { children: children })] }));
}
/** The model's reasoning, folded away. Open while it streams, then it folds and says how long it took. */
export function Reasoning({ children, durationMs, streaming = false, className }) {
    const [open, setOpen] = useState(null);
    const isOpen = open ?? streaming;
    const seconds = durationMs ? Math.max(1, Math.round(durationMs / 1000)) : undefined;
    const id = useId();
    return (_jsxs("div", { className: cx("nv-reasoning", className), "data-open": isOpen || undefined, children: [_jsxs("button", { type: "button", "aria-expanded": isOpen, "aria-controls": id, onClick: () => setOpen(!isOpen), children: [_jsx(Icon, { name: "spark" }), streaming ? "Thinking" : seconds ? `Thought for ${seconds} second${seconds === 1 ? "" : "s"}` : "Reasoning", _jsx(Icon, { name: "chevron-down", className: "nv-reasoning__chev" })] }), isOpen && (_jsx("div", { id: id, className: "nv-reasoning__body", children: children }))] }));
}
const STEP_ICON = { running: "loader", done: "check", error: "alert" };
/** What an agent did, step by step: searching, reading, calling tools. Failed steps say why. */
export function AgentSteps({ steps, label = "Steps", className }) {
    if (!steps.length)
        return null;
    return (_jsx("ol", { className: cx("nv-steps", className), "aria-label": label, children: steps.map((s) => (_jsxs("li", { "data-status": s.status, children: [_jsx(Icon, { name: STEP_ICON[s.status], className: s.status === "running" ? "nv-spin" : undefined }), _jsxs("span", { className: "nv-steps__text", children: [_jsx("span", { children: s.label }), s.detail && _jsx("span", { className: "nv-steps__detail", children: s.detail })] }), _jsx("span", { className: "nv-sr-only", children: s.status === "running" ? ", in progress" : s.status === "done" ? ", done" : ", failed" })] }, s.id))) }));
}
const LEVEL = {
    high: { bars: 3, label: "High confidence", tone: "success" },
    medium: { bars: 2, label: "Medium confidence", tone: "warning" },
    low: { bars: 1, label: "Low confidence", tone: "danger" },
};
/** How sure the AI is, in words and in a three-step meter. Low confidence comes with a reason and a
 *  manual path, so weak answers never pass as strong ones. */
export function Confidence({ level, reason, action, className, }) {
    const l = LEVEL[level];
    return (_jsxs("div", { className: cx("nv-confidence", className), "data-tone": l.tone, children: [_jsxs("div", { className: "nv-confidence__top", children: [_jsx("span", { className: "nv-confidence__meter", "aria-hidden": "true", children: [1, 2, 3].map((n) => (_jsx("i", { "data-on": n <= l.bars || undefined }, n))) }), _jsx("span", { className: "nv-confidence__label", children: l.label })] }), reason && _jsx("p", { className: "nv-confidence__reason", children: reason }), action && _jsx("div", { className: "nv-confidence__action", children: action })] }));
}
/** AI suggests, people decide. Anything that matters waits here for a person to approve, change or
 *  turn it down, and the card says clearly what happened next. */
export function ApprovalCard({ title, description, children, risk = "reversible", state = "pending", onApprove, onReject, onEdit, approveLabel = "Approve", rejectLabel = "Not now", approvedMessage = "Approved.", rejectedMessage = "Nothing was changed.", className, ...props }) {
    const id = useId();
    return (_jsxs("section", { className: cx("nv-approval", className), "data-state": state, "aria-labelledby": id, ...props, children: [_jsxs("div", { className: "nv-approval__head", children: [_jsx(AiMark, { size: "sm" }), _jsxs("div", { className: "nv-approval__titles", children: [_jsx("p", { className: "nv-approval__eyebrow", children: "Needs your approval" }), _jsx("h3", { id: id, children: title }), description && _jsx("p", { className: "nv-approval__description", children: description })] })] }), children && _jsx("div", { className: "nv-approval__body", children: children }), risk === "irreversible" && state === "pending" && (_jsxs("p", { className: "nv-approval__risk", children: [_jsx(Icon, { name: "alert" }), "This can\u2019t be undone after you approve it."] })), state === "pending" ? (_jsxs("div", { className: "nv-approval__actions", children: [_jsx(Button, { variant: "ghost", onClick: onReject, children: rejectLabel }), onEdit && (_jsx(Button, { icon: "pen", onClick: onEdit, children: "Edit" })), _jsx(Button, { variant: "primary", onClick: onApprove, children: approveLabel })] })) : (_jsxs("p", { className: "nv-approval__result", role: "status", children: [_jsx(Icon, { name: state === "approved" ? "check-circle" : "close" }), state === "approved" ? approvedMessage : rejectedMessage] }))] }));
}
/** Suggested prompts, so nobody has to guess what to type, and the limits stated plainly. */
export function PromptSuggestions({ suggestions, onPick, limits, layout = "list", label = "Suggestions", className, }) {
    return (_jsxs("div", { className: cx("nv-prompts", className), "data-layout": layout, children: [_jsx("ul", { "aria-label": label, children: suggestions.map((s) => (_jsx("li", { children: _jsxs("button", { type: "button", onClick: () => onPick(s.prompt), children: [s.icon && layout !== "chips" && (_jsx("span", { className: "nv-prompts__icon", "aria-hidden": "true", children: _jsx(Icon, { name: s.icon }) })), _jsx("span", { className: "nv-prompts__text", children: s.label ?? s.prompt }), layout === "list" && _jsx(Icon, { name: "arrow-right", className: "nv-prompts__go" })] }) }, s.prompt))) }), limits && limits.length > 0 && (_jsx("ul", { className: "nv-prompts__limits", "aria-label": "What it can\u2019t do", children: limits.map((l) => (_jsxs("li", { children: [_jsx(Icon, { name: "info" }), l] }, l))) }))] }));
}
