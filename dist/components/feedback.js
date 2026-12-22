import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { BlockPrint } from "./block-print.js";
import { cx } from "../lib/cx.js";
import { Icon } from "../lib/icons.js";
/** A grey shape for content that is still loading. Hidden from screen readers: put aria-busy on the
 *  region that is loading. The pulse stops for people who ask for less motion. */
export function Skeleton({ className, ...props }) {
    return _jsx("div", { "aria-hidden": "true", className: cx("nv-skeleton", className), ...props });
}
/** What to show when there is nothing yet, or a search finds nothing. Lead with what people can do. */
export function EmptyState({ title, description, icon, art, action, headingLevel = 3, print = false, className, ...props }) {
    const Heading = `h${headingLevel}`;
    return (_jsxs("div", { className: cx("nv-empty", className), ...props, children: [art && _jsx("div", { className: "nv-empty__art", children: art }), print && !art && _jsx(BlockPrint, { className: "nv-empty__print", columns: 4, rows: 1 }), icon && !print && !art && (_jsx("span", { className: "nv-empty__icon", "aria-hidden": "true", children: _jsx(Icon, { name: icon }) })), _jsx(Heading, { className: "nv-empty__title", children: title }), description && _jsx("p", { className: "nv-empty__description", children: description }), action && _jsx("div", { className: "nv-empty__action", children: action })] }));
}
