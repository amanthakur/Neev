"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { cx } from "../lib/cx.js";
import { useHeightMotion } from "../lib/motion.js";
import { Icon } from "../lib/icons.js";
import { Button } from "../components/button.js";
import { formatBytes } from "../components/file-uploader.js";
import { formatDuration } from "./duration.js";
import { WorkMark } from "./work.js";
const domainOf = (url) => {
    try {
        return new URL(url).hostname.replace(/^www\./, "");
    }
    catch {
        return url;
    }
};
/** What the assistant searched for and what it found, so people can see where an answer comes from
 *  and open the pages themselves. */
export function WebSearch({ queries, results, status, defaultOpen, className }) {
    const [open, setOpen] = useState(defaultOpen ?? null);
    const isOpen = open ?? status === "searching";
    const id = useId();
    const head = status === "searching"
        ? `Searching the web${queries.length ? ` for “${queries[queries.length - 1].text}”` : ""}`
        : `Searched ${queries.length} ${queries.length === 1 ? "query" : "queries"}, found ${results.length} ${results.length === 1 ? "page" : "pages"}`;
    const domains = [...new Set(results.map((r) => domainOf(r.url)))];
    const fold = useHeightMotion(isOpen);
    return (_jsxs("div", { ref: fold, className: cx("nv-websearch", className), "data-status": status, children: [_jsxs("button", { type: "button", className: "nv-websearch__head", "aria-expanded": isOpen, "aria-controls": id, onClick: () => setOpen(!isOpen), children: [_jsx(Icon, { name: status === "searching" ? "loader" : "globe", className: status === "searching" ? "nv-spin" : undefined }), _jsx("span", { className: "nv-websearch__title", children: head }), " ", !isOpen && domains.length > 0 && (_jsx("span", { className: "nv-websearch__faces", "aria-hidden": "true", children: domains.slice(0, 4).map((d) => (_jsx("span", { className: "nv-websearch__favicon", children: d[0]?.toUpperCase() }, d))) })), _jsx(Icon, { name: "chevron-right", className: "nv-websearch__chev" })] }), isOpen && (_jsxs("div", { id: id, className: "nv-websearch__body", children: [_jsx("ul", { className: "nv-websearch__queries", "aria-label": "Searches", children: queries.map((q) => (_jsxs("li", { "data-status": q.status, children: [_jsx(Icon, { name: q.status === "running" ? "loader" : "search", className: q.status === "running" ? "nv-spin" : undefined }), q.text, q.status === "running" && _jsx("span", { className: "nv-sr-only", children: ", searching" })] }, q.id))) }), results.length > 0 && (_jsx("ol", { className: "nv-websearch__results", "aria-label": "Pages found", children: results.map((r) => (_jsx("li", { children: _jsxs("a", { href: r.url, target: "_blank", rel: "noreferrer", children: [_jsx("span", { className: "nv-websearch__favicon", "aria-hidden": "true", children: domainOf(r.url)[0]?.toUpperCase() }), _jsxs("span", { className: "nv-websearch__text", children: [_jsx("span", { className: "nv-websearch__page", children: r.title }), " ", _jsx("span", { className: "nv-websearch__domain", children: domainOf(r.url) }), " ", r.snippet && _jsx("span", { className: "nv-websearch__snippet", children: r.snippet })] }), _jsx("span", { className: "nv-sr-only", children: " (opens in a new tab)" })] }) }, r.id))) }))] })), _jsx("span", { className: "nv-sr-only", role: "status", children: status === "done" ? `Found ${results.length} pages` : "" })] }));
}
const OTHER = "__other__";
/** Clarifying questions an assistant asks before it starts, one at a time, with choices where it
 *  can offer them. Every question can be skipped; the assistant should then use a sensible default. */
