"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useId } from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { Icon } from "../lib/icons.js";
import { Popup } from "./overlays.js";
const ICONS = { info: "info", success: "check-circle", warning: "alert", danger: "alert-circle", discovery: "bell" };
function Actions({ actions, className }) {
    if (!actions?.length)
        return null;
    return (_jsx("div", { className: className, children: actions.map((a) => a.href ? (_jsx("a", { href: a.href, className: "nv-message-action", children: a.label }, a.label)) : (_jsx("button", { type: "button", className: "nv-message-action", onClick: a.onClick, children: a.label }, a.label))) }));
}
/** A full-width message at the very top of the page, for something that affects everything people
 *  do: an outage, a billing problem, maintenance tonight. Only one at a time. */
export function Banner({ tone = "warning", children, icon, action, onDismiss, className }) {
    const tr = useLabels();
    const problem = tone !== "announcement";
    return (_jsxs("div", { className: cx("nv-banner", className), "data-tone": tone, role: problem ? "alert" : "status", children: [_jsx(Icon, { name: icon ?? (tone === "danger" ? "alert-circle" : tone === "warning" ? "alert" : "bell"), className: "nv-banner__icon" }), _jsxs("p", { className: "nv-banner__text", children: [children, action && (_jsxs(_Fragment, { children: [" ", action.href ? (_jsx("a", { className: "nv-banner__action", href: action.href, children: action.label })) : (_jsx("button", { type: "button", className: "nv-banner__action", onClick: action.onClick, children: action.label }))] }))] }), onDismiss && !problem && (_jsx("button", { type: "button", className: "nv-banner__close", "aria-label": tr("Dismiss"), onClick: onDismiss, children: _jsx(Icon, { name: "close" }) }))] }));
}
/** A message about part of a page, shown in that part: a warning above a form, a tip in an
 *  empty list, a success note after an import. It stays until the situation changes. */
export function SectionMessage({ tone = "info", title, children, icon, actions, onDismiss, className }) {
    const tr = useLabels();
    const titleId = useId();
    return (_jsxs("section", { className: cx("nv-section-message", className), "data-tone": tone, "aria-labelledby": title ? titleId : undefined, children: [_jsx(Icon, { name: icon ?? ICONS[tone], className: "nv-section-message__icon" }), _jsxs("div", { className: "nv-section-message__body", children: [title && (_jsx("h3", { id: titleId, className: "nv-section-message__title", children: title })), children && _jsx("div", { className: "nv-section-message__text", children: children }), _jsx(Actions, { actions: actions, className: "nv-section-message__actions" })] }), onDismiss && (_jsx("button", { type: "button", className: "nv-section-message__close", "aria-label": tr("Dismiss"), onClick: onDismiss, children: _jsx(Icon, { name: "close" }) }))] }));
}
/** A small message next to the thing it's about, like “2 problems” beside a table row. Pressing it
 *  opens the details. Use it where a section message would take too much room. */
export function InlineMessage({ tone = "info", title, children, secondaryText, className }) {
    return (_jsx(Popup, { label: title, placement: { side: "bottom", align: "start" }, trigger: (props) => (_jsxs("button", { ...props, type: "button", className: cx("nv-inline-message", className), "data-tone": tone, children: [_jsx(Icon, { name: ICONS[tone] }), _jsx("span", { className: "nv-inline-message__title", children: title }), secondaryText && _jsx("span", { className: "nv-inline-message__secondary", children: secondaryText })] })), children: _jsx("div", { className: "nv-inline-message__content", children: children }) }));
}
