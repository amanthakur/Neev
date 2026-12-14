import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cx } from "../lib/cx.js";
import { Icon } from "../lib/icons.js";
/** A short status or category. The words always say the state; colour only backs them up. */
export function Badge({ tone = "neutral", icon, className, children, ...props }) {
    return (_jsxs("span", { className: cx("nv-badge", className), "data-tone": tone, ...props, children: [icon && _jsx(Icon, { name: icon }), children] }));
}
