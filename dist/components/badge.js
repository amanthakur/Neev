import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cx } from "../lib/cx.js";
import { Icon } from "../lib/icons.js";
/** A short status or category. The words always say the state; colour only backs them up. */
export function Badge({ tone = "neutral", icon, dot, avatar, shape = "pill", size = "md", onRemove, className, children, ...props }) {
    return (_jsxs("span", { className: cx("nv-badge", className), "data-tone": tone, "data-shape": shape, "data-size": size, ...props, children: [dot && _jsx("span", { className: "nv-badge__dot", "aria-hidden": "true" }), avatar && _jsx("img", { className: "nv-badge__avatar", src: avatar, alt: "" }), icon && _jsx(Icon, { name: icon }), children, onRemove && (_jsx("button", { type: "button", className: "nv-badge__remove", "aria-label": `Remove ${typeof children === "string" ? children : "item"}`, onClick: onRemove, children: _jsx(Icon, { name: "close" }) }))] }));
}
