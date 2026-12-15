import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cx } from "../lib/cx.js";
import { Icon } from "../lib/icons.js";
/** Names a form control. Point `htmlFor` at the control's id. */
export function Label({ className, ...props }) {
    return _jsx("label", { className: cx("nv-label", className), ...props });
}
/** A single-line text field. Set aria-invalid and show a message when the value is wrong. */
export function Input({ className, icon, size, type = "text", ...props }) {
    const input = _jsx("input", { type: type, className: cx("nv-field", !icon && className), "data-size": icon ? undefined : size, ...props });
    if (!icon)
        return input;
    return (_jsxs("span", { className: cx("nv-field-wrap", className), "data-size": size, children: [_jsx(Icon, { name: icon }), input] }));
}
/** A multi-line text field that grows with its content, then scrolls. */
export function Textarea({ className, ...props }) {
    return _jsx("textarea", { className: cx("nv-field", "nv-textarea", className), ...props });
}
/** The browser's own select, styled. It is the most accessible choice and works best on phones.
 *  Put <option> elements inside. */
export function Select({ className, size, children, ...props }) {
    return (_jsxs("span", { className: cx("nv-select", className), "data-size": size, children: [_jsx("select", { className: "nv-field", ...props, children: children }), _jsx(Icon, { name: "chevron-down" })] }));
}
