import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cx } from "../lib/cx.js";
/** A surface for one group of content. A hairline draws its edge. */
export function Card({ elevation = "rest", interactive = false, highlight = false, plain, className, ...props }) {
    return _jsx("div", { className: cx("nv-card", highlight && "nv-highlight", className), "data-theme": highlight ? "dark" : undefined, "data-elevation": elevation, "data-interactive": interactive || undefined, "data-plain": plain || undefined, ...props });
}
/** Title, description and an optional action at the top right. */
export function CardHeader({ title, description, action, level = 3, className, children, ...props }) {
    const Heading = `h${level}`;
    return (_jsxs("div", { className: cx("nv-card__header", className), ...props, children: [_jsxs("div", { className: "nv-card__titles", children: [title && _jsx(Heading, { className: "nv-card__title", children: title }), description && _jsx("p", { className: "nv-card__description", children: description }), children] }), action && _jsx("div", { className: "nv-card__action", children: action })] }));
}
export function CardBody({ className, ...props }) {
    return _jsx("div", { className: cx("nv-card__body", className), ...props });
}
export function CardFooter({ className, ...props }) {
    return _jsx("div", { className: cx("nv-card__footer", className), ...props });
}
