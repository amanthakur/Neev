"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { cx } from "../lib/cx.js";
import { Icon } from "../lib/icons.js";
import { formatDuration } from "./duration.js";
const ARCH = "M3 14.25V8a5 5 0 0 1 10 0v6.25";
/** Neev's doorway as a thin line. While work goes on, a stroke travels over it; when you know how far
 *  it has got, the stroke fills to match. Decoration only: the words beside it carry the meaning. */
export function WorkMark({ progress, className }) {
    const known = progress !== undefined;
    return (_jsxs("svg", { className: cx("nv-work-mark", className), viewBox: "0 0 16 16", "data-known": known || undefined, "aria-hidden": "true", focusable: "false", children: [_jsx("path", { className: "nv-work-mark__track", d: ARCH }), _jsx("path", { className: "nv-work-mark__line", d: ARCH, pathLength: 100, style: known ? { "--p": Math.min(1, Math.max(0, progress)) * 100 } : undefined })] }));
}
/** The mark in front of a step, the same everywhere agents report: a tick for done, a dot with a soft
 *  ring for now, a small circle for later. Say the state in words too, for screen readers. */
export function StepMark({ status, progress, className }) {
    // A step that finishes while people watch draws its tick. One that was already done just shows it.
    const [first] = useState(status);
    return (_jsxs("span", { className: cx("nv-step-mark", className), "data-live": status !== first || undefined, "data-status": status, "aria-hidden": "true", children: [status === "done" && _jsx(Icon, { name: "check" }), status === "error" && _jsx(Icon, { name: "alert-circle" }), status === "skipped" && _jsx(Icon, { name: "minus" }), status === "running" && progress !== undefined ? (_jsxs("svg", { viewBox: "0 0 20 20", className: "nv-step-mark__ring", children: [_jsx("circle", { cx: "10", cy: "10", r: "7" }), _jsx("circle", { cx: "10", cy: "10", r: "7", pathLength: 100, strokeDasharray: `${Math.max(0, Math.min(1, progress)) * 100} 100` })] })) : ((status === "running" || status === "waiting" || status === "pending") && _jsx("i", {}))] }));
}
/** Says what the AI is doing now. A stroke travels over the arch while it works, and becomes a tick when it is done. */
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
