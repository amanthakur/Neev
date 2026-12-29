"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { useIsoLayoutEffect } from "../lib/hooks.js";
import { Icon } from "../lib/icons.js";
import { Select } from "../components/field.js";
import { Tooltip } from "../components/tooltip.js";
import { ChatComposer, ChatThread } from "./chat.js";
import { AiMark, PromptSuggestions } from "./parts.js";
import { SourceList } from "./sources.js";
import { useChat } from "./use-chat.js";
const newId = () => `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const titleOf = (messages, empty) => {
    const first = messages.find((m) => m.role === "user")?.content.trim() ?? "";
    return first ? (first.length > 48 ? `${first.slice(0, 46)}…` : first) : empty;
};
function Thread({ conversation, respond, model, onChange, assistantName, greeting, start, suggestions, limits, attachments, disclaimer, tools, renderPart, answerLevel, commands, }) {
    const tr = useLabels();
    const modelRef = useRef(model);
    useIsoLayoutEffect(() => {
        modelRef.current = model;
    });
    const withModel = useMemo(() => (msgs, opts) => respond(msgs, { ...opts, model: modelRef.current }), [respond]);
    const chat = useChat({ respond: withModel, initialMessages: conversation.messages });
    const composerRef = useRef(null);
    const last = chat.messages[chat.messages.length - 1];
    const settled = chat.status === "idle" && last?.role === "assistant";
    // On a wide screen the sources of the latest answer stand beside it.
    const cited = [...chat.messages].reverse().find((m) => m.sources?.length && m.status !== "streaming");
    const report = useRef(onChange);
    useIsoLayoutEffect(() => {
        report.current = onChange;
    });
    // Save when a message is added and when a reply finishes, not on every streamed word.
    useEffect(() => {
        if (chat.status === "idle")
            report.current(chat.messages);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [chat.status, chat.messages.length, chat.messages[chat.messages.length - 1]?.feedback]);
    return (_jsxs("div", { className: "nv-assistant__body", children: [_jsxs("div", { className: "nv-assistant__column", children: [_jsx(ChatThread, { className: "nv-assistant__thread", messages: chat.messages, activity: chat.activity, assistantName: assistantName, onRetry: chat.retry, onEdit: chat.edit, onFeedback: chat.setFeedback, renderPart: renderPart, headingLevel: answerLevel, label: conversation.title, empty: _jsxs("div", { className: "nv-assistant__empty", children: [_jsx("h2", { children: greeting }), start, suggestions.length > 0 && _jsx(PromptSuggestions, { suggestions: suggestions, limits: limits, onPick: (p) => {
                                        chat.send(p);
                                        composerRef.current?.querySelector("textarea")?.focus();
                                    } })] }) }), _jsxs("div", { className: "nv-assistant__composer", ref: composerRef, children: [settled && last.followUps && last.followUps.length > 0 && (_jsx(PromptSuggestions, { layout: "chips", label: tr("Ask next"), suggestions: last.followUps.map((prompt) => ({ prompt })), onPick: chat.send })), _jsx(ChatComposer, { onSend: chat.send, busy: chat.status === "streaming", onStop: chat.stop, attachments: attachments, placeholder: `Message ${assistantName}`, tools: tools, disclaimer: disclaimer, commands: commands, autoFocus: true })] })] }), cited?.sources && (_jsx("aside", { className: "nv-assistant__rail", "aria-label": tr("Sources of the latest answer"), children: _jsx(SourceList, { sources: cited.sources }) }))] }));
}
/** A full-page AI assistant: conversation history, a model picker, streaming answers with reasoning,
 *  steps and sources, attachments, stop, retry, edit and feedback. Plug in your AI with `respond`. */
export function AssistantChat({ respond, assistantName: assistantNameProp, greeting: greetingProp, start, mark, suggestions = [], limits, models, defaultModel, attachments = true, storageKey, initialConversations, defaultConversation, disclaimer: disclaimerProp, headingLevel = 1, renderPart, commands, className, }) {
    const tr = useLabels();
    const assistantName = assistantNameProp === undefined ? tr("Assistant") : assistantNameProp;
    const greeting = greetingProp === undefined ? tr("What can I help with?") : greetingProp;
    const disclaimer = disclaimerProp === undefined ? tr("AI can make mistakes. Check important information.") : disclaimerProp;
    const Heading = headingLevel === 2 ? "h2" : "h1";
    const [conversations, setConversations] = useState(() => initialConversations ?? []);
    const [activeId, setActiveId] = useState(() => defaultConversation ?? newId());
    const [model, setModel] = useState(defaultModel ?? models?.[0]?.id);
    const [historyOpen, setHistoryOpen] = useState(false);
    const drawer = useRef(null);
    const modelId = useId();
    useEffect(() => {
        if (!storageKey)
            return;
        try {
            const saved = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
            // Saved chats are only known in the browser.
            // eslint-disable-next-line react-hooks/set-state-in-effect
            if (Array.isArray(saved) && saved.length)
                setConversations(saved);
        }
        catch {
            /* ignore unreadable storage */
        }
    }, [storageKey]);
    useEffect(() => {
        const d = drawer.current;
        if (!d)
            return;
        if (historyOpen && !d.open)
            d.showModal();
        if (!historyOpen && d.open)
            d.close();
    }, [historyOpen]);
    const active = conversations.find((c) => c.id === activeId) ?? { id: activeId, title: tr("New chat"), messages: [], updatedAt: 0 };
    const save = (messages) => {
        if (!messages.length)
            return;
        setConversations((all) => {
            const next = [{ ...active, messages, title: active.messages.length ? active.title : titleOf(messages, tr("New chat")), updatedAt: Date.now() }, ...all.filter((c) => c.id !== active.id)];
            if (storageKey) {
                try {
                    localStorage.setItem(storageKey, JSON.stringify(next.slice(0, 50).map((c) => ({ ...c, messages: c.messages.map((m) => ({ ...m, attachments: undefined })) }))));
                }
                catch {
                    /* storage full or blocked */
                }
            }
            return next;
        });
    };
    const startNew = () => {
        setActiveId(newId());
        setHistoryOpen(false);
    };
    const history = (_jsxs("nav", { className: "nv-assistant__history", "aria-label": tr("Chats"), children: [_jsxs("p", { className: "nv-assistant__brand", children: [mark ?? _jsx(AiMark, { size: "sm" }), assistantName] }), _jsxs("button", { type: "button", className: "nv-assistant__new", onClick: startNew, children: [_jsx(Icon, { name: "new-chat" }), tr("New chat")] }), conversations.length > 0 && _jsx("p", { className: "nv-assistant__history-label", children: tr("Recent") }), _jsx("ul", { children: conversations.map((c) => (_jsx("li", { children: _jsx("button", { type: "button", "aria-current": c.id === activeId ? "page" : undefined, onClick: () => {
                            setActiveId(c.id);
                            setHistoryOpen(false);
                        }, children: c.title }) }, c.id))) })] }));
    const tools = models && models.length > 1 && (_jsxs(_Fragment, { children: [_jsx("label", { htmlFor: modelId, className: "nv-sr-only", children: tr("Model") }), _jsx(Select, { id: modelId, size: "sm", value: model, onChange: (e) => setModel(e.target.value), className: "nv-assistant__model", children: models.map((m) => (_jsx("option", { value: m.id, children: m.label }, m.id))) })] }));
    return (_jsxs("div", { className: cx("nv-assistant", className), children: [_jsx("aside", { className: "nv-assistant__side", children: history }), _jsx("dialog", { ref: drawer, className: "nv-assistant__drawer", "aria-label": tr("Chats"), onClose: () => setHistoryOpen(false), onClick: (e) => e.target === e.currentTarget && setHistoryOpen(false), children: historyOpen && history }), _jsxs("section", { className: "nv-assistant__main", "aria-label": assistantName, children: [_jsxs("header", { className: "nv-assistant__bar", children: [_jsx(Tooltip, { content: "Chats", children: _jsx("button", { type: "button", className: "nv-assistant__icon nv-assistant__history-btn", "aria-label": tr("Show chats"), onClick: () => setHistoryOpen(true), children: _jsx(Icon, { name: "menu" }) }) }), _jsx(Heading, { className: "nv-assistant__title", children: active.title }), _jsx(Tooltip, { content: "New chat", children: _jsx("button", { type: "button", className: "nv-assistant__icon", "aria-label": tr("New chat"), onClick: startNew, children: _jsx(Icon, { name: "new-chat" }) }) })] }), _jsx(Thread, { conversation: active, respond: respond, model: model, onChange: save, assistantName: assistantName, greeting: greeting, answerLevel: headingLevel === 2 ? 3 : 2, start: start, suggestions: suggestions, limits: limits, attachments: attachments, disclaimer: disclaimer, tools: tools, renderPart: renderPart, commands: commands }, active.id)] })] }));
}
