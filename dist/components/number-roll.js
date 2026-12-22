"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { cx } from "../lib/cx.js";
const amount = (s) => Number(s.replace(/[^\d.-]/g, ""));
/** Text that rolls to its next value: only the figures that changed move, up when it grew and down
 *  when it fell. Plain text until the first change. Screen readers get the whole value at once. */
export function NumberRoll({ value, className }) {
    const [now, setNow] = useState(value);
    const [from, setFrom] = useState(null);
    if (now !== value) {
        setFrom(now);
        setNow(value);
    }
    if (from === null)
        return _jsx("span", { className: className, children: value });
    const chars = [...value];
    const old = [...from].reverse();
    return (_jsxs("span", { className: cx("nv-roll", className), "data-dir": amount(value) < amount(from) ? "down" : "up", children: [_jsx("span", { className: "nv-sr-only", children: value }), _jsx("span", { "aria-hidden": "true", children: chars.map((c, i) => {
                    // Counted from the end, so the units stay the units when a figure gains a digit.
                    const place = chars.length - 1 - i;
                    return (_jsx("span", { className: "nv-roll__c", "data-new": old[place] !== c || undefined, style: { animationDelay: `${Math.min(place, 8) * 18}ms` }, children: c }, `${place}-${c}`));
                }) })] }));
}
