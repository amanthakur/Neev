"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useRef, useState } from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { arrowKey, useControllable, useIsoLayoutEffect } from "../lib/hooks.js";
import { Icon } from "../lib/icons.js";
/** A table whose rows hold rows: categories and their products, a folder of documents, an order and
 *  its items. The first column expands and collapses. Keyboard: arrows move between rows, Right
 *  opens or goes into a row, Left closes it or goes to its parent, Home and End to the ends. */
export function TableTree({ columns, items, getKey, getChildren, label, expanded, defaultExpanded = [], onExpandedChange, className }) {
    const tr = useLabels();
    const [open, setOpen] = useControllable(expanded, defaultExpanded, onExpandedChange);
    const [focusKey, setFocusKey] = useState(null);
    const body = useRef(null);
    const openSet = useMemo(() => new Set(open), [open]);
    const rows = useMemo(() => {
        const out = [];
        const walk = (list, level, parent) => {
            list.forEach((item, i) => {
                const key = getKey(item);
                const kids = getChildren(item);
                out.push({ item, key, level, size: list.length, pos: i + 1, parent, hasChildren: !!kids?.length });
                if (kids?.length && openSet.has(key))
                    walk(kids, level + 1, key);
            });
        };
        walk(items, 1);
        return out;
    }, [items, getKey, getChildren, openSet]);
    const active = rows.find((r) => r.key === focusKey) ? focusKey : (rows[0]?.key ?? null);
    const toggle = (key, to) => {
        const isOpen = openSet.has(key);
        const want = to ?? !isOpen;
        if (want === isOpen)
            return;
        setOpen(want ? [...open, key] : open.filter((k) => k !== key));
    };
    const pendingFocus = useRef(false);
    const focusRow = (key) => {
        pendingFocus.current = true;
        setFocusKey(key);
    };
    useIsoLayoutEffect(() => {
        if (!pendingFocus.current || !focusKey)
            return;
        pendingFocus.current = false;
        body.current?.querySelector(`[data-key="${CSS.escape(focusKey)}"]`)?.focus();
    }, [focusKey]);
    const onKey = (e, r, i) => {
        const map = {
            ArrowDown: () => rows[i + 1] && focusRow(rows[i + 1].key),
            ArrowUp: () => rows[i - 1] && focusRow(rows[i - 1].key),
            Home: () => focusRow(rows[0].key),
            End: () => focusRow(rows[rows.length - 1].key),
            ArrowRight: () => {
                if (!r.hasChildren)
                    return;
                if (!openSet.has(r.key))
                    toggle(r.key, true);
                else if (rows[i + 1])
                    focusRow(rows[i + 1].key);
            },
            ArrowLeft: () => {
                if (r.hasChildren && openSet.has(r.key))
                    toggle(r.key, false);
                else if (r.parent)
                    focusRow(r.parent);
            },
            Enter: () => r.hasChildren && toggle(r.key),
        };
        const go = map[arrowKey(e)];
        if (go) {
            e.preventDefault();
            go();
        }
    };
    const template = columns.map((c) => c.width ?? "minmax(8rem, 1fr)").join(" ");
    return (_jsxs("div", { className: cx("nv-table-tree", className), role: "treegrid", "aria-label": label, style: { ["--nv-tree-cols"]: template }, children: [_jsx("div", { role: "rowgroup", className: "nv-table-tree__head", children: _jsx("div", { role: "row", className: "nv-table-tree__row", children: columns.map((c) => (_jsx("div", { role: "columnheader", className: "nv-table-tree__cell", "data-align": c.align, children: c.header }, c.key))) }) }), _jsx("div", { role: "rowgroup", ref: body, children: rows.map((r, i) => (_jsx("div", { role: "row", "data-key": r.key, className: "nv-table-tree__row", "aria-level": r.level, "aria-setsize": r.size, "aria-posinset": r.pos, "aria-expanded": r.hasChildren ? openSet.has(r.key) : undefined, tabIndex: r.key === active ? 0 : -1, onKeyDown: (e) => onKey(e, r, i), onFocus: () => setFocusKey(r.key), children: columns.map((c, ci) => (_jsx("div", { role: "gridcell", className: "nv-table-tree__cell", "data-align": c.align, children: ci === 0 ? (_jsxs("span", { className: "nv-table-tree__first", style: { paddingInlineStart: `${(r.level - 1) * 1.25}rem` }, children: [r.hasChildren ? (_jsx("button", { type: "button", tabIndex: -1, className: "nv-table-tree__toggle", "aria-label": openSet.has(r.key) ? tr("Collapse") : tr("Expand"), onClick: () => toggle(r.key), children: _jsx(Icon, { name: "chevron-right" }) })) : (_jsx("span", { className: "nv-table-tree__spacer" })), c.cell(r.item)] })) : (c.cell(r.item)) }, c.key))) }, r.key))) })] }));
}
