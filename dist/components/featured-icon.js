import { jsx as _jsx } from "react/jsx-runtime";
import { cx } from "../lib/cx.js";
import { Icon } from "../lib/icons.js";
/** An icon set in a shape, to anchor a dialog, an empty state, a metric or a step. It gives the
 *  eye a starting point; the words beside it carry the meaning. */
export function FeaturedIcon({ icon, appearance = "light", tone = "neutral", size = "md", label, className }) {
    return (_jsx("span", { className: cx("nv-featured-icon", className), "data-appearance": appearance, "data-tone": tone, "data-size": size, role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, children: _jsx(Icon, { name: icon }) }));
}
