"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useMemo, useState } from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { useControllable } from "../lib/hooks.js";
import { Icon } from "../lib/icons.js";
import { Button } from "./button.js";
import { Checkbox } from "./choice.js";
import { EmptyState } from "./feedback.js";
import { Input, Select } from "./field.js";
/* ---------- Plain table parts ---------- */
/** A table whose wrapper scrolls sideways on small screens. Give it a `label`: it names the table and
 *  makes the scroll area reachable by keyboard. */
export function Table({ label, className, ...props }) {
    return (_jsx("div", { className: "nv-table-wrap", role: label ? "region" : undefined, "aria-label": label, tabIndex: label ? 0 : undefined, children: _jsx("table", { className: cx("nv-table", className), ...props }) }));
}
const valueOf = (row, key) => row[key];
/** A table people can search, sort and page through. Sortable headers are buttons and report
 *  aria-sort; the row count is announced as it changes. */
export function DataTable({ columns, data, rowKey, label, searchable = true, searchPlaceholder: searchPlaceholderProp, pageSize: initialPageSize = 10, pageSizes = [10, 20, 50], initialSort, empty, toolbar, selectable, selected, defaultSelected = [], onSelectionChange, bulkActions, rowLabel, className, }) {
    const tr = useLabels();
    const searchPlaceholder = searchPlaceholderProp === undefined ? tr("Search") : searchPlaceholderProp;
    const id = useId();
    const [picked, setPicked] = useControllable(selected, defaultSelected, onSelectionChange);
    const [query, setQuery] = useState("");
    const [sort, setSort] = useState(initialSort);
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(initialPageSize);
    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q)
            return data;
        return data.filter((row) => columns.some((c) => {
            const v = c.searchValue ? c.searchValue(row) : valueOf(row, c.key);
            return (typeof v === "string" || typeof v === "number") && String(v).toLowerCase().includes(q);
        }));
    }, [data, columns, query]);
    const sorted = useMemo(() => {
        if (!sort)
            return filtered;
        const col = columns.find((c) => c.key === sort.key);
        if (!col)
            return filtered;
        const get = (row) => {
            const v = col.sortValue ? col.sortValue(row) : valueOf(row, col.key);
            return v instanceof Date ? v.getTime() : v;
        };
        const dir = sort.direction === "asc" ? 1 : -1;
        return [...filtered].sort((a, b) => {
            const x = get(a);
            const y = get(b);
            if (typeof x === "number" && typeof y === "number")
                return (x - y) * dir;
            return String(x).localeCompare(String(y), undefined, { numeric: true, sensitivity: "base" }) * dir;
        });
    }, [filtered, columns, sort]);
    const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
    const current = Math.min(page, pages - 1);
    const rows = sorted.slice(current * pageSize, current * pageSize + pageSize);
    const from = sorted.length ? current * pageSize + 1 : 0;
    const to = Math.min(sorted.length, (current + 1) * pageSize);
    const pickedSet = new Set(picked);
    const matchingKeys = sorted.map(rowKey);
    const pickedMatching = matchingKeys.filter((k) => pickedSet.has(k)).length;
    const allState = pickedMatching === 0 ? false : pickedMatching === matchingKeys.length ? true : "mixed";
    const togglePick = (key) => setPicked(pickedSet.has(key) ? picked.filter((k) => k !== key) : [...picked, key]);
    const toggleAll = () => setPicked(allState === true ? picked.filter((k) => !matchingKeys.includes(k)) : Array.from(new Set([...picked, ...matchingKeys])));
    const clearPicked = () => setPicked([]);
    const colCount = columns.length + (selectable ? 1 : 0);
    const toggle = (key) => {
        setSort((s) => (s?.key !== key ? { key, direction: "asc" } : s.direction === "asc" ? { key, direction: "desc" } : undefined));
        setPage(0);
    };
    return (_jsxs("div", { className: cx("nv-data-table", className), children: [(searchable || toolbar || selectable) && (_jsxs("div", { className: "nv-data-table__toolbar", children: [searchable && (_jsxs("div", { className: "nv-data-table__search", children: [_jsxs("label", { htmlFor: `${id}-search`, className: "nv-sr-only", children: [tr("Search"), " ", label.toLowerCase()] }), _jsx(Input, { id: `${id}-search`, type: "search", icon: "search", placeholder: searchPlaceholder, value: query, onChange: (e) => {
                                    setQuery(e.target.value);
                                    setPage(0);
                                } })] })), selectable && picked.length > 0 ? (_jsxs("div", { className: "nv-data-table__bulk", role: "group", "aria-label": tr("Selected rows"), children: [_jsxs("span", { className: "nv-data-table__bulk-count", children: [picked.length, " ", tr("selected")] }), bulkActions?.(picked, clearPicked), _jsx(Button, { size: "sm", variant: "ghost", onClick: clearPicked, children: tr("Clear") })] })) : (toolbar && _jsx("div", { className: "nv-data-table__tools", children: toolbar }))] })), _jsx("div", { className: "nv-data-table__frame", children: _jsxs(Table, { label: label, children: [_jsx("thead", { children: _jsxs("tr", { children: [selectable && (_jsx("th", { scope: "col", className: "nv-data-table__check", children: _jsx(Checkbox, { "aria-label": tr("Select all {count} {items}", { count: matchingKeys.length, items: label.toLowerCase() }), checked: allState === true, indeterminate: allState === "mixed", disabled: matchingKeys.length === 0, onChange: toggleAll }) })), columns.map((c) => {
                                        const active = sort?.key === c.key ? sort.direction : undefined;
                                        return (_jsx("th", { scope: "col", "data-align": c.align, "aria-sort": active === "asc" ? "ascending" : active === "desc" ? "descending" : c.sortable ? "none" : undefined, children: c.sortable ? (_jsxs("button", { type: "button", className: "nv-data-table__sort", onClick: () => toggle(c.key), children: [c.header, _jsx(Icon, { name: active === "asc" ? "arrow-up" : active === "desc" ? "arrow-down" : "chevrons-up-down", "data-active": active ? "" : undefined })] })) : (c.header) }, c.key));
                                    })] }) }), _jsx("tbody", { children: rows.length ? (rows.map((row) => {
                                const key = rowKey(row);
                                const isPicked = pickedSet.has(key);
                                return (_jsxs("tr", { "data-selected": isPicked ? "" : undefined, children: [selectable && (_jsx("td", { className: "nv-data-table__check", children: _jsx(Checkbox, { "aria-label": tr("Select {row}", { row: rowLabel ? rowLabel(row) : key }), checked: isPicked, onChange: () => togglePick(key) }) })), columns.map((c) => (_jsx("td", { "data-align": c.align, children: c.cell ? c.cell(row) : String(valueOf(row, c.key) ?? "") }, c.key)))] }, key));
                            })) : (_jsx("tr", { className: "nv-data-table__empty-row", children: _jsx("td", { colSpan: colCount, children: query ? (_jsx(EmptyState, { icon: "search", title: tr("No matches"), description: `Nothing in ${label.toLowerCase()} matches “${query}”. Check the spelling, or search for something else.`, action: _jsx(Button, { size: "sm", onClick: () => setQuery(""), children: tr("Clear search") }) })) : ((empty ?? _jsx(EmptyState, { icon: "inbox", title: tr("Nothing here yet") }))) }) })) })] }) }), _jsxs("div", { className: "nv-data-table__footer", children: [_jsx("p", { "aria-live": "polite", className: "nv-data-table__count", children: sorted.length ? tr("{from}–{to} of {count}", { from, to, count: sorted.length }) : tr("No rows") }), _jsxs("div", { className: "nv-data-table__pager", children: [_jsx(Select, { size: "sm", "aria-label": tr("Rows per page"), value: String(pageSize), onChange: (e) => {
                                    setPageSize(Number(e.target.value));
                                    setPage(0);
                                }, children: pageSizes.map((n) => (_jsxs("option", { value: n, children: [n, " ", tr("per page")] }, n))) }), _jsx(Button, { size: "icon-sm", icon: "chevron-left", "aria-label": tr("Previous page"), disabled: current === 0, onClick: () => setPage(current - 1) }), _jsxs("span", { className: "nv-data-table__page", children: [tr("Page"), " ", current + 1, " ", tr("of"), " ", pages] }), _jsx(Button, { size: "icon-sm", icon: "chevron-right", "aria-label": tr("Next page"), disabled: current >= pages - 1, onClick: () => setPage(current + 1) })] })] })] }));
}
