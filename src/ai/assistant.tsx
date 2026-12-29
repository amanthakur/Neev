"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { useIsoLayoutEffect } from "../lib/hooks.ts";
import { Icon } from "../lib/icons.tsx";
import { Select } from "../components/field.tsx";
import { Tooltip } from "../components/tooltip.tsx";
import { ChatComposer, ChatThread, type RenderPart, type SlashCommand } from "./chat.tsx";
import { AiMark, PromptSuggestions, type PromptSuggestion } from "./parts.tsx";
import type { ChatMessage, Responder } from "./types.ts";
import { SourceList } from "./sources.tsx";
import { useChat } from "./use-chat.ts";

export type Conversation = { id: string; title: string; messages: ChatMessage[]; updatedAt: number };
export type ModelOption = { id: string; label: string; /** What it is good at. */ description?: string; badge?: string; disabled?: boolean };

export type AssistantChatProps = {
  /** Your AI. It also receives the chosen model as `options.model`. */
  respond: Responder;
  assistantName?: string;
  /** The headline on a new chat. */
  greeting?: ReactNode;
  /** Shown under the headline: what is waiting for people, such as NeedsYou. */
  start?: ReactNode;
  /** Your own mark, above the chats. Defaults to AiMark. */
  mark?: ReactNode;
  suggestions?: PromptSuggestion[];
  limits?: string[];
  /** Models people can choose between. Leave out to hide the picker. */
  models?: ModelOption[];
  defaultModel?: string;
  attachments?: boolean | string;
  /** Keeps conversations in this browser under this key, so they survive a reload. */
  storageKey?: string;
  initialConversations?: Conversation[];
  /** Open this one first, instead of a new chat. */
  defaultConversation?: string;
  disclaimer?: ReactNode;
  /** The level of the chat title. Use 2 when the assistant sits inside a page that has its own h1. */
  headingLevel?: 1 | 2;
  /** Draws part kinds Neev doesn't know. Built-in kinds draw themselves. */
  renderPart?: RenderPart;
  /** Commands that open when people type “/”. */
  commands?: SlashCommand[];
  className?: string;
};

