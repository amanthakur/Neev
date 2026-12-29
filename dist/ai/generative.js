"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import {} from "react";
import { cx } from "../lib/cx.js";
import { Icon } from "../lib/icons.js";
import { Button } from "../components/button.js";
import { WorkMark } from "./work.js";
/** Marks the field, card or document that AI is writing into. A small tag on its edge says so, and
 *  goes away when it stops. For text that arrives as people watch, use WritingInPlace. */
export function GeneratingBorder({ active, children, radius = "lg", label = "AI is writing", className }) {
    return (_jsxs("div", { className: cx("nv-ai-border", className), "data-active": active ? "" : undefined, "data-radius": radius, "aria-busy": active || undefined, children: [children, active && (_jsxs("span", { className: "nv-ai-border__tag", role: "status", children: [_jsx(WorkMark, {}), _jsx("span", { children: label })] }))] }));
}
/** A button that starts something AI does: “Summarise notes”, “Draft a reply”. It looks like any
 *  other button, because the words say what people get. While it works, the arch moves. */
export function AiButton({ appearance = "subtle", size = "md", working, icon, className, children, onClick, ...props }) {
    return (_jsxs(Button, { ...props, className: cx("nv-ai-button", className), variant: appearance === "bold" ? "primary" : "secondary", size: size, icon: working ? undefined : icon, "aria-disabled": working || undefined, "aria-busy": working || undefined, onClick: (e) => (working ? e.preventDefault() : onClick?.(e)), children: [working && _jsx(WorkMark, {}), children] }));
}
/** Names a skill or tool the AI used or will use, so people can see how it reached an answer and
 *  turn a skill off. Show them by the prompt box, or on a reply. */
export function AiSkillTag({ children, icon, onRemove, className }) {
    return (_jsxs("span", { className: cx("nv-ai-skill", className), children: [icon && _jsx(Icon, { name: icon }), _jsx("span", { className: "nv-ai-skill__text", children: children }), onRemove && (_jsx("button", { type: "button", className: "nv-ai-skill__remove", "aria-label": `Turn off ${typeof children === "string" ? children : "skill"}`, onClick: onRemove, children: _jsx(Icon, { name: "close" }) }))] }));
}
/** An AI suggestion people review before it changes anything: accept it, edit it, ask for another,
 *  or discard it. Nothing changes until they choose. */
export function AiSuggestion({ title, children, original, onAccept, onDiscard, onRetry, onEdit, acceptLabel = "Use this", discardLabel = "Discard", working, className }) {
    // While the AI writes, the buttons stay in reach of the keyboard but do nothing.
    const idle = (act) => () => {
        if (!working)
            act?.();
    };
    return (_jsx("section", { className: cx("nv-ai-suggestion", className), "aria-label": typeof title === "string" ? title : "AI suggestion", "aria-busy": working || undefined, children: _jsx(GeneratingBorder, { active: !!working, radius: "lg", children: _jsxs("div", { className: "nv-ai-suggestion__box", children: [_jsxs("header", { className: "nv-ai-suggestion__head", children: [_jsx("span", { className: "nv-ai-suggestion__title", children: title }), _jsx("span", { className: "nv-ai-suggestion__by", children: "Written by AI" })] }), original && (_jsxs("div", { className: "nv-ai-suggestion__original", children: [_jsx("span", { className: "nv-sr-only", children: "Replaces: " }), _jsx("del", { children: original })] })), _jsx("div", { className: "nv-ai-suggestion__body", children: children }), _jsxs("div", { className: "nv-ai-suggestion__actions", children: [_jsx(Button, { size: "sm", variant: "primary", onClick: idle(onAccept), "aria-disabled": working || undefined, children: acceptLabel }), onEdit && (_jsx(Button, { size: "sm", onClick: idle(onEdit), "aria-disabled": working || undefined, children: "Edit" })), onRetry && (_jsx(Button, { size: "sm", variant: "ghost", onClick: idle(onRetry), "aria-disabled": working || undefined, children: "Try another" })), _jsx(Button, { size: "sm", variant: "ghost", onClick: onDiscard, children: discardLabel })] })] }) }) }));
}
