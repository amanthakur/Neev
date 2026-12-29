import { jsx as _jsx } from "react/jsx-runtime";
import { cx } from "../lib/cx.js";
import { LabelWords } from "../lib/labels.js";
/** The first link on a page. It shows when someone presses Tab, and takes them past the menu to the content.
 *  Give the content the same id: <main id="content" tabIndex={-1}>. */
export function SkipLink({ href = "#content", className, children = _jsx(LabelWords, { text: "Skip to content" }), ...props }) {
    return (_jsx("a", { href: href, className: cx("nv-skip-link", className), ...props, children: children }));
}
