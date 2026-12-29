"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { Icon } from "../lib/icons.js";
/** A short piece of code inside a sentence, like a file name or a command. */
export function Code({ className, ...props }) {
    return _jsx("code", { className: cx("nv-code-inline", className), ...props });
}
/** Reads "2-4,7" into a set of line numbers. */
function parseLines(spec) {
    const out = new Set();
    if (!spec)
        return out;
    if (Array.isArray(spec)) {
        spec.forEach((n) => out.add(n));
        return out;
    }
    for (const part of spec.split(",")) {
        const [a, b] = part.split("-").map((x) => Number(x.trim()));
        if (!a)
            continue;
        for (let n = a; n <= (b || a); n++)
            out.add(n);
    }
    return out;
}
/** A block of code with a copy button, optional line numbers and highlighted lines. It shows code
 *  as text, with no colouring, so it is safe for any input. */
export function CodeBlock({ code, language, title, showLineNumbers, highlight, wrap, hideCopy, className }) {
    const tr = useLabels();
    const [copied, setCopied] = useState(false);
    const marked = parseLines(highlight);
    const lines = code.replace(/\n$/, "").split("\n");
    const lined = showLineNumbers || marked.size > 0;
    return (_jsxs("div", { className: cx("nv-code", className), "data-wrap": wrap ? "" : undefined, children: [_jsxs("div", { className: "nv-code__bar", children: [_jsx("span", { children: title ?? (language || "code") }), !hideCopy && (_jsxs("button", { type: "button", className: "nv-code__copy", onClick: async () => {
                            await navigator.clipboard?.writeText(code);
                            setCopied(true);
                            setTimeout(() => setCopied(false), 1500);
                        }, children: [_jsx(Icon, { name: copied ? "check" : "copy" }), _jsx("span", { "aria-live": "polite", children: copied ? tr("Copied") : tr("Copy") })] }))] }), _jsx("pre", { tabIndex: 0, "aria-label": title ?? (language ? tr("{language} code", { language }) : tr("Code")), children: lined ? (_jsx("code", { className: "nv-code__lines", "data-numbers": showLineNumbers ? "" : undefined, children: lines.map((l, i) => (_jsxs("span", { className: "nv-code__line", "data-marked": marked.has(i + 1) ? "" : undefined, children: [showLineNumbers && (_jsx("span", { className: "nv-code__num", "aria-hidden": "true", children: i + 1 })), _jsx("span", { className: "nv-code__text", children: l || " " }), "\n"] }, i))) })) : (_jsx("code", { children: code })) })] }));
}
