"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useLayoutEffect, useRef, useState, } from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { useEntrance } from "../lib/press.js";
import { Icon } from "../lib/icons.js";
import { Button } from "../components/button.js";
import { Tooltip } from "../components/tooltip.js";
import { Markdown } from "./markdown.js";
import { AgentSteps, AiStatus, Reasoning } from "./parts.js";
import { SourceList } from "./sources.js";
import { AttachmentTray, kindIcon } from "./asking.js";
import { AgentProgress, AgentTaskList, ThinkingTrace, ToolCall } from "./agent.js";
import { WebSearch } from "./asking.js";
import { PlacesCard, StockCard, WeatherCard } from "./cards.js";
import { MarketSummary, StockCompareCard, Watchlist } from "./markets.js";
const CARD_KINDS = new Set(["weather", "stock", "places", "compare", "watchlist", "market"]);
function Part({ part, message, render }) {
    const d = part.data ?? {};
    const live = message.status === "streaming";
    switch (part.kind) {
        case "thinking":
            return _jsx(ThinkingTrace, { ...d, streaming: live && d.streaming !== false && !message.content });
        case "tool":
            return _jsx(ToolCall, { ...d });
        case "search":
            return _jsx(WebSearch, { ...d });
        case "tasks":
            return _jsx(AgentTaskList, { ...d });
        case "progress":
            return _jsx(AgentProgress, { ...d });
        case "weather":
            return _jsx(WeatherCard, { ...d });
        case "stock":
            return _jsx(StockCard, { ...d });
        case "places":
            return _jsx(PlacesCard, { ...d });
        case "compare":
            return _jsx(StockCompareCard, { ...d });
        case "watchlist":
            return _jsx(Watchlist, { ...d });
        case "market":
            return _jsx(MarketSummary, { ...d });
        default:
            return _jsx(_Fragment, { children: render?.(part, message) ?? null });
    }
}
function Parts({ message, where, render }) {
    const list = (message.parts ?? []).filter((p) => (p.placement ?? (CARD_KINDS.has(p.kind) ? "after" : "before")) === where);
    if (!list.length)
        return null;
    return (_jsx("div", { className: "nv-msg__parts", "data-where": where, children: list.map((p) => (_jsx(Part, { part: p, message: message, render: render }, p.id))) }));
}
/* ---------- Message actions ---------- */
/** Copy, try again, and optional thumbs up or down. Feedback is never required, and a pick is
 *  acknowledged so people know it counted. */
export function MessageActions({ message, onRetry, onFeedback, className, }) {
    const tr = useLabels();
    const [copied, setCopied] = useState(false);
    return (_jsxs("div", { className: cx("nv-msg-actions", className), role: "group", "aria-label": tr("Message actions"), children: [_jsx(Tooltip, { content: copied ? tr("Copied") : tr("Copy"), children: _jsx("button", { type: "button", "aria-label": tr("Copy"), onClick: async () => {
                        await navigator.clipboard?.writeText(message.content);
                        setCopied(true);
                        setTimeout(() => setCopied(false), 1500);
                    }, children: _jsx(Icon, { name: copied ? "check" : "copy" }) }) }), onRetry && (_jsx(Tooltip, { content: "Try again", children: _jsx("button", { type: "button", "aria-label": tr("Try again"), onClick: onRetry, children: _jsx(Icon, { name: "refresh" }) }) })), onFeedback && (_jsxs(_Fragment, { children: [_jsx(Tooltip, { content: "Good answer", children: _jsx("button", { type: "button", "aria-label": tr("Good answer"), "aria-pressed": message.feedback === "up", onClick: () => onFeedback(message.feedback === "up" ? undefined : "up"), children: _jsx(Icon, { name: "thumb-up" }) }) }), _jsx(Tooltip, { content: "Bad answer", children: _jsx("button", { type: "button", "aria-label": tr("Bad answer"), "aria-pressed": message.feedback === "down", onClick: () => onFeedback(message.feedback === "down" ? undefined : "down"), children: _jsx(Icon, { name: "thumb-down" }) }) }), _jsx("span", { className: "nv-msg-actions__thanks", role: "status", children: message.feedback ? tr("Thanks for the feedback") : "" })] }))] }));
}
/** One turn of a conversation. People's messages sit on the right in a quiet bubble. Replies use the
 *  whole column, like a page, with their steps, sources and actions. */
