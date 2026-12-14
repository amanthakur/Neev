"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useLayoutEffect, useRef, useState, } from "react";
import { cx } from "../lib/cx.js";
import { Icon } from "../lib/icons.js";
import { Button } from "../components/button.js";
import { Tooltip } from "../components/tooltip.js";
import { Markdown } from "./markdown.js";
import { AgentSteps, AiMark, AiStatus, Reasoning } from "./parts.js";
import { SourceList } from "./sources.js";
/* ---------- Message actions ---------- */
/** Copy, try again, and optional thumbs up or down. Feedback is never required, and a pick is
 *  acknowledged so people know it counted. */
export function MessageActions({ message, onRetry, onFeedback, className, }) {
    const [copied, setCopied] = useState(false);
    return (_jsxs("div", { className: cx("nv-msg-actions", className), role: "group", "aria-label": "Message actions", children: [_jsx(Tooltip, { content: copied ? "Copied" : "Copy", children: _jsx("button", { type: "button", "aria-label": "Copy", onClick: async () => {
                        await navigator.clipboard?.writeText(message.content);
                        setCopied(true);
                        setTimeout(() => setCopied(false), 1500);
                    }, children: _jsx(Icon, { name: copied ? "check" : "copy" }) }) }), onRetry && (_jsx(Tooltip, { content: "Try again", children: _jsx("button", { type: "button", "aria-label": "Try again", onClick: onRetry, children: _jsx(Icon, { name: "refresh" }) }) })), onFeedback && (_jsxs(_Fragment, { children: [_jsx(Tooltip, { content: "Good answer", children: _jsx("button", { type: "button", "aria-label": "Good answer", "aria-pressed": message.feedback === "up", onClick: () => onFeedback(message.feedback === "up" ? undefined : "up"), children: _jsx(Icon, { name: "thumb-up" }) }) }), _jsx(Tooltip, { content: "Bad answer", children: _jsx("button", { type: "button", "aria-label": "Bad answer", "aria-pressed": message.feedback === "down", onClick: () => onFeedback(message.feedback === "down" ? undefined : "down"), children: _jsx(Icon, { name: "thumb-down" }) }) }), _jsx("span", { className: "nv-msg-actions__thanks", role: "status", children: message.feedback ? "Thanks for the feedback" : "" })] }))] }));
}
/** One turn of a conversation. People's messages sit on the right; replies on the left with the AI
 *  mark, their reasoning, steps, sources and actions. */
export function Message({ message, assistantName = "Assistant", avatar, activity, isLast, onRetry, onEdit, onFeedback, className }) {
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(message.content);
    const editId = useId();
    if (message.role === "user") {
        return (_jsx("article", { className: cx("nv-msg", className), "data-role": "user", "aria-label": "You said", children: editing ? (_jsxs("form", { className: "nv-msg__edit", onSubmit: (e) => {
                    e.preventDefault();
                    setEditing(false);
                    onEdit?.(draft);
                }, children: [_jsx("label", { htmlFor: editId, className: "nv-sr-only", children: "Edit your message" }), _jsx("textarea", { id: editId, className: "nv-field nv-textarea", value: draft, onChange: (e) => setDraft(e.target.value), autoFocus: true }), _jsxs("div", { className: "nv-msg__edit-actions", children: [_jsx(Button, { size: "sm", variant: "ghost", onClick: () => setEditing(false), children: "Cancel" }), _jsx(Button, { size: "sm", variant: "primary", type: "submit", disabled: !draft.trim(), children: "Send" })] })] })) : (_jsxs(_Fragment, { children: [message.attachments && message.attachments.length > 0 && (_jsx("ul", { className: "nv-msg__files", "aria-label": "Attached files", children: message.attachments.map((a) => (_jsxs("li", { children: [_jsx(Icon, { name: "doc" }), a.name] }, a.id))) })), message.content && _jsx("div", { className: "nv-msg__bubble", children: message.content }), onEdit && (_jsx("div", { className: "nv-msg-actions nv-msg-actions--user", children: _jsx(Tooltip, { content: "Edit", children: _jsx("button", { type: "button", "aria-label": "Edit message", onClick: () => {
                                    setDraft(message.content);
                                    setEditing(true);
                                }, children: _jsx(Icon, { name: "pen" }) }) }) }))] })) }));
    }
    const streaming = message.status === "streaming";
    return (_jsxs("article", { className: cx("nv-msg", className), "data-role": "assistant", "aria-label": `${assistantName} said`, "aria-busy": streaming || undefined, children: [_jsx("div", { className: "nv-msg__avatar", children: avatar ?? _jsx(AiMark, {}) }), _jsxs("div", { className: "nv-msg__body", children: [_jsx("p", { className: "nv-msg__name", children: assistantName }), message.steps && message.steps.length > 0 && _jsx(AgentSteps, { steps: message.steps }), message.reasoning && (_jsx(Reasoning, { streaming: streaming && !message.content, durationMs: message.reasoningMs, children: message.reasoning })), streaming && !message.content && _jsx(AiStatus, { children: activity ?? "Thinking" }), message.content && (_jsx("div", { className: "nv-msg__answer", "data-streaming": streaming || undefined, children: _jsx(Markdown, { sources: message.sources, children: message.content }) })), message.status === "stopped" && _jsx("p", { className: "nv-msg__note", children: "You stopped this answer." }), message.status === "error" && (_jsxs("div", { className: "nv-msg__error", role: "alert", children: [_jsx(Icon, { name: "alert-circle" }), _jsx("span", { children: message.error || "Something went wrong while answering." }), onRetry && (_jsx(Button, { size: "sm", onClick: onRetry, children: "Try again" }))] })), message.sources && message.sources.length > 0 && !streaming && _jsx(SourceList, { sources: message.sources }), !streaming && message.status !== "error" && message.content && _jsx(MessageActions, { message: message, onRetry: isLast ? onRetry : undefined, onFeedback: onFeedback })] })] }));
}
/** The scrolling conversation. It follows a streaming reply while you are at the bottom, leaves you
 *  alone when you scroll up, and offers a button back to the latest message. Screen readers hear
 *  each reply once, when it is complete, instead of every word as it streams. */
