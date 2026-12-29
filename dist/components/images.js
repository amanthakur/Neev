"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { cx } from "../lib/cx.js";
import { label as labelOf, useLabels } from "../lib/labels.js";
import { Icon } from "../lib/icons.js";
import { Tooltip } from "./tooltip.js";
const PRESENCE_TEXT = { online: labelOf("online"), busy: labelOf("busy"), focus: labelOf("focusing"), offline: labelOf("offline") };
const STATUS_TEXT = { approved: labelOf("approved"), declined: labelOf("declined"), locked: labelOf("locked") };
const STATUS_ICON = { approved: "check", declined: "close", locked: "lock" };
/** Up to two letters from a name: "Meera Joshi" → "MJ", "Neev Studio" → "NS", "kabir" → "K". */
export function initials(name) {
    const words = name.trim().split(/\s+/).filter(Boolean);
    const letters = words.length > 1 ? words[0][0] + words[words.length - 1][0] : (words[0]?.[0] ?? "?");
    return letters.toUpperCase();
}
/** A picture of a person or thing, or their initials when there is no picture or it fails to load. */
export function Avatar({ name, src, size = "md", appearance = "circle", presence, status, href, onClick, decorative, className }) {
    const tr = useLabels();
    const [failed, setFailed] = useState(false);
    const extra = [presence && tr(PRESENCE_TEXT[presence]), status && tr(STATUS_TEXT[status])].filter(Boolean).join(", ");
    const label = extra ? `${name} (${extra})` : name;
    const face = src && !failed ? (_jsx("img", { className: "nv-avatar__img", src: src, alt: "", onError: () => setFailed(true), loading: "lazy", decoding: "async" })) : (_jsx("span", { className: "nv-avatar__initials", "aria-hidden": "true", children: appearance === "square" && size === "xs" ? initials(name)[0] : initials(name) }));
    const inner = (_jsxs(_Fragment, { children: [face, presence && _jsx("span", { className: "nv-avatar__presence", "data-presence": presence, "aria-hidden": "true" }), status && (_jsx("span", { className: "nv-avatar__status", "data-status": status, "aria-hidden": "true", children: _jsx(Icon, { name: STATUS_ICON[status] }) }))] }));
    const common = {
        className: cx("nv-avatar", className),
        "data-size": size,
        "data-shape": appearance,
    };
    if (href) {
        return (_jsx("a", { ...common, href: href, "aria-label": label, children: inner }));
    }
    if (onClick) {
        return (_jsx("button", { ...common, type: "button", onClick: onClick, "aria-label": label, children: inner }));
    }
    return (_jsx("span", { ...common, role: decorative ? undefined : "img", "aria-label": decorative ? undefined : label, "aria-hidden": decorative || undefined, children: inner }));
}
/** Several avatars together: who is on a team, watching an order, or editing now. */
export function AvatarGroup({ people, size = "md", max = 5, appearance = "stack", label: labelProp, className }) {
    const tr = useLabels();
    const label = labelProp === undefined ? tr("People") : labelProp;
    const shown = people.length > max ? people.slice(0, max - 1) : people;
    const rest = people.slice(shown.length);
    return (_jsxs("ul", { className: cx("nv-avatar-group", className), "data-appearance": appearance, "data-size": size, "aria-label": `${label}: ${people.length}`, children: [shown.map((p, i) => (_jsx("li", { children: _jsx(Tooltip, { content: p.name, children: _jsx(Avatar, { name: p.name, src: p.src, href: p.href, presence: p.presence, size: size }) }) }, `${p.name}-${i}`))), rest.length > 0 && (_jsx("li", { children: _jsx(Tooltip, { content: rest.map((p) => p.name).join(", "), children: _jsx("span", { className: "nv-avatar nv-avatar--more", "data-size": size, "data-shape": "circle", tabIndex: 0, role: "img", "aria-label": tr("{count} more: {names}", { count: rest.length, names: rest.map((p) => p.name).join(", ") }), children: _jsxs("span", { className: "nv-avatar__initials", "aria-hidden": "true", children: ["+", rest.length] }) }) }) }))] }));
}
/** A picture that loads lazily, keeps its shape while loading, shows a quiet placeholder if it
 *  fails, and can swap for a dark-theme version. */
export function Image({ alt, src, srcDark, radius = "md", aspectRatio, fit = "cover", className, style, onError, ...props }) {
    const [failed, setFailed] = useState(false);
    const box = { aspectRatio, borderRadius: radius === "0" ? 0 : `var(--nv-radius-${radius})`, ...style };
    if (failed) {
        return (_jsx("span", { className: cx("nv-image nv-image--failed", className), style: box, role: alt ? "img" : undefined, "aria-label": alt || undefined, children: _jsx(Icon, { name: "image" }) }));
    }
    const img = (_jsx("img", { className: cx("nv-image", !srcDark && className), src: src, alt: alt, loading: "lazy", decoding: "async", style: { ...box, objectFit: fit }, onError: (e) => {
            setFailed(true);
            onError?.(e);
        }, ...props }));
    if (!srcDark)
        return img;
    return (_jsxs("picture", { className: cx("nv-picture", className), children: [_jsx("source", { srcSet: srcDark, media: "(prefers-color-scheme: dark)" }), img] }));
}
/** A rounded square holding an icon, emoji or logo: app icons, categories, file types. */
export function Tile({ children, size = "md", background = "neutral", border, label, className, ...props }) {
    return (_jsx("span", { className: cx("nv-tile", className), "data-size": size, "data-tone": background, "data-border": border ? "" : undefined, role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, ...props, children: children }));
}
/* ---------- ObjectIcon ---------- */
export const objectTypes = {
    order: { icon: "bag", tone: "accent" },
    invoice: { icon: "doc", tone: "info" },
    product: { icon: "box", tone: "warning" },
    customer: { icon: "user", tone: "success" },
    task: { icon: "check", tone: "info" },
    issue: { icon: "alert-circle", tone: "danger" },
    page: { icon: "book", tone: "info" },
    report: { icon: "chart", tone: "accent" },
    folder: { icon: "folder", tone: "warning" },
    message: { icon: "chat", tone: "success" },
    image: { icon: "image", tone: "danger" },
    link: { icon: "link", tone: "neutral" },
};
/** A small, coloured mark for a kind of thing (an order, an invoice, a product) so people can tell
 *  types apart in mixed lists and search results. The colour helps; the shape and the label say it. */
export function ObjectIcon({ type, size = "sm", label, className }) {
    const o = objectTypes[type];
    return (_jsx(Tile, { size: size, background: o.tone, label: label, className: cx("nv-object-icon", className), children: _jsx(Icon, { name: o.icon }) }));
}
