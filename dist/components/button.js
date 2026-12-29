import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { cx } from "../lib/cx.js";
import { Icon } from "../lib/icons.js";
const stop = (e) => e.preventDefault();
/** A button, or a link styled as one when you pass `href`. Icon-only buttons need an aria-label. */
export function Button(props) {
    const { variant = "secondary", size, icon, iconEnd, loading = false, done, className, children, ...rest } = props;
    const label = (_jsxs(_Fragment, { children: [loading ? _jsx(Icon, { name: "loader", className: "nv-spin" }) : icon && _jsx(Icon, { name: icon }), children, iconEnd && _jsx(Icon, { name: iconEnd })] }));
    // The label keeps its place under the answer, so nothing beside the button moves.
    const inner = done === undefined ? (label) : (_jsxs(_Fragment, { children: [done ? _jsx("span", { className: "nv-button__was", children: label }) : label, _jsx("span", { className: "nv-button__live", "aria-live": "polite", children: done && (_jsxs("span", { className: "nv-button__done", children: [_jsx(Icon, { name: "check" }), done] })) })] }));
    const classes = cx("nv-button", className);
    if (rest.href !== undefined) {
        const anchor = rest;
        return (_jsx("a", { ...anchor, className: classes, "data-variant": variant, "data-size": size, "aria-disabled": loading ? true : anchor["aria-disabled"], "aria-busy": loading ? true : anchor["aria-busy"], onClick: loading ? stop : anchor.onClick, children: inner }));
    }
    const { disabled, type = "button", ...button } = rest;
    return (_jsx("button", { ...button, type: type, className: classes, "data-variant": variant, "data-size": size, disabled: disabled, "aria-disabled": loading ? true : button["aria-disabled"], "aria-busy": loading ? true : button["aria-busy"], 
        // A plain button without a handler stays without one, so it still works in a server component.
        onClick: loading && (button.onClick || type !== "button") ? stop : button.onClick, children: inner }));
}
