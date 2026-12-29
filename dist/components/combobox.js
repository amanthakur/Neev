"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useMemo, useRef, useState } from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { useControllable, useFloating, useIsoLayoutEffect, useOutsidePress } from "../lib/hooks.js";
import { Icon } from "../lib/icons.js";
/** A select people can type into, to search long lists. With `multiple`, picks show as tags in the
 *  field and Backspace removes the last one. For a short list with no search, the native Select is
 *  simpler and works better on phones. */
export function Combobox(props) {
    const tr = useLabels();
    const { id, name, options, placeholder = tr("Choose…"), disabled, required, clearable, onSearch, loading, noOptionsMessage = (q) => (q ? tr("Nothing matches “{q}”", { q }) : tr("No options")), className, } = props;
    const invalid = props.invalid || props["aria-invalid"] === true || props["aria-invalid"] === "true";
    const multiple = props.multiple === true;
    const [selected, setSelected] = useControllable(props.value === undefined ? undefined : multiple ? props.value : props.value ? [props.value] : [], multiple ? (props.defaultValue ?? []) : props.defaultValue ? [props.defaultValue] : [], (next) => (multiple ? props.onChange?.(next) : props.onChange?.(next[0] ?? null)));
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [active, setActive] = useState(0);
    const shell = useRef(null);
    const input = useRef(null);
    const popup = useRef(null);
    const listId = useId();
    const liveId = useId();
    const pos = useFloating(open, shell, popup, { align: "start" });
    useOutsidePress(open, [popup, shell], () => close());
    const byValue = useMemo(() => new Map(options.map((o) => [o.value, o])), [options]);
    const q = query.trim().toLowerCase();
    const filtered = onSearch || !q ? options : options.filter((o) => `${o.label} ${o.description ?? ""}`.toLowerCase().includes(q));
    const pickable = filtered.filter((o) => !o.disabled);
    const current = pickable[active];
    const groups = useMemo(() => {
        const out = [];
        for (const o of filtered) {
            const last = out[out.length - 1];
            if (last && last.name === o.group)
                last.items.push(o);
            else
                out.push({ name: o.group, items: [o] });
        }
        return out;
    }, [filtered]);
    useIsoLayoutEffect(() => {
        if (!open || !current)
            return;
        document.getElementById(`${listId}-${current.value}`)?.scrollIntoView?.({ block: "nearest" });
    }, [open, current, listId]);
    function close() {
        setOpen(false);
        setQuery("");
        onSearch?.("");
    }
    const toggle = (o) => {
        if (o.disabled)
            return;
        if (multiple) {
            setSelected(selected.includes(o.value) ? selected.filter((v) => v !== o.value) : [...selected, o.value]);
            setQuery("");
            onSearch?.("");
        }
        else {
            setSelected([o.value]);
            close();
        }
        input.current?.focus();
    };
    const single = !multiple ? byValue.get(selected[0] ?? "") : undefined;
    const announce = open ? (loading ? tr("Loading") : `${pickable.length} ${pickable.length === 1 ? "option" : "options"}`) : "";
    return (_jsxs("div", { className: cx("nv-picker nv-combobox", className), "data-invalid": invalid ? "" : undefined, "data-disabled": disabled ? "" : undefined, "data-multiple": multiple ? "" : undefined, children: [_jsxs("div", { ref: shell, className: "nv-picker__field", onPointerDown: (e) => {
                    if (disabled || e.target === input.current || e.target.closest("button"))
                        return;
                    e.preventDefault();
                    input.current?.focus();
                    setOpen((o) => !o);
                }, children: [multiple && selected.length > 0 && (_jsx("ul", { className: "nv-combobox__tags", "aria-label": tr("Selected"), children: selected.map((v) => (_jsxs("li", { className: "nv-combobox__tag", children: [_jsx("span", { children: byValue.get(v)?.label ?? v }), _jsx("button", { type: "button", "aria-label": tr("Remove {label}", { label: byValue.get(v)?.label ?? v }), disabled: disabled, onClick: () => setSelected(selected.filter((x) => x !== v)), children: _jsx(Icon, { name: "close" }) })] }, v))) })), single?.icon && _jsx(Icon, { name: single.icon, className: "nv-combobox__lead" }), _jsx("input", { ref: input, id: id, role: "combobox", className: "nv-picker__input", value: query || (open ? "" : (single?.label ?? "")), placeholder: single && open ? single.label : multiple && selected.length ? "" : placeholder, disabled: disabled, required: required && selected.length === 0, "aria-invalid": invalid || undefined, "aria-describedby": cx(props["aria-describedby"], liveId) || undefined, "aria-labelledby": props["aria-labelledby"], "aria-autocomplete": "list", "aria-expanded": open, "aria-controls": `${listId}-popup`, "aria-activedescendant": open && current ? `${listId}-${current.value}` : undefined, autoComplete: "off", onChange: (e) => {
                            setQuery(e.target.value);
                            setActive(0);
                            setOpen(true);
                            onSearch?.(e.target.value);
                        }, onClick: () => setOpen(true), onBlur: (e) => {
                            if (popup.current?.contains(e.relatedTarget) || shell.current?.contains(e.relatedTarget))
                                return;
                            close();
                        }, onKeyDown: (e) => {
                            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                                e.preventDefault();
                                if (!open) {
                                    setOpen(true);
                                    const i = pickable.findIndex((o) => o.value === selected[0]);
                                    setActive(Math.max(0, i));
                                    return;
                                }
                                const dir = e.key === "ArrowDown" ? 1 : -1;
                                setActive((i) => Math.min(pickable.length - 1, Math.max(0, i + dir)));
                            }
                            else if (e.key === "Home" && open) {
                                e.preventDefault();
                                setActive(0);
                            }
                            else if (e.key === "End" && open) {
                                e.preventDefault();
                                setActive(pickable.length - 1);
                            }
                            else if (e.key === "Enter" && open && current) {
                                e.preventDefault();
                                toggle(current);
                            }
                            else if (e.key === "Escape") {
                                if (open) {
                                    e.preventDefault();
                                    close();
                                }
                                else if (clearable && selected.length)
                                    setSelected([]);
                            }
                            else if (e.key === "Backspace" && multiple && !query && selected.length) {
                                setSelected(selected.slice(0, -1));
                            }
                            else if (e.key === "Tab" && open) {
                                close();
                            }
                        } }), clearable && selected.length > 0 && !disabled && (_jsx("button", { type: "button", className: "nv-picker__clear", "aria-label": tr("Clear"), onClick: () => (setSelected([]), input.current?.focus()), children: _jsx(Icon, { name: "close" }) })), _jsx("span", { className: "nv-picker__button", "aria-hidden": "true", children: _jsx(Icon, { name: loading ? "loader" : "chevron-down", className: loading ? "nv-spin" : undefined }) }), name && (selected.length ? selected : [""]).map((v, i) => _jsx("input", { type: "hidden", name: name, value: v }, i))] }), _jsx("span", { id: liveId, className: "nv-sr-only", "aria-live": "polite", children: announce }), _jsxs("div", { ref: popup, id: `${listId}-popup`, popover: "manual", className: "nv-listbox nv-picker__popup", style: { top: pos.top, left: pos.left, minWidth: shell.current?.offsetWidth }, children: [open && (loading || filtered.length === 0) && _jsx("p", { className: "nv-listbox__empty", children: loading ? tr("Loading…") : noOptionsMessage(query) }), open && !loading && filtered.length > 0 && (_jsx("ul", { id: listId, role: "listbox", "aria-multiselectable": multiple || undefined, "aria-label": tr("Options"), children: groups.map((g, gi) => g.name ? (_jsxs("li", { role: "presentation", children: [_jsx("p", { className: "nv-listbox__group", id: `${listId}-g${gi}`, "aria-hidden": "true", children: g.name }), _jsx("ul", { role: "group", "aria-labelledby": `${listId}-g${gi}`, className: "nv-listbox__groupitems", children: g.items.map((o) => (_jsx(Option, { o: o, listId: listId, selected: selected.includes(o.value), active: current?.value === o.value, multiple: multiple, onPick: toggle, onHover: () => setActive(pickable.indexOf(o)) }, o.value))) })] }, `${g.name}-${gi}`)) : (g.items.map((o) => (_jsx(Option, { o: o, listId: listId, selected: selected.includes(o.value), active: current?.value === o.value, multiple: multiple, onPick: toggle, onHover: () => setActive(pickable.indexOf(o)) }, o.value))))) }))] })] }));
}
function Option({ o, listId, selected, active, multiple, onPick, onHover, }) {
    return (_jsxs("li", { id: `${listId}-${o.value}`, role: "option", "aria-selected": selected, "aria-disabled": o.disabled || undefined, "data-active": active ? "" : undefined, className: "nv-listbox__option", onPointerDown: (e) => e.preventDefault(), onClick: () => onPick(o), onPointerMove: () => !o.disabled && onHover(), children: [multiple && (_jsx("span", { className: "nv-listbox__check", "aria-hidden": "true", children: selected && _jsx(Icon, { name: "check" }) })), o.icon && _jsx(Icon, { name: o.icon }), _jsxs("span", { className: "nv-listbox__text", children: [_jsx("span", { className: "nv-listbox__label", children: o.label }), o.description && _jsx("span", { className: "nv-listbox__desc", children: o.description })] }), !multiple && selected && _jsx(Icon, { name: "check", className: "nv-listbox__tick" })] }));
}
