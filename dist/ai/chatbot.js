"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useRef } from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { Icon } from "../lib/icons.js";
import { useControllable } from "../lib/hooks.js";
import { Tooltip } from "../components/tooltip.js";
import { ChatComposer, ChatThread } from "./chat.js";
import { AiMark, PromptSuggestions } from "./parts.js";
import { useChat } from "./use-chat.js";
/** A support or help assistant that floats in the corner of any app. It opens beside the page
 *  without blocking it, and Escape closes it and returns focus to where you were. */
export function Chatbot({ respond, title: titleProp, subtitle: subtitleProp, greeting: greetingProp, suggestions = [], limits, launcherLabel: launcherLabelProp, attachments = false, open, defaultOpen = false, onOpenChange, hideLauncher = false, renderPart, className, }) {
    const tr = useLabels();
    const title = titleProp === undefined ? tr("Assistant") : titleProp;
    const subtitle = subtitleProp === undefined ? tr("AI assistant. Answers can be wrong.") : subtitleProp;
    const greeting = greetingProp === undefined ? tr("Hi. Ask me anything about this app.") : greetingProp;
    const launcherLabel = launcherLabelProp === undefined ? tr("Ask AI") : launcherLabelProp;
    const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange);
    const chat = useChat({ respond });
    const titleId = useId();
    const launcher = useRef(null);
    const panel = useRef(null);
    const wasOpen = useRef(isOpen);
    useEffect(() => {
        if (isOpen)
            panel.current?.querySelector("textarea")?.focus();
        else if (wasOpen.current)
            launcher.current?.focus();
        wasOpen.current = isOpen;
    }, [isOpen]);
    return (_jsxs("div", { className: cx("nv-chatbot", className), children: [isOpen && (_jsxs("section", { ref: panel, className: "nv-chatbot__panel", role: "dialog", "aria-modal": "false", "aria-labelledby": titleId, onKeyDown: (e) => {
                    if (e.key === "Escape" && chat.status !== "streaming") {
                        e.stopPropagation();
                        setOpen(false);
                    }
                }, children: [_jsxs("header", { className: "nv-chatbot__head", children: [_jsx(AiMark, {}), _jsxs("div", { className: "nv-chatbot__titles", children: [_jsx("h2", { id: titleId, children: title }), _jsx("p", { children: subtitle })] }), chat.messages.length > 0 && (_jsx(Tooltip, { content: "New chat", children: _jsx("button", { type: "button", className: "nv-chatbot__icon", "aria-label": tr("New chat"), onClick: chat.clear, children: _jsx(Icon, { name: "new-chat" }) }) })), _jsx(Tooltip, { content: "Close", children: _jsx("button", { type: "button", className: "nv-chatbot__icon", "aria-label": tr("Close {title}", { title }), onClick: () => setOpen(false), children: _jsx(Icon, { name: "close" }) }) })] }), _jsx(ChatThread, { messages: chat.messages, activity: chat.activity, assistantName: title, onRetry: chat.retry, onEdit: chat.edit, onFeedback: chat.setFeedback, renderPart: renderPart, label: tr("Conversation with {title}", { title }), empty: _jsxs("div", { className: "nv-chatbot__empty", children: [_jsx("p", { children: greeting }), suggestions.length > 0 && _jsx(PromptSuggestions, { suggestions: suggestions, limits: limits, onPick: (p) => {
                                        chat.send(p);
                                        panel.current?.querySelector("textarea")?.focus();
                                    } })] }) }), _jsx(ChatComposer, { onSend: chat.send, busy: chat.status === "streaming", onStop: chat.stop, attachments: attachments, placeholder: `Message ${title}`, disclaimer: null })] })), !hideLauncher && (_jsxs("button", { ref: launcher, type: "button", className: "nv-chatbot__launcher", "aria-expanded": isOpen, "aria-haspopup": "dialog", onClick: () => setOpen(!isOpen), children: [isOpen ? _jsx(Icon, { name: "close" }) : _jsx(AiMark, { size: "sm" }), _jsx("span", { children: isOpen ? tr("Close") : launcherLabel })] }))] }));
}
