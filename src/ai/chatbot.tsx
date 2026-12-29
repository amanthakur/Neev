"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { Icon } from "../lib/icons.tsx";
import { useControllable } from "../lib/hooks.ts";
import { Tooltip } from "../components/tooltip.tsx";
import { ChatComposer, ChatThread, type RenderPart } from "./chat.tsx";
import { AiMark, PromptSuggestions, type PromptSuggestion } from "./parts.tsx";
import type { Responder } from "./types.ts";
import { useChat } from "./use-chat.ts";

export type ChatbotProps = {
  respond: Responder;
  /** The assistant's name, like "Ask Indigo". */
  title?: string;
  /** A line under the title. Say it is AI. */
  subtitle?: string;
  /** The first thing people read when they open it. */
  greeting?: ReactNode;
  suggestions?: PromptSuggestion[];
  /** What it will not do, stated up front. */
  limits?: string[];
  /** Text on the launcher button. */
  launcherLabel?: string;
  attachments?: boolean | string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Hide the floating launcher and open it yourself with `open`. */
  hideLauncher?: boolean;
  /** Draws part kinds Neev doesn't know. */
  renderPart?: RenderPart;
  className?: string;
};

/** A support or help assistant that floats in the corner of any app. It opens beside the page
 *  without blocking it, and Escape closes it and returns focus to where you were. */
export function Chatbot({
  respond,
  title: titleProp,
  subtitle: subtitleProp,
  greeting: greetingProp,
  suggestions = [],
  limits,
  launcherLabel: launcherLabelProp,
  attachments = false,
  open,
  defaultOpen = false,
  onOpenChange,
  hideLauncher = false,
  renderPart,
  className,
}: ChatbotProps) {
  const tr = useLabels();
  const title = titleProp === undefined ? tr("Assistant") : titleProp;
  const subtitle = subtitleProp === undefined ? tr("AI assistant. Answers can be wrong.") : subtitleProp;
  const greeting = greetingProp === undefined ? tr("Hi. Ask me anything about this app.") : greetingProp;
  const launcherLabel = launcherLabelProp === undefined ? tr("Ask AI") : launcherLabelProp;
  const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange);
  const chat = useChat({ respond });
  const titleId = useId();
  const launcher = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const wasOpen = useRef(isOpen);

  useEffect(() => {
    if (isOpen) panel.current?.querySelector("textarea")?.focus();
    else if (wasOpen.current) launcher.current?.focus();
    wasOpen.current = isOpen;
  }, [isOpen]);

  return (
    <div className={cx("nv-chatbot", className)}>
      {isOpen && (
        <section
          ref={panel}
          className="nv-chatbot__panel"
          role="dialog"
          aria-modal="false"
          aria-labelledby={titleId}
          onKeyDown={(e) => {
            if (e.key === "Escape" && chat.status !== "streaming") {
              e.stopPropagation();
              setOpen(false);
            }
          }}
        >
          <header className="nv-chatbot__head">
            <AiMark />
            <div className="nv-chatbot__titles">
              <h2 id={titleId}>{title}</h2>
              <p>{subtitle}</p>
            </div>
            {chat.messages.length > 0 && (
              <Tooltip content="New chat">
                <button type="button" className="nv-chatbot__icon" aria-label={tr("New chat")} onClick={chat.clear}>
                  <Icon name="new-chat" />
                </button>
              </Tooltip>
            )}
            <Tooltip content="Close">
              <button type="button" className="nv-chatbot__icon" aria-label={tr("Close {title}", { title })} onClick={() => setOpen(false)}>
                <Icon name="close" />
              </button>
            </Tooltip>
          </header>
          <ChatThread
            messages={chat.messages}
            activity={chat.activity}
            assistantName={title}
            onRetry={chat.retry}
            onEdit={chat.edit}
            onFeedback={chat.setFeedback}
            renderPart={renderPart}
            label={tr("Conversation with {title}", { title })}
            empty={
              <div className="nv-chatbot__empty">
                <p>{greeting}</p>
                {suggestions.length > 0 && <PromptSuggestions suggestions={suggestions} limits={limits} onPick={(p) => {
                      chat.send(p);
                      panel.current?.querySelector("textarea")?.focus();
                    }} />}
              </div>
            }
          />
          <ChatComposer
            onSend={chat.send}
            busy={chat.status === "streaming"}
            onStop={chat.stop}
            attachments={attachments}
            placeholder={`Message ${title}`}
            disclaimer={null}
          />
        </section>
      )}
      {!hideLauncher && (
        <button ref={launcher} type="button" className="nv-chatbot__launcher" aria-expanded={isOpen} aria-haspopup="dialog" onClick={() => setOpen(!isOpen)}>
          {isOpen ? <Icon name="close" /> : <AiMark size="sm" />}
          <span>{isOpen ? tr("Close") : launcherLabel}</span>
        </button>
      )}
    </div>
  );
}
