"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createContext, useContext, useEffect, useId, useRef } from "react";
import { cx } from "../lib/cx.js";
import { useControllable } from "../lib/hooks.js";
import { Icon } from "../lib/icons.js";
/** A real checkbox, so it works in forms and with every screen reader. Brand-coloured when checked. */
export function Checkbox({ className, indeterminate = false, label, id, ...props }) {
    const ref = useRef(null);
    const auto = useId();
    const inputId = id ?? auto;
    useEffect(() => {
        if (ref.current)
            ref.current.indeterminate = indeterminate;
    }, [indeterminate]);
    const box = (_jsxs("span", { className: cx("nv-checkbox", !label && className), children: [_jsx("input", { ref: ref, id: inputId, type: "checkbox", "aria-checked": indeterminate ? "mixed" : undefined, ...props }), _jsx(Icon, { name: "check", className: "nv-checkbox__check" }), _jsx(Icon, { name: "minus", className: "nv-checkbox__dash" })] }));
    if (!label)
        return box;
    return (_jsxs("label", { className: cx("nv-choice", className), htmlFor: inputId, children: [box, _jsx("span", { children: label })] }));
}
const RadioCtx = createContext(null);
/** A group of native radio buttons: arrow keys move between them, Tab leaves the group. */
export function RadioGroup({ label, hideLabel, name, value, defaultValue = "", onValueChange, orientation = "vertical", disabled, className, children, ...props }) {
    const auto = useId();
    const [current, setValue] = useControllable(value, defaultValue, onValueChange);
    return (_jsx(RadioCtx.Provider, { value: { name: name ?? auto, value: current, setValue, disabled }, children: _jsxs("fieldset", { className: cx("nv-radio-group", className), "data-orientation": orientation, disabled: disabled, ...props, children: [_jsx("legend", { className: hideLabel ? "nv-sr-only" : "nv-radio-group__legend", children: label }), _jsx("div", { className: "nv-radio-group__options", children: children })] }) }));
}
export function Radio({ value, label, description, className, id, ...props }) {
    const ctx = useContext(RadioCtx);
    if (!ctx)
        throw new Error("<Radio> must be inside <RadioGroup>.");
    const auto = useId();
    const inputId = id ?? auto;
    return (_jsxs("div", { className: cx("nv-choice", className), children: [_jsx("span", { className: "nv-radio", children: _jsx("input", { id: inputId, type: "radio", name: ctx.name, value: value, checked: ctx.value === value, onChange: () => ctx.setValue(value), "aria-describedby": description ? `${inputId}-d` : undefined, ...props }) }), _jsxs("span", { className: "nv-choice__text", children: [_jsx("label", { htmlFor: inputId, children: label }), description && (_jsx("span", { id: `${inputId}-d`, className: "nv-choice__description", children: description }))] })] }));
}
/** For a setting that takes effect at once. Inside a form that is submitted, a Checkbox is clearer. */
export function Switch({ checked, defaultChecked = false, onCheckedChange, name, label, size = "md", className, id, ...props }) {
    const auto = useId();
    const switchId = id ?? auto;
    const [on, setOn] = useControllable(checked, defaultChecked, onCheckedChange);
    const button = (_jsxs("button", { id: switchId, type: "button", role: "switch", "aria-checked": on, "data-size": size, className: cx("nv-switch", !label && className), onClick: () => setOn(!on), ...props, children: [_jsx("span", { className: "nv-switch__thumb" }), name && on && _jsx("input", { type: "hidden", name: name, value: "on" })] }));
    if (!label)
        return button;
    return (_jsxs("span", { className: cx("nv-choice", "nv-choice--switch", className), children: [_jsx("label", { htmlFor: switchId, children: label }), button] }));
}
