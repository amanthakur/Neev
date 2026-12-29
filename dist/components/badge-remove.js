"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { Icon } from "../lib/icons.js";
import { useLabels } from "../lib/labels.js";
/** The remove button of a Badge. Apart, so a badge without one still renders on the server. */
export function RemoveBadge({ name, onRemove }) {
    const tr = useLabels();
    return (_jsx("button", { type: "button", className: "nv-badge__remove", "aria-label": name ? tr("Remove {name}", { name }) : tr("Remove item"), onClick: onRemove, children: _jsx(Icon, { name: "close" }) }));
}
