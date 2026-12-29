"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useId, useMemo } from "react";
import { cx } from "../lib/cx.js";
import { label as labelOf, useLabels } from "../lib/labels.js";
import { Icon } from "../lib/icons.js";
import { Button } from "../components/button.js";
import { StepMark, WorkIndicator, WorkMark } from "./work.js";
import { diffWords } from "./diff.js";
const WIDTHS = ["94%", "88%", "97%", "62%"];
/** Text that arrives where it will live, with the space it needs already held open, so the page
 *  does not jump. Screen readers hear that it started, and can read the text when it is done. */
export function WritingInPlace({ text, writing, lines = 2, label: labelProp, onStop, className, ...props }) {
    const tr = useLabels();
    const label = labelProp === undefined ? tr("Writing") : labelProp;
    return (_jsxs("div", { className: cx("nv-writing", className), "aria-busy": writing || undefined, ...props, children: [_jsxs("p", { className: "nv-writing__text", children: [text, writing && _jsx("span", { className: "nv-writing__caret", "aria-hidden": "true" })] }), writing && lines > 0 && (_jsx("div", { className: "nv-writing__lines", "aria-hidden": "true", children: Array.from({ length: lines }, (_, i) => (_jsx("span", { style: { width: i === lines - 1 ? WIDTHS[3] : WIDTHS[i % 3] } }, i))) })), writing && (_jsxs("div", { className: "nv-writing__foot", children: [_jsx(WorkIndicator, { children: label }), onStop && (_jsx(Button, { size: "sm", onClick: onStop, children: tr("Stop") }))] }))] }));
}
/** The document a chat is working on, kept beside the conversation. The chat explains; the canvas
 *  holds the result, so nobody scrolls back through messages to find the latest version. */
export function DocumentCanvas({ title, meta, actions, onClose, closeLabel: closeLabelProp, working, className, children, ...props }) {
    const tr = useLabels();
    const closeLabel = closeLabelProp === undefined ? tr("Back to chat") : closeLabelProp;
    return (_jsxs("section", { className: cx("nv-canvas", className), "aria-label": title, ...props, children: [_jsxs("header", { className: "nv-canvas__bar", children: [onClose && _jsx(Button, { variant: "ghost", size: "icon-sm", icon: "chevron-left", "aria-label": closeLabel, onClick: onClose }), _jsx("strong", { className: "nv-canvas__title", children: title }), meta && _jsx("span", { className: "nv-canvas__meta", children: meta }), actions && _jsx("div", { className: "nv-canvas__actions", children: actions })] }), working && (_jsxs("div", { className: "nv-canvas__working", children: [_jsx(WorkMark, {}), _jsx("span", { role: "status", children: working })] })), _jsx("div", { className: "nv-canvas__scroll", tabIndex: 0, role: "region", "aria-label": tr("{title}, document", { title }), children: _jsx("article", { className: "nv-canvas__page", children: children }) })] }));
}
/** One edit to a piece of text, shown word by word inside the text itself. People keep it or undo
 *  it, and can change their mind after. */
export function ChangeReview({ before, after, state = "pending", onKeep, onUndo, by: byProp, reason, className, ...props }) {
    const tr = useLabels();
    const by = byProp === undefined ? tr("AI") : byProp;
    const parts = useMemo(() => diffWords(before, after), [before, after]);
    return (_jsxs("div", { className: cx("nv-review", className), "data-state": state, ...props, children: [_jsx("p", { className: "nv-review__text", children: state === "kept"
                    ? after
                    : state === "undone"
                        ? before
                        : parts.map((p, i) => p.type === "same" ? (_jsx("span", { children: p.text }, i)) : p.type === "add" ? (_jsxs("ins", { children: [_jsxs("span", { className: "nv-sr-only", children: [tr("Added:"), " "] }), p.text] }, i)) : (_jsxs("del", { children: [_jsxs("span", { className: "nv-sr-only", children: [tr("Removed:"), " "] }), p.text] }, i))) }), _jsxs("div", { className: "nv-review__bar", children: [_jsx("span", { role: "status", children: state === "pending" ? (reason ? _jsxs(_Fragment, { children: [reason, tr(", by"), " ", by] }) : tr("Changed by {by}", { by })) : state === "kept" ? tr("Change kept") : tr("Change undone") }), _jsxs("div", { children: [state !== "undone" && (_jsx(Button, { size: "sm", variant: "ghost", onClick: onUndo, children: tr("Undo") })), state !== "kept" && (_jsx(Button, { size: "sm", onClick: onKeep, children: state === "undone" ? tr("Use it again") : tr("Keep") }))] })] })] }));
}
const RUN_TEXT = { done: labelOf("Done"), running: labelOf("In progress"), waiting: labelOf("Waiting for you"), failed: labelOf("Failed") };
/** What an agent did while nobody was watching, in order, with what came of each step. Put the
 *  decision it is waiting for in `children`, right under the step that needs it. */
export function RunHistory({ events, label: labelProp, className, children, ...props }) {
    const tr = useLabels();
    const label = labelProp === undefined ? tr("What the agent did") : labelProp;
    return (_jsxs("div", { className: cx("nv-run", className), ...props, children: [_jsx("ol", { "aria-label": label, children: events.map((e) => (_jsxs("li", { "data-status": e.status, children: [_jsx(StepMark, { status: e.status === "failed" ? "error" : e.status }), _jsxs("div", { className: "nv-run__text", children: [_jsxs("p", { className: "nv-run__title", children: [e.title, _jsxs("span", { className: "nv-sr-only", children: [", ", tr(RUN_TEXT[e.status]).toLowerCase()] })] }), e.detail && _jsx("p", { className: "nv-run__detail", children: e.detail }), e.action && _jsx("div", { className: "nv-run__action", children: e.action })] }), e.time && _jsx("time", { children: e.time })] }, e.id))) }), children && _jsx("div", { className: "nv-run__decision", children: children })] }));
}
/** The few things waiting for a person. Start an assistant with this instead of a blank box: people
 *  see what is ready before they have to think of a question. */
export function NeedsYou({ items, label: labelProp, empty: emptyProp, className }) {
    const tr = useLabels();
    const label = labelProp === undefined ? tr("Needs you") : labelProp;
    const empty = emptyProp === undefined ? tr("Nothing is waiting for you.") : emptyProp;
    const id = useId();
    if (!items.length)
        return _jsx("p", { className: cx("nv-needs__empty", className), children: empty });
    return (_jsx("ul", { className: cx("nv-needs", className), "aria-label": label, children: items.map((i) => {
            const inner = (_jsxs(_Fragment, { children: [_jsxs("span", { className: "nv-needs__text", children: [_jsx("strong", { children: i.title }), i.detail && _jsx("span", { id: `${id}-${i.id}`, children: i.detail })] }), _jsx(Icon, { name: "chevron-right" })] }));
            const described = i.detail ? `${id}-${i.id}` : undefined;
            return (_jsx("li", { children: i.href ? (_jsx("a", { className: "nv-needs__item", href: i.href, "aria-describedby": described, children: inner })) : (_jsx("button", { type: "button", className: "nv-needs__item", onClick: i.onSelect, "aria-describedby": described, children: inner })) }, i.id));
        }) }));
}
