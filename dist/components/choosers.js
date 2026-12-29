"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useId, useRef, useState } from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { useSlide } from "../lib/motion.js";
import { useControllable } from "../lib/hooks.js";
import { Icon } from "../lib/icons.js";
import { ActionList } from "./action-list.js";
import { Button } from "./button.js";
import { Popup } from "./overlays.js";
/** Two to five options side by side, one chosen, that change how something is shown: List or
 *  Board, Day or Week. For moving between pages of content, use Tabs. */
export function SegmentedControl({ options, label, value, defaultValue, onValueChange, size, iconOnly, fullWidth, className }) {
    const [current, setCurrent] = useControllable(value, defaultValue ?? options[0]?.value ?? "", onValueChange);
    const ref = useSlide(current);
    return (_jsx("div", { ref: ref, role: "group", "aria-label": label, className: cx("nv-segmented", className), "data-size": size, "data-full": fullWidth ? "" : undefined, children: options.map((o) => (_jsxs("button", { type: "button", "aria-pressed": current === o.value, "aria-label": iconOnly ? o.label : undefined, title: iconOnly ? o.label : undefined, disabled: o.disabled, onClick: () => setCurrent(o.value), children: [o.icon && _jsx(Icon, { name: o.icon }), !iconOnly && _jsx("span", { children: o.label })] }, o.value))) }));
}
/** A button that opens a searchable list to pick one or several items, like labels or people.
 *  With multiple, choices apply only when people press Apply, so a stray click changes nothing. */
export function SelectPanel({ items, title, selected, onSelectedChange, selectionMode = "multiple", placeholder: placeholderProp, empty: emptyProp, renderTrigger, className }) {
    const tr = useLabels();
    const placeholder = placeholderProp === undefined ? tr("Filter") : placeholderProp;
    const empty = emptyProp ?? ((q) => tr("Nothing matches “{q}”.", { q }));
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [draft, setDraft] = useState(selected);
    const list = useRef(null);
    const shown = items.filter((i) => i.label.toLowerCase().includes(query.trim().toLowerCase()));
    const count = selected.length;
    const change = (next) => {
        setOpen(next);
        if (next) {
            setDraft(selected);
            setQuery("");
        }
    };
    const toList = (e) => {
        if (e.key === "ArrowDown") {
            e.preventDefault();
            list.current?.querySelector('[role="option"]:not([aria-disabled="true"])')?.focus();
        }
    };
    return (_jsx(Popup, { label: title, open: open, onOpenChange: change, className: cx("nv-select-panel", className), trigger: renderTrigger ??
            ((p) => (_jsxs(Button, { ...p, iconEnd: "chevron-down", children: [title, count > 0 && _jsx("span", { className: "nv-select-panel__count", children: selectionMode === "single" ? items.find((i) => i.id === selected[0])?.label : count })] }))), children: (close) => (_jsxs(_Fragment, { children: [_jsxs("div", { className: "nv-select-panel__head", children: [_jsx("p", { className: "nv-select-panel__title", children: title }), _jsx("input", { type: "search", className: "nv-field", "data-size": "sm", "aria-label": tr("Filter {title}", { title: title.toLowerCase() }), placeholder: placeholder, value: query, onChange: (e) => setQuery(e.target.value), onKeyDown: toList })] }), _jsx("div", { ref: list, className: "nv-select-panel__list", children: shown.length ? (_jsx(ActionList, { label: title, selectionMode: selectionMode, items: shown, selected: selectionMode === "single" ? selected : draft, onSelectedChange: (ids) => {
                            if (selectionMode === "single") {
                                onSelectedChange(ids);
                                close();
                            }
                            else
                                setDraft(ids);
                        } })) : (_jsx("p", { className: "nv-select-panel__empty", role: "status", children: empty(query) })) }), selectionMode === "multiple" && (_jsxs("div", { className: "nv-select-panel__foot", children: [_jsx(Button, { size: "sm", variant: "ghost", onClick: close, children: tr("Cancel") }), _jsx(Button, { size: "sm", variant: "primary", onClick: () => {
                                onSelectedChange(draft);
                                close();
                            }, children: tr("Apply") })] }))] })) }));
}
/** A text field that turns what people type into removable tokens: email addresses, tags,
 *  keywords. Enter or a comma adds one; Backspace in an empty field removes the last. */
export function TokenInput({ tokens, onAdd, onRemove, id, placeholder, size, disabled, invalid, className, ...aria }) {
    const tr = useLabels();
    const own = useId();
    const inputId = id ?? own;
    const [text, setText] = useState("");
    const input = useRef(null);
    const add = () => {
        const value = text.trim().replace(/,$/, "").trim();
        if (!value)
            return;
        if (onAdd(value) !== false)
            setText("");
    };
    const onKeyDown = (e) => {
        if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            add();
        }
        else if (e.key === "Backspace" && !text && tokens.length) {
            onRemove(tokens[tokens.length - 1].id);
        }
    };
    return (_jsxs("div", { className: cx("nv-token-input", className), "data-size": size, "data-invalid": invalid ? "" : undefined, "data-disabled": disabled ? "" : undefined, onClick: () => input.current?.focus(), children: [tokens.length > 0 && (_jsx("ul", { className: "nv-token-input__tokens", "aria-label": tr("Added"), children: tokens.map((t) => (_jsxs("li", { className: "nv-token-input__token", children: [_jsx("span", { children: t.label }), _jsx("button", { type: "button", "aria-label": tr("Remove {label}", { label: t.label }), disabled: disabled, onClick: (e) => {
                                e.stopPropagation();
                                onRemove(t.id);
                                input.current?.focus();
                            }, children: _jsx(Icon, { name: "close" }) })] }, t.id))) })), _jsx("input", { ref: input, id: inputId, className: "nv-token-input__field", value: text, placeholder: tokens.length ? undefined : placeholder, disabled: disabled, "aria-invalid": invalid || undefined, onChange: (e) => setText(e.target.value), onKeyDown: onKeyDown, onBlur: add, ...aria })] }));
}
