"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { cx } from "../lib/cx.js";
import { Icon } from "../lib/icons.js";
import { Citation } from "./sources.js";
/** A code block with its language and a copy button. */
export function CodeBlock({ code, language, className }) {
    const [copied, setCopied] = useState(false);
    return (_jsxs("div", { className: cx("nv-code", className), children: [_jsxs("div", { className: "nv-code__bar", children: [_jsx("span", { children: language || "code" }), _jsxs("button", { type: "button", className: "nv-code__copy", onClick: async () => {
                            await navigator.clipboard?.writeText(code);
                            setCopied(true);
                            setTimeout(() => setCopied(false), 1500);
                        }, children: [_jsx(Icon, { name: copied ? "check" : "copy" }), _jsx("span", { "aria-live": "polite", children: copied ? "Copied" : "Copy" })] })] }), _jsx("pre", { tabIndex: 0, children: _jsx("code", { children: code }) })] }));
}
const SAFE_URL = /^(https?:|mailto:|\/|#)/i;
/** Inline marks: `code`, **bold**, *italic*, [links](https://…) and citations like [1]. */
function inline(text, sources, key) {
    const out = [];
    const re = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*\s][^*]*\*|_[^_\s][^_]*_)|(\[[^\]]+\]\([^)\s]+\))|(\[\d+\])/g;
    let last = 0;
    let m;
    let n = 0;
    while ((m = re.exec(text))) {
        if (m.index > last)
            out.push(text.slice(last, m.index));
        const token = m[0];
        const k = `${key}-${n++}`;
        if (m[1])
            out.push(_jsx("code", { children: token.slice(1, -1) }, k));
        else if (m[2])
            out.push(_jsx("strong", { children: inline(token.slice(2, -2), sources, k) }, k));
        else if (m[3])
            out.push(_jsx("em", { children: inline(token.slice(1, -1), sources, k) }, k));
        else if (m[4]) {
            const [, label, href] = token.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/) ?? [];
            out.push(SAFE_URL.test(href) ? (_jsx("a", { href: href, target: href.startsWith("http") ? "_blank" : undefined, rel: "noreferrer", children: label }, k)) : (label));
        }
        else if (m[5]) {
            const index = Number(token.slice(1, -1));
            const source = sources?.[index - 1];
            out.push(source ? _jsx(Citation, { index: index, source: source }, k) : token);
        }
        last = m.index + token.length;
    }
    if (last < text.length)
        out.push(text.slice(last));
    return out;
}
const cells = (row) => row
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());
const isDivider = (row) => !!row && /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(row);
function parse(src) {
    const lines = src.replace(/\r\n/g, "\n").split("\n");
    const blocks = [];
    let i = 0;
    while (i < lines.length) {
        const line = lines[i];
        const fence = line.match(/^\s*```(\S*)/);
        if (fence) {
            const body = [];
            i++;
            // A fence still being streamed has no end yet: show what has arrived.
            while (i < lines.length && !/^\s*```/.test(lines[i]))
                body.push(lines[i++]);
            i++;
            blocks.push({ kind: "code", lang: fence[1], text: body.join("\n") });
            continue;
        }
        if (!line.trim()) {
            i++;
            continue;
        }
        const heading = line.match(/^(#{1,4})\s+(.*)$/);
        if (heading) {
            blocks.push({ kind: "h", level: heading[1].length, text: heading[2] });
            i++;
            continue;
        }
        if (/^\s*([-*_])\s*\1\s*\1[\s\-*_]*$/.test(line)) {
            blocks.push({ kind: "hr" });
            i++;
            continue;
        }
        const list = line.match(/^\s*([-*+]|\d+[.)])\s+/);
        if (list) {
            const ordered = /\d/.test(list[1]);
            const items = [];
            while (i < lines.length) {
                const item = lines[i].match(/^\s*([-*+]|\d+[.)])\s+(.*)$/);
                if (item && /\d/.test(item[1]) === ordered)
                    items.push(item[2]);
                else if (lines[i].trim() && /^\s{2,}/.test(lines[i]) && items.length)
                    items[items.length - 1] += " " + lines[i].trim();
                else
                    break;
                i++;
            }
            blocks.push({ kind: ordered ? "ol" : "ul", items });
            continue;
        }
        if (/^\s*>/.test(line)) {
            const body = [];
            while (i < lines.length && /^\s*>/.test(lines[i]))
                body.push(lines[i++].replace(/^\s*>\s?/, ""));
            blocks.push({ kind: "quote", text: body.join("\n") });
            continue;
        }
        // A table: a row of cells, then a divider like | --- | :--: |.
        if (line.includes("|") && isDivider(lines[i + 1])) {
            const head = cells(line);
            const align = cells(lines[i + 1]).map((c) => (c.startsWith(":") && c.endsWith(":") ? "center" : c.endsWith(":") ? "right" : c.startsWith(":") ? "left" : undefined));
            i += 2;
            const rows = [];
            while (i < lines.length && lines[i].includes("|") && lines[i].trim())
                rows.push(cells(lines[i++]));
            blocks.push({ kind: "table", head, align, rows });
            continue;
        }
        const body = [];
        while (i < lines.length && lines[i].trim() && !/^\s*(```|#{1,4}\s|>|([-*+]|\d+[.)])\s)/.test(lines[i]) && !(lines[i].includes("|") && isDivider(lines[i + 1])))
            body.push(lines[i++]);
        blocks.push({ kind: "p", text: body.join(" ") });
    }
    return blocks;
}
/** Renders an AI answer: paragraphs, headings, lists, quotes, tables, code blocks with copy, links and
 *  citations. It builds React elements, never HTML, so model output cannot run script. */
export function Markdown({ children, sources, className }) {
    return (_jsx("div", { className: cx("nv-markdown", className), children: parse(children).map((b, i) => {
            const k = `b${i}`;
            switch (b.kind) {
                case "code":
                    return _jsx(CodeBlock, { code: b.text, language: b.lang }, k);
                case "h": {
                    const H = `h${Math.min(6, b.level + 2)}`;
                    return _jsx(H, { children: inline(b.text, sources, k) }, k);
                }
                case "ul":
                case "ol": {
                    const L = b.kind;
                    return (_jsx(L, { children: b.items.map((item, j) => (_jsx("li", { children: inline(item, sources, `${k}-${j}`) }, j))) }, k));
                }
                case "quote":
                    return (_jsx("blockquote", { children: b.text
                            .split(/\n\s*\n/)
                            .filter((t) => t.trim())
                            .map((t, j) => (_jsx("p", { children: inline(t.replace(/\n/g, " "), sources, `${k}-${j}`) }, j))) }, k));
                case "table":
                    return (_jsx("div", { className: "nv-markdown__table", tabIndex: 0, role: "region", "aria-label": "Table", children: _jsxs("table", { children: [_jsx("thead", { children: _jsx("tr", { children: b.head.map((h, j) => (_jsx("th", { scope: "col", style: { textAlign: b.align[j] }, children: inline(h, sources, `${k}-h${j}`) }, j))) }) }), _jsx("tbody", { children: b.rows.map((r, ri) => (_jsx("tr", { children: b.head.map((_, j) => (_jsx("td", { style: { textAlign: b.align[j] }, children: inline(r[j] ?? "", sources, `${k}-${ri}-${j}`) }, j))) }, ri))) })] }) }, k));
                case "hr":
                    return _jsx("hr", {}, k);
                default:
                    return _jsx("p", { children: inline(b.text, sources, k) }, k);
            }
        }) }));
}
