"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useId } from "react";
import { cx } from "../lib/cx.js";
import { Icon } from "../lib/icons.js";
import { Tooltip } from "../components/tooltip.js";
/** A numbered citation inside an answer. It links to the source, and names it on hover and focus. */
export function Citation({ index, source }) {
    const label = `Source ${index}: ${source.title}`;
    const inner = _jsx("span", { "aria-hidden": "true", children: index });
    return (_jsx(Tooltip, { content: source.meta ? `${source.title}, ${source.meta}` : source.title, children: source.url ? (_jsx("a", { className: "nv-cite", href: source.url, target: "_blank", rel: "noreferrer", "aria-label": label, children: inner })) : (_jsx("span", { className: "nv-cite", role: "note", tabIndex: 0, "aria-label": label, children: inner })) }));
}
function Highlighted({ text, mark }) {
    if (!mark)
        return _jsx(_Fragment, { children: text });
    const at = text.toLowerCase().indexOf(mark.toLowerCase());
    if (at < 0)
        return _jsx(_Fragment, { children: text });
    return (_jsxs(_Fragment, { children: [text.slice(0, at), _jsx("mark", { children: text.slice(at, at + mark.length) }), text.slice(at + mark.length)] }));
}
/** Where an answer came from, numbered to match its citations, with the supporting words highlighted.
 *  People can check any claim in one click. */
export function SourceList({ sources, label = "Sources", className, ...props }) {
    const id = useId();
    if (!sources.length)
        return null;
    return (_jsxs("section", { className: cx("nv-sources", className), "aria-labelledby": id, ...props, children: [_jsxs("p", { id: id, className: "nv-sources__label", children: [label, " ", _jsx("span", { children: sources.length })] }), _jsx("ol", { children: sources.map((s) => (_jsxs("li", { className: "nv-source", children: [_jsxs("div", { className: "nv-source__head", children: [_jsx(Icon, { name: "doc" }), s.url ? (_jsx("a", { href: s.url, target: "_blank", rel: "noreferrer", children: s.title })) : (_jsx("strong", { children: s.title })), s.meta && _jsx("span", { className: "nv-source__meta", children: s.meta })] }), s.excerpt && (_jsx("blockquote", { children: _jsx(Highlighted, { text: s.excerpt, mark: s.highlight }) }))] }, s.id))) })] }));
}
