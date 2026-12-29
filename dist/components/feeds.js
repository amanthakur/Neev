"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import {} from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { Icon } from "../lib/icons.js";
import { Avatar } from "./images.js";
/** What happened, newest first: who did what, and when. Use it on an order, a customer or a
 *  project to show its history. */
export function ActivityFeed({ items, label, connected = true, className }) {
    const tr = useLabels();
    return (_jsx("ol", { className: cx("nv-activity", className), "aria-label": label, "data-connected": connected ? "" : undefined, children: items.map((it) => (_jsxs("li", { className: "nv-activity__item", "data-unread": it.unread ? "" : undefined, children: [_jsx("span", { className: "nv-activity__mark", children: it.actor ? (_jsx(Avatar, { name: it.actor.name, src: it.actor.src, size: "md", decorative: true })) : (_jsx("span", { className: "nv-activity__icon", "aria-hidden": "true", children: _jsx(Icon, { name: it.icon ?? "zap" }) })) }), _jsxs("div", { className: "nv-activity__body", children: [_jsxs("p", { className: "nv-activity__line", children: [it.actor && _jsx("strong", { className: "nv-activity__actor", children: it.actor.name }), " ", it.action, _jsx("span", { className: "nv-activity__time", children: it.time }), it.unread && _jsx("span", { className: "nv-sr-only", children: tr(", unread") })] }), it.content && _jsx("div", { className: "nv-activity__content", children: it.content })] })] }, it.id))) }));
}
/** A list of notifications with unread ones marked, usually inside a Popup from a bell button. */
export function NotificationList({ items, onMarkAllRead, onOpen, title: titleProp, empty: emptyProp, footer, className }) {
    const tr = useLabels();
    const title = titleProp === undefined ? tr("Notifications") : titleProp;
    const empty = emptyProp === undefined ? tr("You’re all caught up.") : emptyProp;
    const unread = items.filter((i) => i.unread).length;
    return (_jsxs("section", { className: cx("nv-notifications", className), "aria-label": title, children: [_jsxs("header", { className: "nv-notifications__head", children: [_jsxs("h2", { className: "nv-notifications__title", children: [title, unread > 0 && (_jsxs(_Fragment, { children: [" ", _jsxs("span", { className: "nv-notifications__count", children: [unread, " ", tr("unread")] })] }))] }), onMarkAllRead && unread > 0 && (_jsx("button", { type: "button", className: "nv-notifications__all", onClick: onMarkAllRead, children: tr("Mark all as read") }))] }), items.length === 0 ? (_jsx("p", { className: "nv-notifications__empty", children: empty })) : (_jsx("ul", { className: "nv-notifications__list", children: items.map((n) => {
                    const inner = (_jsxs(_Fragment, { children: [n.actor ? (_jsx(Avatar, { name: n.actor.name, src: n.actor.src, size: "md", decorative: true })) : (_jsx("span", { className: "nv-notifications__icon", "data-tone": n.tone ?? "neutral", "aria-hidden": "true", children: _jsx(Icon, { name: n.icon ?? "bell" }) })), _jsxs("span", { className: "nv-notifications__text", children: [_jsx("span", { className: "nv-notifications__item-title", children: n.title }), n.body && _jsx("span", { className: "nv-notifications__body", children: n.body }), _jsx("span", { className: "nv-notifications__time", children: n.time })] }), n.unread && (_jsx("span", { className: "nv-notifications__dot", children: _jsx("span", { className: "nv-sr-only", children: tr("Unread") }) }))] }));
                    const open = () => {
                        onOpen?.(n.id);
                        n.onClick?.();
                    };
                    return (_jsx("li", { "data-unread": n.unread ? "" : undefined, children: n.href ? (_jsx("a", { className: "nv-notifications__item", href: n.href, onClick: open, children: inner })) : (_jsx("button", { type: "button", className: "nv-notifications__item", onClick: open, children: inner })) }, n.id));
                }) })), footer && _jsx("footer", { className: "nv-notifications__foot", children: footer })] }));
}