export function Message({ message, assistantName: assistantNameProp, avatar, activity, isLast, onRetry, onEdit, onFeedback, renderPart, headingLevel, className }) {
    const tr = useLabels();
    const assistantName = assistantNameProp === undefined ? tr("Assistant") : assistantNameProp;
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(message.content);
    const editId = useId();
    const entering = useEntrance();
    if (message.role === "user") {
        return (_jsx("article", { className: cx("nv-msg", className), "data-enter": entering || undefined, "data-role": "user", "aria-label": tr("You said"), children: editing ? (_jsxs("form", { className: "nv-msg__edit", onSubmit: (e) => {
                    e.preventDefault();
                    setEditing(false);
                    onEdit?.(draft);
                }, children: [_jsx("label", { htmlFor: editId, className: "nv-sr-only", children: tr("Edit your message") }), _jsx("textarea", { id: editId, className: "nv-field nv-textarea", value: draft, onChange: (e) => setDraft(e.target.value), autoFocus: true }), _jsxs("div", { className: "nv-msg__edit-actions", children: [_jsx(Button, { size: "sm", variant: "ghost", onClick: () => setEditing(false), children: tr("Cancel") }), _jsx(Button, { size: "sm", variant: "primary", type: "submit", disabled: !draft.trim(), children: tr("Send") })] })] })) : (_jsxs(_Fragment, { children: [message.attachments && message.attachments.length > 0 && (_jsx("ul", { className: "nv-msg__files", "aria-label": tr("Attached files"), children: message.attachments.map((a) => (_jsxs("li", { children: [_jsx(Icon, { name: a.icon ?? kindIcon(a.type, a.name) }), a.name] }, a.id))) })), message.content && _jsx("div", { className: "nv-msg__bubble", children: message.content }), onEdit && (_jsx("div", { className: "nv-msg-actions nv-msg-actions--user", children: _jsx(Tooltip, { content: "Edit", children: _jsx("button", { type: "button", "aria-label": tr("Edit message"), onClick: () => {
                                    setDraft(message.content);
                                    setEditing(true);
                                }, children: _jsx(Icon, { name: "pen" }) }) }) }))] })) }));
    }
    const streaming = message.status === "streaming";
    return (_jsxs("article", { className: cx("nv-msg", className), "data-enter": entering || undefined, "data-role": "assistant", "aria-label": tr("{name} said", { name: assistantName }), "aria-busy": streaming || undefined, children: [avatar && _jsx("div", { className: "nv-msg__avatar", children: avatar }), _jsxs("div", { className: "nv-msg__body", children: [avatar && _jsx("p", { className: "nv-msg__name", children: assistantName }), message.steps && message.steps.length > 0 && _jsx(AgentSteps, { steps: message.steps }), message.reasoning && (_jsx(Reasoning, { streaming: streaming && !message.content, durationMs: message.reasoningMs, children: message.reasoning })), _jsx(Parts, { message: message, where: "before", render: renderPart }), streaming && !message.content && _jsx(AiStatus, { children: activity ?? tr("Thinking") }), message.content && (_jsx("div", { className: "nv-msg__answer", "data-streaming": streaming || undefined, children: _jsx(Markdown, { sources: message.sources, headingLevel: headingLevel, children: message.content }) })), _jsx(Parts, { message: message, where: "after", render: renderPart }), message.status === "stopped" && _jsx("p", { className: "nv-msg__note", children: tr("You stopped this answer.") }), message.status === "error" && (_jsxs("div", { className: "nv-msg__error", role: "alert", children: [_jsx(Icon, { name: "alert-circle" }), _jsx("span", { children: message.error || tr("Something went wrong while answering.") }), onRetry && (_jsx(Button, { size: "sm", onClick: onRetry, children: tr("Try again") }))] })), message.sources && message.sources.length > 0 && !streaming && _jsx(SourceList, { folded: true, sources: message.sources }), !streaming && message.status !== "error" && (message.content || message.parts?.length) && _jsx(MessageActions, { message: message, onRetry: isLast ? onRetry : undefined, onFeedback: onFeedback })] })] }));
}
/** The scrolling conversation. It follows a streaming reply while you are at the bottom, leaves you
 *  alone when you scroll up, and offers a button back to the latest message. Screen readers hear
 *  each reply once, when it is complete, instead of every word as it streams. */
