"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useState } from "react";
import { cx } from "../lib/cx.js";
import { label as labelOf, useLabels } from "../lib/labels.js";
import { useHeightMotion } from "../lib/motion.js";
import { Icon } from "../lib/icons.js";
import { Button } from "../components/button.js";
import { NeevIconArt } from "../components/brand.js";
import { Tooltip } from "../components/tooltip.js";
import { StepMark, WorkMark } from "./work.js";
/* ---------- Disclosure ---------- */
/** The assistant's mark: Neev's arch on its black tile. Pass your own mark as children. Use it
 *  where people need to know who they are talking to, not beside every sentence. */
export function AiMark({ size = "md", className, label, children }) {
    return (_jsx("span", { className: cx("nv-ai-mark", className), "data-size": size, "data-neev": children ? undefined : "", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, children: children ?? (_jsx("svg", { viewBox: "0 0 170 170", children: _jsx(NeevIconArt, { detailed: size === "lg" }) })) }));
}
/** Says that something was made with AI, and that it can be wrong. Put it next to AI output. */
export function AiLabel({ children: childrenProp, note: noteProp, className, }) {
    const tr = useLabels();
    const children = childrenProp === undefined ? tr("AI") : childrenProp;
    const note = noteProp === undefined ? tr("Made with AI. It can make mistakes, so check anything important.") : noteProp;
    return (_jsx(Tooltip, { content: note, children: _jsx("span", { className: cx("nv-ai-label", className), tabIndex: 0, "aria-label": `${typeof children === "string" ? children : tr("AI")}. ${note}`, children: children }) }));
}
/* ---------- Working ---------- */
/** What the AI is doing right now. Say what is actually happening: "Reading 3 contracts", not
 *  "Processing". Screen readers hear it as a polite status. */
export function AiStatus({ children: childrenProp, className }) {
    const tr = useLabels();
    const children = childrenProp === undefined ? tr("Thinking") : childrenProp;
    return (_jsxs("p", { className: cx("nv-ai-status", className), role: "status", children: [_jsx(WorkMark, {}), _jsx("span", { children: children })] }));
}
/** The model's reasoning, folded away. Open while it streams, then it folds and says how long it took. */
export function Reasoning({ children, durationMs, streaming = false, className }) {
    const tr = useLabels();
    const [open, setOpen] = useState(null);
    const isOpen = open ?? streaming;
    const seconds = durationMs ? Math.max(1, Math.round(durationMs / 1000)) : undefined;
    const id = useId();
    const fold = useHeightMotion(isOpen);
    return (_jsxs("div", { ref: fold, className: cx("nv-reasoning", className), "data-open": isOpen || undefined, children: [_jsxs("button", { type: "button", "aria-expanded": isOpen, "aria-controls": id, onClick: () => setOpen(!isOpen), children: [streaming && _jsx(WorkMark, {}), streaming ? tr("Thinking") : seconds ? (seconds === 1 ? tr("Thought for 1 second") : tr("Thought for {seconds} seconds", { seconds })) : tr("Reasoning"), _jsx(Icon, { name: "chevron-right", className: "nv-reasoning__chev" })] }), isOpen && (_jsx("div", { id: id, className: "nv-reasoning__body", children: children }))] }));
}
/** What an agent did, step by step: searching, reading, calling tools. Failed steps say why. */
export function AgentSteps({ steps, label: labelProp, className }) {
    const tr = useLabels();
    const label = labelProp === undefined ? tr("Steps") : labelProp;
    if (!steps.length)
        return null;
    return (_jsx("ol", { className: cx("nv-steps", className), "aria-label": label, children: steps.map((s) => (_jsxs("li", { "data-status": s.status, children: [_jsx(StepMark, { status: s.status }), _jsxs("span", { className: "nv-steps__text", children: [_jsx("span", { children: s.label }), s.detail && _jsx("span", { className: "nv-steps__detail", children: s.detail })] }), _jsx("span", { className: "nv-sr-only", children: s.status === "running" ? tr(", in progress") : s.status === "done" ? tr(", done") : tr(", failed") })] }, s.id))) }));
}
const LEVEL = { high: labelOf("Sure"), medium: labelOf("Fairly sure"), low: labelOf("Not sure") };
/** How sure the AI is, in plain words, and why. A score or a meter looks exact when it isn't, so
 *  give the reason and a way to check. */
