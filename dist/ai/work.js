"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { cx } from "../lib/cx.js";
import { Icon } from "../lib/icons.js";
import { BLOCKS } from "../components/block-print.js";
import { formatDuration } from "./duration.js";
const ORDER = ["arch", "petal", "cup", "steps"];
/** Four small printing blocks that stamp in one after another while work goes on. Decoration only:
 *  the words beside it carry the meaning. */
export function WorkMark({ progress, className }) {
    const filled = progress === undefined ? undefined : Math.round(Math.min(1, Math.max(0, progress)) * ORDER.length);
    return (_jsx("span", { className: cx("nv-work-mark", className), "data-known": filled !== undefined || undefined, "aria-hidden": "true", children: ORDER.map((m, i) => (_jsx("svg", { viewBox: "0 0 100 100", style: { "--i": i }, "data-on": (filled !== undefined && i < filled) || undefined, children: _jsx("path", { d: BLOCKS[m].a }) }, m))) }));
}
/** Says what the AI is doing now. The blocks print in turn while it works, and rest when it stops. */
export function WorkIndicator({ children, progress, startedAt, done = false, className }) {
    const [now, setNow] = useState(() => Date.now());
    const timing = startedAt !== undefined && !done;
    useEffect(() => {
        if (!timing)
            return;
        const t = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(t);
    }, [timing]);
    return (_jsxs("div", { className: cx("nv-work", className), children: [done ? _jsx(Icon, { name: "check" }) : _jsx(WorkMark, { progress: progress }), _jsx("span", { role: "status", children: children }), timing && (_jsx("span", { className: "nv-work__time", "aria-hidden": "true", children: formatDuration(Math.max(0, Math.round((now - startedAt) / 1000))) }))] }));
}
