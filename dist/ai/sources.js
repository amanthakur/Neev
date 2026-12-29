"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useState } from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { useHeightMotion } from "../lib/motion.js";
import { Icon } from "../lib/icons.js";
import { Tooltip } from "../components/tooltip.js";
/** A numbered citation inside an answer. It links to the source, and names it on hover and focus. */
export function Citation({ index, source }) {
    const tr = useLabels();
    const label = tr("Source {index}: {title}", { index, title: source.title });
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
export function SourceList({ sources, label: labelProp, folded, className, ...props }) {
    const tr = useLabels();
    const label = labelProp === undefined ? tr("Sources") : labelProp;
    const id = useId();
    const [open, setOpen] = useState(!folded);
    const fold = useHeightMotion(open);
    if (!sources.length)
        return null;
    return (_jsxs("section", { ref: fold, className: cx("nv-sources", className), "aria-labelledby": id, ...props, children: [folded ? (_jsxs("button", { type: "button", id: id, className: "nv-sources__fold", "aria-expanded": open, "aria-controls": `${id}-l`, onClick: () => setOpen(!open), children: [sources.length, " ", sources.length === 1 ? "source" : "sources", _jsx(Icon, { name: "chevron-right" })] })) : (_jsx("p", { id: id, className: "nv-sources__label", children: label })), _jsx("ol", { id: `${id}-l`, hidden: !open, children: sources.map((s, i) => (_jsxs("li", { className: "nv-source", children: [_jsx("span", { className: "nv-source__no", "aria-hidden": "true", children: i + 1 }), _jsxs("div", { children: [s.url ? (_jsx("a", { className: "nv-source__title", href: s.url, target: "_blank", rel: "noreferrer", children: s.title })) : (_jsx("strong", { className: "nv-source__title", children: s.title })), s.meta && _jsx("span", { className: "nv-source__meta", children: s.meta }), s.excerpt && (_jsx("blockquote", { children: _jsx(Highlighted, { text: s.excerpt, mark: s.highlight }) }))] })] }, s.id))) })] }));
}
