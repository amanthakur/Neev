"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import {} from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { Icon } from "../lib/icons.js";
import { Avatar } from "./images.js";
/** One comment in a discussion, with its author, time, actions and replies. Use a list of them
 *  under an order, a task or a document. */
export function Comment({ author, role, time, edited, restrictedTo, children, actions, saving, error, replies, highlighted, id, className }) {
    const tr = useLabels();
    return (_jsxs("article", { id: id, className: cx("nv-comment", className), "data-highlighted": highlighted ? "" : undefined, "data-saving": saving ? "" : undefined, "aria-label": tr("Comment by {name}", { name: author.name }), children: [_jsx(Avatar, { name: author.name, src: author.src, size: "md", decorative: true }), _jsxs("div", { className: "nv-comment__main", children: [_jsxs("header", { className: "nv-comment__head", children: [author.href ? (_jsx("a", { className: "nv-comment__author", href: author.href, children: author.name })) : (_jsx("span", { className: "nv-comment__author", children: author.name })), role && _jsx("span", { className: "nv-comment__role", children: role }), time && _jsx("span", { className: "nv-comment__time", children: time }), edited && _jsx("span", { className: "nv-comment__edited", children: tr("Edited") }), restrictedTo && (_jsxs("span", { className: "nv-comment__restricted", children: [_jsx(Icon, { name: "lock" }), restrictedTo] }))] }), _jsx("div", { className: "nv-comment__body", children: children }), saving && (_jsx("p", { className: "nv-comment__state", role: "status", children: tr("Sending…") })), error ? (_jsxs("div", { className: "nv-comment__error", role: "alert", children: [_jsx(Icon, { name: "alert-circle" }), _jsx("span", { children: error.message }), error.actions.map((a) => (_jsx("button", { type: "button", className: "nv-comment__action", onClick: a.onClick, children: a.label }, a.label)))] })) : (!saving &&
                        actions &&
                        actions.length > 0 && (_jsx("div", { className: "nv-comment__actions", children: actions.map((a) => (_jsx("button", { type: "button", className: "nv-comment__action", onClick: a.onClick, "aria-pressed": a.pressed, children: a.label }, a.label))) }))), replies && _jsx("div", { className: "nv-comment__replies", children: replies })] })] }));
}