export function Confidence({ level, label, reason, action, className, }) {
    const tr = useLabels();
    return (_jsxs("div", { className: cx("nv-confidence", className), "data-level": level, children: [_jsx("p", { className: "nv-confidence__label", children: label ?? tr(LEVEL[level]) }), reason && _jsx("p", { className: "nv-confidence__reason", children: reason }), action && _jsx("div", { className: "nv-confidence__action", children: action })] }));
}
/** AI suggests, people decide. Anything that matters waits here for a person to approve, change or
 *  turn it down, and the card says clearly what happened next. */
export function ApprovalCard({ title, description, children, facts, risk = "reversible", state = "pending", onApprove, onReject, onEdit, editLabel: editLabelProp, approveLabel: approveLabelProp, rejectLabel: rejectLabelProp, approvedMessage: approvedMessageProp, rejectedMessage: rejectedMessageProp, className, ...props }) {
    const tr = useLabels();
    const editLabel = editLabelProp === undefined ? tr("Change") : editLabelProp;
    const approveLabel = approveLabelProp === undefined ? tr("Approve") : approveLabelProp;
    const rejectLabel = rejectLabelProp === undefined ? tr("Not now") : rejectLabelProp;
    const approvedMessage = approvedMessageProp === undefined ? tr("Approved.") : approvedMessageProp;
    const rejectedMessage = rejectedMessageProp === undefined ? tr("Nothing was changed.") : rejectedMessageProp;
    const id = useId();
    const fold = useHeightMotion(state);
    return (_jsxs("section", { ref: fold, className: cx("nv-approval", className), "data-state": state, "aria-labelledby": id, ...props, children: [_jsxs("div", { className: "nv-approval__head", children: [_jsx("h3", { id: id, children: title }), state === "pending" && _jsx("span", { className: "nv-sr-only", children: tr("Waiting for you") }), description && _jsx("p", { className: "nv-approval__description", children: description })] }), facts && facts.length > 0 && (_jsx("dl", { className: "nv-approval__facts", children: facts.map((f) => (_jsxs("div", { children: [_jsx("dt", { children: f.label }), _jsx("dd", { children: f.value })] }, f.label))) })), children && _jsx("div", { className: "nv-approval__body", children: children }), risk === "irreversible" && state === "pending" && _jsx("p", { className: "nv-approval__risk", children: tr("You can’t undo this after you approve it.") }), state === "pending" ? (_jsxs("div", { className: "nv-approval__actions", children: [_jsx(Button, { variant: "primary", onClick: onApprove, children: approveLabel }), onEdit && _jsx(Button, { onClick: onEdit, children: editLabel }), _jsx(Button, { variant: "ghost", onClick: onReject, children: rejectLabel })] })) : (_jsxs("p", { className: "nv-approval__result", role: "status", children: [_jsx(Icon, { name: state === "approved" ? "check" : "minus" }), state === "approved" ? approvedMessage : rejectedMessage] }))] }));
}
/** Suggested prompts, so nobody has to guess what to type, and the limits stated plainly. */
export function PromptSuggestions({ suggestions, onPick, limits, layout = "list", label: labelProp, className, }) {
    const tr = useLabels();
    const label = labelProp === undefined ? tr("Suggestions") : labelProp;
    return (_jsxs("div", { className: cx("nv-prompts", className), "data-layout": layout, children: [_jsx("ul", { "aria-label": label, children: suggestions.map((s) => (_jsx("li", { children: _jsxs("button", { type: "button", onClick: () => onPick(s.prompt), children: [s.icon && layout !== "chips" && (_jsx(Icon, { name: s.icon, className: "nv-prompts__icon" })), _jsx("span", { className: "nv-prompts__text", children: s.label ?? s.prompt }), layout === "list" && _jsx(Icon, { name: "arrow-right", className: "nv-prompts__go" })] }) }, s.prompt))) }), limits && limits.length > 0 && (_jsx("ul", { className: "nv-prompts__limits", "aria-label": tr("What it can’t do"), children: limits.map((l) => (_jsx("li", { children: l }, l))) }))] }));
}