export function ChatThread({ messages, activity, assistantName = "Assistant", avatar, onRetry, onEdit, onFeedback, empty, label = "Conversation", className, ...props }) {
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
    useEffect(() => {
        if (last?.role !== "assistant")
            return;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (lastStatus === "done")
            setAnnounce(`${assistantName} replied: ${last.content.slice(0, 280)}`);
        else if (lastStatus === "error")
            setAnnounce(`${assistantName} could not answer.`);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [lastStatus, lastId]);
    const lastAssistant = messages.map((m) => m.role).lastIndexOf("assistant");
    return (_jsxs("div", { className: cx("nv-thread", className), ...props, children: [_jsx("div", { ref: scroller, className: "nv-thread__scroll", role: "log", "aria-label": label, "aria-live": "off", tabIndex: 0, onScroll: (e) => {
                    const el = e.currentTarget;
                    setPinned(el.scrollHeight - el.scrollTop - el.clientHeight < 48);
                }, children: _jsx("div", { className: "nv-thread__inner", children: messages.length === 0
                        ? empty
                        : messages.map((m, i) => (_jsx(Message, { message: m, assistantName: assistantName, avatar: avatar, activity: m.status === "streaming" ? activity : undefined, isLast: i === lastAssistant, onRetry: onRetry, onEdit: onEdit && m.role === "user" ? (text) => onEdit(m.id, text) : undefined, onFeedback: onFeedback && m.role === "assistant" ? (v) => onFeedback(m.id, v) : undefined }, m.id))) }) }), !pinned && (_jsxs("button", { type: "button", className: "nv-thread__jump", onClick: () => {
                    const el = scroller.current;
                    el?.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
                    setPinned(true);
                }, children: [_jsx(Icon, { name: "arrow-down" }), "Latest"] })), _jsx("p", { className: "nv-sr-only", "aria-live": "polite", children: announce })] }));
}
/** Where people write to the AI. Enter sends, Shift+Enter starts a new line, and Escape stops a reply
 *  that is streaming. The box grows with the text. */
export function ChatComposer({ onSend, busy = false, onStop, placeholder = "Ask anything", label = "Message", attachments = false, tools, disclaimer = "AI can make mistakes. Check important information.", draft = "", draftKey, disabled, autoFocus, className, }) {
    const id = useId();
    const [text, setText] = useState(draft);
    const [files, setFiles] = useState([]);
    const area = useRef(null);
    const picker = useRef(null);
    useEffect(() => {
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
        setText("");
        setFiles([]);
        area.current?.focus();
    };
    const onKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            submit();
        }
        else if (e.key === "Escape" && busy) {
            onStop?.();
        }
    };
    return (_jsxs("form", { className: cx("nv-composer", className), onSubmit: submit, "aria-label": "Send a message", children: [_jsxs("div", { className: "nv-composer__box", children: [files.length > 0 && (_jsx("ul", { className: "nv-composer__files", "aria-label": "Files to send", children: files.map((f) => (_jsxs("li", { children: [_jsx(Icon, { name: "doc" }), _jsx("span", { children: f.name }), _jsx("button", { type: "button", "aria-label": `Remove ${f.name}`, onClick: () => setFiles((all) => all.filter((x) => x.id !== f.id)), children: _jsx(Icon, { name: "close" }) })] }, f.id))) })), _jsx("label", { htmlFor: id, className: "nv-sr-only", children: label }), _jsx("textarea", { ref: area, id: id, rows: 1, value: text, placeholder: placeholder, disabled: disabled, autoFocus: autoFocus, "aria-describedby": disclaimer ? `${id}-d` : undefined, onChange: (e) => setText(e.target.value), onKeyDown: onKeyDown }), _jsxs("div", { className: "nv-composer__bar", children: [attachments && (_jsxs(_Fragment, { children: [_jsx("input", { ref: picker, type: "file", multiple: true, hidden: true, accept: typeof attachments === "string" ? attachments : undefined, onChange: (e) => {
                                            const picked = Array.from(e.target.files ?? []).map((file) => ({ id: `${file.name}-${file.size}-${file.lastModified}`, name: file.name, size: file.size, type: file.type, file }));
                                            setFiles((all) => [...all, ...picked.filter((p) => !all.some((a) => a.id === p.id))]);
                                            e.target.value = "";
                                        } }), _jsx(Tooltip, { content: "Attach files", children: _jsx("button", { type: "button", className: "nv-composer__icon", "aria-label": "Attach files", onClick: () => picker.current?.click(), disabled: disabled, children: _jsx(Icon, { name: "paperclip" }) }) })] })), _jsx("div", { className: "nv-composer__tools", children: tools }), busy ? (_jsx("button", { type: "button", className: "nv-composer__send", "data-stop": "", "aria-label": "Stop answering", onClick: onStop, children: _jsx(Icon, { name: "stop" }) })) : (_jsx("button", { type: "submit", className: "nv-composer__send", "aria-label": "Send", disabled: !canSend, children: _jsx(Icon, { name: "arrow-up" }) }))] })] }), disclaimer && (_jsx("p", { id: `${id}-d`, className: "nv-composer__disclaimer", children: disclaimer }))] }));
}