export function Questionnaire({ questions, title, onSubmit, onSkip, submitLabel = "Send answers", className }) {
    const [index, setIndex] = useState(0);
    const [answers, setAnswers] = useState({});
    const [other, setOther] = useState({});
    const [done, setDone] = useState(false);
    const legend = useRef(null);
    const moved = useRef(false);
    const id = useId();
    const q = questions[index];
    const last = index === questions.length - 1;
    useEffect(() => {
        if (moved.current)
            legend.current?.focus();
    }, [index]);
    if (done) {
        return (_jsx("div", { className: cx("nv-quiz", className), "data-done": "", children: _jsxs("p", { className: "nv-quiz__sent", role: "status", children: [_jsx(Icon, { name: "check-circle" }), " Answers sent."] }) }));
    }
    if (!q)
        return null;
    const value = answers[q.id];
    const set = (v) => setAnswers((a) => ({ ...a, [q.id]: v }));
    const toggle = (v) => {
        const now = Array.isArray(value) ? value : [];
        set(now.includes(v) ? now.filter((x) => x !== v) : [...now, v]);
    };
    const go = (n) => {
        moved.current = true;
        setIndex(n);
    };
    const finish = () => {
        const out = {};
        for (const item of questions) {
            const a = answers[item.id];
            if (a === undefined)
                continue;
            const swap = (x) => (x === OTHER ? other[item.id]?.trim() || "" : x);
            out[item.id] = Array.isArray(a) ? a.map(swap).filter(Boolean) : swap(a);
        }
        setDone(true);
        onSubmit(out);
    };
    const submit = (e) => {
        e.preventDefault();
        if (last)
            finish();
        else
            go(index + 1);
    };
    const otherChosen = value === OTHER || (Array.isArray(value) && value.includes(OTHER));
    const options = [...(q.options ?? []), ...(q.allowOther ? [{ value: OTHER, label: "Something else" }] : [])];
    return (_jsxs("form", { className: cx("nv-quiz", className), onSubmit: submit, "aria-labelledby": title ? `${id}-t` : undefined, children: [_jsxs("div", { className: "nv-quiz__top", children: [title && (_jsx("p", { id: `${id}-t`, className: "nv-quiz__title", children: title })), questions.length > 1 && (_jsxs("span", { className: "nv-quiz__count", children: [index + 1, " of ", questions.length] }))] }), _jsxs("fieldset", { className: "nv-quiz__q", children: [_jsx("legend", { ref: legend, tabIndex: -1, className: "nv-quiz__prompt", children: q.prompt }), q.type === "text" ? (_jsx("textarea", { className: "nv-field nv-quiz__text", rows: 3, "aria-label": q.prompt, placeholder: q.placeholder, value: typeof value === "string" ? value : "", onChange: (e) => set(e.target.value) })) : (_jsxs("div", { className: "nv-quiz__options", children: [options.map((o) => {
                                const checked = q.type === "single" ? value === o.value : Array.isArray(value) && value.includes(o.value);
                                return (_jsxs("label", { className: "nv-quiz__option", "data-checked": checked || undefined, children: [_jsx("input", { type: q.type === "single" ? "radio" : "checkbox", name: `${id}-${q.id}`, value: o.value, checked: checked, onChange: () => (q.type === "single" ? set(o.value) : toggle(o.value)) }), _jsx("span", { className: "nv-quiz__mark", "aria-hidden": "true", children: checked && _jsx(Icon, { name: "check" }) }), _jsxs("span", { className: "nv-quiz__label", children: [o.label, "description" in o && o.description && _jsx("span", { className: "nv-quiz__desc", children: o.description })] })] }, o.value));
                            }), otherChosen && (_jsx("input", { className: "nv-field", "aria-label": "Your answer", placeholder: "Type your answer", value: other[q.id] ?? "", onChange: (e) => setOther((o) => ({ ...o, [q.id]: e.target.value })) }))] }))] }), _jsxs("div", { className: "nv-quiz__actions", children: [onSkip && (_jsx(Button, { variant: "ghost", size: "sm", onClick: () => {
                            setDone(true);
                            onSkip();
                        }, children: "Skip, decide for me" })), _jsx("span", { className: "nv-quiz__spacer" }), index > 0 && (_jsx(Button, { size: "sm", onClick: () => go(index - 1), children: "Back" })), _jsx(Button, { size: "sm", variant: "primary", type: "submit", children: last ? submitLabel : value === undefined ? "Skip question" : "Next" })] })] }));
}
export const kindIcon = (type = "", name = "") => {
    if (type.startsWith("image/"))
        return "image";
    if (type.startsWith("audio/"))
        return "mic";
    if (/\.(csv|xlsx?)$/i.test(name) || type.includes("sheet") || type.includes("csv"))
        return "table";
    if (/\.(js|ts|tsx|py|json|html|css)$/i.test(name))
        return "code";
    return "doc";
};
/** Files waiting to go with a message: pictures as thumbnails, other files as cards with their
 *  type and size, each with upload progress and a remove button. */