const newId = () => `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const titleOf = (messages: ChatMessage[], empty: string) => {
  const first = messages.find((m) => m.role === "user")?.content.trim() ?? "";
  return first ? (first.length > 48 ? `${first.slice(0, 46)}…` : first) : empty;
};

function Thread({
  conversation,
  respond,
  model,
  onChange,
  assistantName,
  greeting,
  start,
  suggestions,
  limits,
  attachments,
  disclaimer,
  tools,
  renderPart,
  answerLevel,
  commands,
}: {
  conversation: Conversation;
  respond: Responder;
  model?: string;
  onChange: (messages: ChatMessage[]) => void;
  assistantName: string;
  greeting: ReactNode;
  start?: ReactNode;
  suggestions: PromptSuggestion[];
  limits?: string[];
  attachments: boolean | string;
  disclaimer?: ReactNode;
  tools: ReactNode;
  renderPart?: RenderPart;
  answerLevel: 2 | 3;
  commands?: SlashCommand[];
}) {
  const tr = useLabels();
  const modelRef = useRef(model);
  useIsoLayoutEffect(() => {
    modelRef.current = model;
  });
  const withModel = useMemo<Responder>(() => (msgs, opts) => respond(msgs, { ...opts, model: modelRef.current }), [respond]);
  const chat = useChat({ respond: withModel, initialMessages: conversation.messages });
  const composerRef = useRef<HTMLDivElement>(null);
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
    if (chat.status === "idle") report.current(chat.messages);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chat.status, chat.messages.length, chat.messages[chat.messages.length - 1]?.feedback]);

  return (
    <div className="nv-assistant__body">
      <div className="nv-assistant__column">
        <ChatThread
          className="nv-assistant__thread"
          messages={chat.messages}
          activity={chat.activity}
          assistantName={assistantName}
          onRetry={chat.retry}
          onEdit={chat.edit}
          onFeedback={chat.setFeedback}
          renderPart={renderPart}
          headingLevel={answerLevel}
          label={conversation.title}
          empty={
            <div className="nv-assistant__empty">
              <h2>{greeting}</h2>
              {start}
              {suggestions.length > 0 && <PromptSuggestions suggestions={suggestions} limits={limits} onPick={(p) => {
                    chat.send(p);
                    composerRef.current?.querySelector("textarea")?.focus();
                  }} />}
            </div>
          }
        />
        <div className="nv-assistant__composer" ref={composerRef}>
          {settled && last.followUps && last.followUps.length > 0 && (
            <PromptSuggestions layout="chips" label={tr("Ask next")} suggestions={last.followUps.map((prompt) => ({ prompt }))} onPick={chat.send} />
          )}
          <ChatComposer
            onSend={chat.send}
            busy={chat.status === "streaming"}
            onStop={chat.stop}
            attachments={attachments}
            placeholder={`Message ${assistantName}`}
            tools={tools}
            disclaimer={disclaimer}
            commands={commands}
            autoFocus
          />
        </div>
      </div>
      {cited?.sources && (
        <aside className="nv-assistant__rail" aria-label={tr("Sources of the latest answer")}>
          <SourceList sources={cited.sources} />
        </aside>
      )}
    </div>
  );
}

/** A full-page AI assistant: conversation history, a model picker, streaming answers with reasoning,
 *  steps and sources, attachments, stop, retry, edit and feedback. Plug in your AI with `respond`. */
export function AssistantChat({
  respond,
  assistantName: assistantNameProp,
  greeting: greetingProp,
  start,
  mark,
  suggestions = [],
  limits,
  models,
  defaultModel,
  attachments = true,
  storageKey,
  initialConversations,
  defaultConversation,
  disclaimer: disclaimerProp,
  headingLevel = 1,
  renderPart,
  commands,
  className,
}: AssistantChatProps) {
  const tr = useLabels();
  const assistantName = assistantNameProp === undefined ? tr("Assistant") : assistantNameProp;
  const greeting = greetingProp === undefined ? tr("What can I help with?") : greetingProp;
  const disclaimer = disclaimerProp === undefined ? tr("AI can make mistakes. Check important information.") : disclaimerProp;
  const Heading = headingLevel === 2 ? "h2" : "h1";
  const [conversations, setConversations] = useState<Conversation[]>(() => initialConversations ?? []);
  const [activeId, setActiveId] = useState<string>(() => defaultConversation ?? newId());
  const [model, setModel] = useState(defaultModel ?? models?.[0]?.id);
  const [historyOpen, setHistoryOpen] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const modelId = useId();

  useEffect(() => {
    if (!storageKey) return;
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? "[]") as Conversation[];
      // Saved chats are only known in the browser.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (Array.isArray(saved) && saved.length) setConversations(saved);
    } catch {
      /* ignore unreadable storage */
    }
  }, [storageKey]);

  useEffect(() => {
    const d = drawer.current;
    if (!d) return;
    if (historyOpen && !d.open) d.showModal();
    if (!historyOpen && d.open) d.close();
  }, [historyOpen]);

  const active: Conversation = conversations.find((c) => c.id === activeId) ?? { id: activeId, title: tr("New chat"), messages: [], updatedAt: 0 };

  const save = (messages: ChatMessage[]) => {
    if (!messages.length) return;
    setConversations((all) => {
      const next = [{ ...active, messages, title: active.messages.length ? active.title : titleOf(messages, tr("New chat")), updatedAt: Date.now() }, ...all.filter((c) => c.id !== active.id)];
      if (storageKey) {
        try {
          localStorage.setItem(storageKey, JSON.stringify(next.slice(0, 50).map((c) => ({ ...c, messages: c.messages.map((m) => ({ ...m, attachments: undefined })) }))));
        } catch {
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

  const history = (
    <nav className="nv-assistant__history" aria-label={tr("Chats")}>
      <p className="nv-assistant__brand">
        {mark ?? <AiMark size="sm" />}
        {assistantName}
      </p>
      <button type="button" className="nv-assistant__new" onClick={startNew}>
        <Icon name="new-chat" />
        {tr("New chat")}
      </button>
      {conversations.length > 0 && <p className="nv-assistant__history-label">{tr("Recent")}</p>}
      <ul>
        {conversations.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              aria-current={c.id === activeId ? "page" : undefined}
              onClick={() => {
                setActiveId(c.id);
                setHistoryOpen(false);
              }}
            >
              {c.title}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );

  const tools = models && models.length > 1 && (
    <>
      <label htmlFor={modelId} className="nv-sr-only">
        {tr("Model")}
      </label>
      <Select id={modelId} size="sm" value={model} onChange={(e) => setModel(e.target.value)} className="nv-assistant__model">
        {models.map((m) => (
          <option key={m.id} value={m.id}>
            {m.label}
          </option>
        ))}
      </Select>
    </>
  );

  return (
    <div className={cx("nv-assistant", className)}>
      <aside className="nv-assistant__side">{history}</aside>
      <dialog ref={drawer} className="nv-assistant__drawer" aria-label={tr("Chats")} onClose={() => setHistoryOpen(false)} onClick={(e) => e.target === e.currentTarget && setHistoryOpen(false)}>
        {historyOpen && history}
      </dialog>
      <section className="nv-assistant__main" aria-label={assistantName}>
        <header className="nv-assistant__bar">
          <Tooltip content="Chats">
            <button type="button" className="nv-assistant__icon nv-assistant__history-btn" aria-label={tr("Show chats")} onClick={() => setHistoryOpen(true)}>
              <Icon name="menu" />
            </button>
          </Tooltip>
          <Heading className="nv-assistant__title">{active.title}</Heading>
          <Tooltip content="New chat">
            <button type="button" className="nv-assistant__icon" aria-label={tr("New chat")} onClick={startNew}>
              <Icon name="new-chat" />
            </button>
          </Tooltip>
        </header>
        <Thread
          key={active.id}
          conversation={active}
          respond={respond}
          model={model}
          onChange={save}
          assistantName={assistantName}
          greeting={greeting}
          answerLevel={headingLevel === 2 ? 3 : 2}
          start={start}
          suggestions={suggestions}
          limits={limits}
          attachments={attachments}
          disclaimer={disclaimer}
          tools={tools}
          renderPart={renderPart}
          commands={commands}
        />
      </section>
    </div>
  );
}