export function ChatThread({ messages, activity, assistantName: assistantNameProp, avatar, onRetry, onEdit, onFeedback, renderPart, empty, label: labelProp, headingLevel, className, ...props }) {
    const tr = useLabels();
    const assistantName = assistantNameProp === undefined ? tr("Assistant") : assistantNameProp;
    const label = labelProp === undefined ? tr("Conversation") : labelProp;
    const scroller = useRef(null);
    const [pinned, setPinned] = useState(true);
    const [announce, setAnnounce] = useState("");
    const last = messages[messages.length - 1];
    const lastStatus = last?.status;
    const lastId = last?.id;
    useLayoutEffect(() => {
        const el = scroller.current;
        if (el && pinned)
            el.scrollTop = el.scrollHeight;
    });
    // The composer below can grow, which makes this shorter. The last line stays in view.
    useEffect(() => {
        const el = scroller.current;
        if (!el || !pinned)
            return;
        const ro = new ResizeObserver(() => {
            el.scrollTop = el.scrollHeight;
        });
        ro.observe(el);
        return () => ro.disconnect();
    }, [pinned]);
    useEffect(() => {
        if (last?.role !== "assistant")
            return;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (lastStatus === "done")
            setAnnounce(tr("{name} replied: {answer}", { name: assistantName, answer: last.content.replace(/[*_#>`|]+/g, "").replace(/\s+/g, " ").trim().slice(0, 280) }));
        else if (lastStatus === "error")
            setAnnounce(tr("{name} could not answer.", { name: assistantName }));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [lastStatus, lastId]);
    const lastAssistant = messages.map((m) => m.role).lastIndexOf("assistant");
    return (_jsxs("div", { className: cx("nv-thread", className), ...props, children: [_jsx("div", { ref: scroller, className: "nv-thread__scroll", role: "log", "aria-label": label, "aria-live": "off", tabIndex: 0, onScroll: (e) => {
                    const el = e.currentTarget;
                    setPinned(el.scrollHeight - el.scrollTop - el.clientHeight < 48);
                }, children: _jsx("div", { className: "nv-thread__inner", children: messages.length === 0
                        ? empty
                        : messages.map((m, i) => (_jsx(Message, { message: m, assistantName: assistantName, avatar: avatar, activity: m.status === "streaming" ? activity : undefined, isLast: i === lastAssistant, onRetry: onRetry, onEdit: onEdit && m.role === "user" ? (text) => onEdit(m.id, text) : undefined, onFeedback: onFeedback && m.role === "assistant" ? (v) => onFeedback(m.id, v) : undefined, headingLevel: headingLevel, renderPart: renderPart }, m.id))) }) }), !pinned && (_jsxs("button", { type: "button", className: "nv-thread__jump", onClick: () => {
                    const el = scroller.current;
                    el?.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
                    setPinned(true);
                }, children: [_jsx(Icon, { name: "arrow-down" }), tr("Latest")] })), _jsx("p", { className: "nv-sr-only", "aria-live": "polite", children: announce })] }));
}
/** Where people write to the AI. Enter sends, Shift+Enter starts a new line, and Escape stops a reply
 *  that is streaming. The box grows with the text. */
export function ChatComposer({ onSend, busy = false, onStop, placeholder: placeholderProp, label: labelProp, attachments = false, tools, disclaimer: disclaimerProp, draft = "", draftKey, disabled, autoFocus, commands, className, }) {
    const tr = useLabels();
    const placeholder = placeholderProp === undefined ? tr("Ask anything") : placeholderProp;
    const label = labelProp === undefined ? tr("Message") : labelProp;
    const disclaimer = disclaimerProp === undefined ? tr("AI can make mistakes. Check important information.") : disclaimerProp;
    const id = useId();
    const [text, setText] = useState(draft);
    const [active, setActive] = useState(0);
    const [dismissed, setDismissed] = useState("");
    const slash = commands?.length && /^\/\S*$/.test(text) && dismissed !== text ? text.slice(1).toLowerCase() : null;
    const matches = slash === null ? [] : (commands ?? []).filter((c) => c.label.toLowerCase().includes(slash) || c.description?.toLowerCase().includes(slash));
    const menuOpen = matches.length > 0;
    const pick = (c) => {
        setText(c.insert);
        setActive(0);
        area.current?.focus();
    };
    const [files, setFiles] = useState([]);
    const area = useRef(null);
    const picker = useRef(null);
    // Thumbnails for pictures, made when picked and released when removed or sent.
    const previews = useRef(new Map());
    const [thumbs, setThumbs] = useState({});
    useEffect(() => {
        const map = previews.current;
        return () => map.forEach((url) => URL.revokeObjectURL(url));
    }, []);
    const lastDraft = useRef(draftKey);
    useEffect(() => {
        // Only a change counts. Taking focus on first show would scroll a page down to the composer;
        // a page that is only a chat can ask for that with autoFocus.
        if (draftKey === lastDraft.current)
            return;
        lastDraft.current = draftKey;
        // A new draft from outside, such as a picked suggestion, replaces the text.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (draftKey !== undefined)
            setText(draft);
        area.current?.focus();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [draftKey]);
    const canSend = !disabled && !busy && (text.trim().length > 0 || files.length > 0);
    const submit = (e) => {
        e?.preventDefault();
        if (!canSend)
            return;
        onSend(text, files);
        previews.current.forEach((url) => URL.revokeObjectURL(url));
        previews.current.clear();
        setThumbs({});
        setText("");
        setFiles([]);
        area.current?.focus();
    };
    const onKeyDown = (e) => {
        if (menuOpen) {
            const n = matches.length;
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => (a + (e.key === "ArrowDown" ? 1 : -1) + n) % n);
                return;
            }
            if ((e.key === "Enter" && !e.shiftKey) || e.key === "Tab") {
                e.preventDefault();
                pick(matches[Math.min(active, n - 1)]);
                return;
            }
            if (e.key === "Escape") {
                e.preventDefault();
                setDismissed(text);
                return;
            }
        }
        if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            submit();
        }
        else if (e.key === "Escape" && busy) {
            onStop?.();
        }
    };
    return (_jsxs("form", { className: cx("nv-composer", className), onSubmit: submit, "aria-label": tr("Send a message"), children: [_jsxs("div", { className: "nv-composer__box", children: [_jsx(AttachmentTray, { label: tr("Files to send"), items: files.map((f) => ({ id: f.id, name: f.name, size: f.size, type: f.type, previewUrl: thumbs[f.id] })), onRemove: (fid) => {
                            const url = previews.current.get(fid);
                            if (url)
                                URL.revokeObjectURL(url);
                            previews.current.delete(fid);
                            setThumbs(Object.fromEntries(previews.current));
                            setFiles((all) => all.filter((x) => x.id !== fid));
                            area.current?.focus();
                        } }), menuOpen && (_jsx("ul", { id: `${id}-cmds`, role: "listbox", "aria-label": tr("Commands"), className: "nv-composer__cmds", children: matches.map((c, i) => (_jsxs("li", { id: `${id}-cmd-${c.id}`, role: "option", "aria-selected": i === Math.min(active, matches.length - 1), onMouseDown: (e) => {
                                e.preventDefault();
                                pick(c);
                            }, children: [_jsx(Icon, { name: c.icon ?? "zap" }), _jsxs("span", { children: [_jsxs("strong", { children: ["/", c.label] }), c.description && _jsx("span", { children: c.description })] })] }, c.id))) })), _jsx("label", { htmlFor: id, className: "nv-sr-only", children: label }), _jsx("textarea", { ref: area, id: id, rows: 1, value: text, placeholder: placeholder, disabled: disabled, autoFocus: autoFocus, "aria-describedby": disclaimer ? `${id}-d` : undefined, "aria-controls": menuOpen ? `${id}-cmds` : undefined, "aria-autocomplete": commands?.length ? "list" : undefined, "aria-activedescendant": menuOpen ? `${id}-cmd-${matches[Math.min(active, matches.length - 1)].id}` : undefined, onChange: (e) => {
                            setText(e.target.value);
                            setActive(0);
                        }, onKeyDown: onKeyDown }), _jsxs("div", { className: "nv-composer__bar", children: [attachments && (_jsxs(_Fragment, { children: [_jsx("input", { ref: picker, type: "file", multiple: true, hidden: true, accept: typeof attachments === "string" ? attachments : undefined, onChange: (e) => {
                                            const picked = Array.from(e.target.files ?? []).map((file) => ({ id: `${file.name}-${file.size}-${file.lastModified}`, name: file.name, size: file.size, type: file.type, file }));
                                            for (const p of picked)
                                                if (p.type.startsWith("image/") && !previews.current.has(p.id) && typeof URL.createObjectURL === "function")
                                                    previews.current.set(p.id, URL.createObjectURL(p.file));
                                            setThumbs(Object.fromEntries(previews.current));
                                            setFiles((all) => [...all, ...picked.filter((p) => !all.some((a) => a.id === p.id))]);
                                            e.target.value = "";
                                        } }), _jsx(Tooltip, { content: "Attach files", children: _jsx("button", { type: "button", className: "nv-composer__icon", "aria-label": tr("Attach files"), onClick: () => picker.current?.click(), disabled: disabled, children: _jsx(Icon, { name: "paperclip" }) }) })] })), _jsx("div", { className: "nv-composer__tools", children: tools }), busy ? (_jsx("button", { type: "button", className: "nv-composer__send", "data-stop": "", "aria-label": tr("Stop answering"), onClick: onStop, children: _jsx(Icon, { name: "stop" }) })) : (_jsx("button", { type: "submit", className: "nv-composer__send", "aria-label": tr("Send"), disabled: !canSend, children: _jsx(Icon, { name: "arrow-up" }) }))] })] }), disclaimer && (_jsx("p", { id: `${id}-d`, className: "nv-composer__disclaimer", children: disclaimer }))] }));
}
