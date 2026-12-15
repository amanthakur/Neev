"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import {} from "react";
import { cx } from "../lib/cx.js";
import { Icon } from "../lib/icons.js";
import { Button } from "../components/button.js";
import { AiLabel } from "./parts.js";
/** A border that turns in the AI colours while AI writes into a field, a card or a document, and
 *  settles into a hairline when it stops. It shows where the AI is working, so people know what
 *  will change. Only one at a time on a screen. */
export function GeneratingBorder({ active, children, radius = "lg", label = "AI is writing", className }) {
    return (_jsxs("div", { className: cx("nv-ai-border", className), "data-active": active ? "" : undefined, "data-radius": radius, "aria-busy": active || undefined, children: [_jsx("div", { className: "nv-ai-border__inner", children: children }), active && _jsx("span", { className: "nv-sr-only", children: label })] }));
}
/** A button that starts something AI does: “Summarise”, “Draft reply”, “Ask Neev”. Its gradient
 *  mark says AI before people read the words. Name the result, not the technology. */
export function AiButton({ appearance = "subtle", size = "md", working, icon = "spark", className, children, disabled, type = "button", ...props }) {
    return (_jsxs("button", { type: type, className: cx("nv-ai-button", className), "data-appearance": appearance, "data-size": size, "data-working": working ? "" : undefined, disabled: disabled || working, "aria-busy": working || undefined, ...props, children: [_jsx("span", { className: "nv-ai-button__mark", "aria-hidden": "true", children: _jsx(Icon, { name: icon }) }), children] }));
}
/** Names a skill or tool the AI used or will use, so people can see how it reached an answer and
 *  turn a skill off. Show them by the prompt box, or on a reply. */
export function AiSkillTag({ children, icon = "zap", onRemove, className }) {
    return (_jsxs("span", { className: cx("nv-ai-skill", className), children: [_jsx(Icon, { name: icon }), _jsx("span", { className: "nv-ai-skill__text", children: children }), onRemove && (_jsx("button", { type: "button", className: "nv-ai-skill__remove", "aria-label": `Turn off ${typeof children === "string" ? children : "skill"}`, onClick: onRemove, children: _jsx(Icon, { name: "close" }) }))] }));
}
/** An AI suggestion people review before it changes anything: accept it, edit it, ask for another,
 *  or discard it. Nothing changes until they choose. */
export function AiSuggestion({ title, children, original, onAccept, onDiscard, onRetry, onEdit, acceptLabel = "Use this", working, className }) {
    return (_jsx("section", { className: cx("nv-ai-suggestion", className), "aria-label": typeof title === "string" ? title : "AI suggestion", "aria-busy": working || undefined, children: _jsx(GeneratingBorder, { active: !!working, radius: "lg", children: _jsxs("div", { className: "nv-ai-suggestion__box", children: [_jsxs("header", { className: "nv-ai-suggestion__head", children: [_jsx(AiLabel, {}), _jsx("span", { className: "nv-ai-suggestion__title", children: title })] }), original && (_jsxs("div", { className: "nv-ai-suggestion__original", children: [_jsx("span", { className: "nv-sr-only", children: "Replaces: " }), _jsx("del", { children: original })] })), _jsx("div", { className: "nv-ai-suggestion__body", children: children }), _jsxs("div", { className: "nv-ai-suggestion__actions", children: [_jsx(Button, { size: "sm", variant: "primary", icon: "check", onClick: onAccept, disabled: working, children: acceptLabel }), onEdit && (_jsx(Button, { size: "sm", icon: "pen", onClick: onEdit, disabled: working, children: "Edit" })), onRetry && (_jsx(Button, { size: "sm", variant: "ghost", icon: "refresh", onClick: onRetry, disabled: working, children: "Try another" })), _jsx(Button, { size: "sm", variant: "ghost", onClick: onDiscard, children: "Discard" })] })] }) }) }));
}