export function AttachmentTray({ items, onRemove, label = "Attached files", className }) {
    if (!items.length)
        return null;
    return (_jsx("ul", { className: cx("nv-tray", className), "aria-label": label, children: items.map((f) => {
            const ext = f.name.includes(".") ? f.name.split(".").pop().toUpperCase() : f.type?.startsWith("audio/") ? "Recording" : "FILE";
            return (_jsxs("li", { className: "nv-tray__item", "data-status": f.status ?? "done", "data-image": f.previewUrl ? "" : undefined, children: [f.previewUrl ? (_jsx("img", { src: f.previewUrl, alt: f.name, className: "nv-tray__thumb" })) : (_jsxs(_Fragment, { children: [_jsx("span", { className: "nv-tray__icon", "aria-hidden": "true", children: _jsx(Icon, { name: kindIcon(f.type, f.name) }) }), _jsxs("span", { className: "nv-tray__text", children: [_jsx("span", { className: "nv-tray__name", children: f.name }), _jsx("span", { className: "nv-tray__meta", children: f.status === "error" ? f.error ?? "Upload failed" : f.status === "uploading" ? `Uploading ${Math.round((f.progress ?? 0) * 100)}%` : [ext, f.size !== undefined ? formatBytes(f.size) : ""].filter(Boolean).join(", ") })] })] })), f.status === "uploading" && (_jsx("span", { className: "nv-tray__bar", role: "progressbar", "aria-label": `Uploading ${f.name}`, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": Math.round((f.progress ?? 0) * 100), children: _jsx("span", { style: { width: `${Math.round((f.progress ?? 0) * 100)}%` } }) })), onRemove && (_jsx("button", { type: "button", className: "nv-tray__remove", "aria-label": `Remove ${f.name}`, onClick: () => onRemove(f.id), children: _jsx(Icon, { name: "close" }) }))] }, f.id));
        }) }));
}
/** A line above the composer while the assistant works: what it is doing, for how long, and a Stop
 *  button that is always in reach. */
export function WorkingIndicator({ label, startedAt, onStop, className }) {
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => {
        if (startedAt === undefined)
            return;
        const t = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(t);
    }, [startedAt]);
    const seconds = startedAt === undefined ? undefined : Math.max(0, Math.round((now - startedAt) / 1000));
    return (_jsxs("div", { className: cx("nv-working", className), children: [_jsx(WorkMark, {}), _jsx("span", { className: "nv-working__label", role: "status", children: label }), seconds !== undefined && _jsx("span", { className: "nv-working__time", children: formatDuration(seconds) }), onStop && (_jsx(Button, { size: "xs", icon: "stop", onClick: onStop, children: "Stop" }))] }));
}
/** Saved prompts and commands, searchable and grouped, for people who ask the same things often. */
export function PromptLibrary({ prompts, onPick, title = "Prompt library", className }) {
    const [query, setQuery] = useState("");
    const id = useId();
    const groups = useMemo(() => {
        const q = query.trim().toLowerCase();
        const shown = prompts.filter((p) => !q || `${p.title} ${p.prompt} ${p.category ?? ""}`.toLowerCase().includes(q));
        const map = new Map();
        for (const p of shown)
            map.set(p.category ?? "Saved", [...(map.get(p.category ?? "Saved") ?? []), p]);
        return [...map];
    }, [prompts, query]);
    return (_jsxs("section", { className: cx("nv-prompts-lib", className), "aria-labelledby": `${id}-t`, children: [_jsxs("header", { className: "nv-prompts-lib__head", children: [_jsx("h3", { id: `${id}-t`, children: title }), _jsx("input", { type: "search", className: "nv-field", "data-size": "sm", "aria-label": `Search ${title.toLowerCase()}`, placeholder: "Search prompts", value: query, onChange: (e) => setQuery(e.target.value) })] }), groups.length ? (groups.map(([cat, list]) => (_jsxs("div", { className: "nv-prompts-lib__group", children: [_jsx("h4", { id: `${id}-${cat}`, children: cat }), _jsx("ul", { "aria-labelledby": `${id}-${cat}`, children: list.map((p) => (_jsx("li", { children: _jsxs("button", { type: "button", onClick: () => onPick(p), children: [_jsx(Icon, { name: p.icon ?? "chat" }), _jsxs("span", { children: [_jsx("strong", { children: p.title }), _jsx("span", { children: p.prompt })] })] }) }, p.id))) })] }, cat)))) : (_jsxs("p", { className: "nv-prompts-lib__empty", role: "status", children: ["No saved prompt matches \u201C", query, "\u201D."] }))] }));
}
