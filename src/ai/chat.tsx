"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { useEntrance } from "../lib/press.tsx";
import { Icon, type IconSource } from "../lib/icons.tsx";
import { Button } from "../components/button.tsx";
import { Tooltip } from "../components/tooltip.tsx";
import { Markdown } from "./markdown.tsx";
import { AgentSteps, AiStatus, Reasoning } from "./parts.tsx";
import { SourceList } from "./sources.tsx";
import { AttachmentTray, kindIcon } from "./asking.tsx";
import type { Attachment, ChatMessage, MessagePart } from "./types.ts";
import { AgentProgress, AgentTaskList, ThinkingTrace, ToolCall } from "./agent.tsx";
import { WebSearch } from "./asking.tsx";
import { PlacesCard, StockCard, WeatherCard } from "./cards.tsx";
import { MarketSummary, StockCompareCard, Watchlist } from "./markets.tsx";

/** Draws a part kind Neev doesn't know. Return null to skip it. */
export type RenderPart = (part: MessagePart, message: ChatMessage) => ReactNode;

const CARD_KINDS = new Set(["weather", "stock", "places", "compare", "watchlist", "market"]);

function Part({ part, message, render }: { part: MessagePart; message: ChatMessage; render?: RenderPart }) {
  const d = part.data ?? {};
  const live = message.status === "streaming";
  switch (part.kind) {
    case "thinking":
      return <ThinkingTrace {...d} streaming={live && d.streaming !== false && !message.content} />;
    case "tool":
      return <ToolCall {...d} />;
    case "search":
      return <WebSearch {...d} />;
    case "tasks":
      return <AgentTaskList {...d} />;
    case "progress":
      return <AgentProgress {...d} />;
    case "weather":
      return <WeatherCard {...d} />;
    case "stock":
      return <StockCard {...d} />;
    case "places":
      return <PlacesCard {...d} />;
    case "compare":
      return <StockCompareCard {...d} />;
    case "watchlist":
      return <Watchlist {...d} />;
    case "market":
      return <MarketSummary {...d} />;
    default:
      return <>{render?.(part, message) ?? null}</>;
  }
}

function Parts({ message, where, render }: { message: ChatMessage; where: "before" | "after"; render?: RenderPart }) {
  const list = (message.parts ?? []).filter((p) => (p.placement ?? (CARD_KINDS.has(p.kind) ? "after" : "before")) === where);
  if (!list.length) return null;
  return (
    <div className="nv-msg__parts" data-where={where}>
      {list.map((p) => (
        <Part key={p.id} part={p} message={message} render={render} />
      ))}
    </div>
  );
}

/* ---------- Message actions ---------- */

/** Copy, try again, and optional thumbs up or down. Feedback is never required, and a pick is
 *  acknowledged so people know it counted. */
export function MessageActions({
  message,
  onRetry,
  onFeedback,
  className,
}: {
  message: ChatMessage;
  onRetry?: () => void;
  onFeedback?: (value: "up" | "down" | undefined) => void;
  className?: string;
}) {
  const tr = useLabels();
  const [copied, setCopied] = useState(false);
  return (
    <div className={cx("nv-msg-actions", className)} role="group" aria-label={tr("Message actions")}>
      <Tooltip content={copied ? tr("Copied") : tr("Copy")}>
        <button
          type="button"
          aria-label={tr("Copy")}
          onClick={async () => {
            await navigator.clipboard?.writeText(message.content);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
        >
          <Icon name={copied ? "check" : "copy"} />
        </button>
      </Tooltip>
      {onRetry && (
        <Tooltip content="Try again">
          <button type="button" aria-label={tr("Try again")} onClick={onRetry}>
            <Icon name="refresh" />
          </button>
        </Tooltip>
      )}
      {onFeedback && (
        <>
          <Tooltip content="Good answer">
            <button type="button" aria-label={tr("Good answer")} aria-pressed={message.feedback === "up"} onClick={() => onFeedback(message.feedback === "up" ? undefined : "up")}>
              <Icon name="thumb-up" />
            </button>
          </Tooltip>
          <Tooltip content="Bad answer">
            <button type="button" aria-label={tr("Bad answer")} aria-pressed={message.feedback === "down"} onClick={() => onFeedback(message.feedback === "down" ? undefined : "down")}>
              <Icon name="thumb-down" />
            </button>
          </Tooltip>
          <span className="nv-msg-actions__thanks" role="status">
            {message.feedback ? tr("Thanks for the feedback") : ""}
          </span>
        </>
      )}
    </div>
  );
}

/* ---------- One message ---------- */

export type MessageProps = {
  message: ChatMessage;
  /** The assistant's name, read before each reply. */
  assistantName?: string;
  /** A picture and name beside each reply. Use it when several agents answer in one chat. */
  avatar?: ReactNode;
  /** What the AI is doing, while this message streams. */
  activity?: string;
  /** Show retry and the actions on this message (usually the last reply). */
  isLast?: boolean;
  onRetry?: () => void;
  onEdit?: (text: string) => void;
  onFeedback?: (value: "up" | "down" | undefined) => void;
  /** The level of the largest heading in an answer. h3 by default. */
  headingLevel?: 2 | 3 | 4;
  /** Draws part kinds Neev doesn't know. */
  renderPart?: RenderPart;
  className?: string;
};

/** One turn of a conversation. People's messages sit on the right in a quiet bubble. Replies use the
 *  whole column, like a page, with their steps, sources and actions. */
export function Message({ message, assistantName: assistantNameProp, avatar, activity, isLast, onRetry, onEdit, onFeedback, renderPart, headingLevel, className }: MessageProps) {
  const tr = useLabels();
  const assistantName = assistantNameProp === undefined ? tr("Assistant") : assistantNameProp;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(message.content);
  const editId = useId();
  const entering = useEntrance();

  if (message.role === "user") {
    return (
      <article className={cx("nv-msg", className)} data-enter={entering || undefined} data-role="user" aria-label={tr("You said")}>
        {editing ? (
          <form
            className="nv-msg__edit"
            onSubmit={(e) => {
              e.preventDefault();
              setEditing(false);
              onEdit?.(draft);
            }}
          >
            <label htmlFor={editId} className="nv-sr-only">
              {tr("Edit your message")}
            </label>
            <textarea id={editId} className="nv-field nv-textarea" value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus />
            <div className="nv-msg__edit-actions">
              <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>
                {tr("Cancel")}
              </Button>
              <Button size="sm" variant="primary" type="submit" disabled={!draft.trim()}>
                {tr("Send")}
              </Button>
            </div>
          </form>
        ) : (
          <>
            {message.attachments && message.attachments.length > 0 && (
              <ul className="nv-msg__files" aria-label={tr("Attached files")}>
                {message.attachments.map((a) => (
                  <li key={a.id}>
                    <Icon name={a.icon ?? kindIcon(a.type, a.name)} />
                    {a.name}
                  </li>
                ))}
              </ul>
            )}
            {message.content && <div className="nv-msg__bubble">{message.content}</div>}
            {onEdit && (
              <div className="nv-msg-actions nv-msg-actions--user">
                <Tooltip content="Edit">
                  <button
                    type="button"
                    aria-label={tr("Edit message")}
                    onClick={() => {
                      setDraft(message.content);
                      setEditing(true);
                    }}
                  >
                    <Icon name="pen" />
                  </button>
                </Tooltip>
              </div>
            )}
          </>
        )}
      </article>
    );
  }

  const streaming = message.status === "streaming";
  return (
    <article className={cx("nv-msg", className)} data-enter={entering || undefined} data-role="assistant" aria-label={tr("{name} said", { name: assistantName })} aria-busy={streaming || undefined}>
      {avatar && <div className="nv-msg__avatar">{avatar}</div>}
      <div className="nv-msg__body">
        {avatar && <p className="nv-msg__name">{assistantName}</p>}
        {message.steps && message.steps.length > 0 && <AgentSteps steps={message.steps} />}
        {message.reasoning && (
          <Reasoning streaming={streaming && !message.content} durationMs={message.reasoningMs}>
            {message.reasoning}
          </Reasoning>
        )}
        <Parts message={message} where="before" render={renderPart} />
        {streaming && !message.content && <AiStatus>{activity ?? tr("Thinking")}</AiStatus>}
        {message.content && (
          <div className="nv-msg__answer" data-streaming={streaming || undefined}>
            <Markdown sources={message.sources} headingLevel={headingLevel}>
              {message.content}
            </Markdown>
          </div>
        )}
        <Parts message={message} where="after" render={renderPart} />
        {message.status === "stopped" && <p className="nv-msg__note">{tr("You stopped this answer.")}</p>}
        {message.status === "error" && (
          <div className="nv-msg__error" role="alert">
            <Icon name="alert-circle" />
            <span>{message.error || tr("Something went wrong while answering.")}</span>
            {onRetry && (
              <Button size="sm" onClick={onRetry}>
                {tr("Try again")}
              </Button>
            )}
          </div>
        )}
        {message.sources && message.sources.length > 0 && !streaming && <SourceList folded sources={message.sources} />}
        {!streaming && message.status !== "error" && (message.content || message.parts?.length) && <MessageActions message={message} onRetry={isLast ? onRetry : undefined} onFeedback={onFeedback} />}
      </div>
    </article>
  );
}

/* ---------- Thread ---------- */

export type ChatThreadProps = Omit<ComponentProps<"div">, "children"> & {
  messages: ChatMessage[];
  activity?: string;
  assistantName?: string;
  avatar?: ReactNode;
  onRetry?: () => void;
  onEdit?: (id: string, text: string) => void;
  onFeedback?: (id: string, value: "up" | "down" | undefined) => void;
  /** Shown when there are no messages yet: a greeting and suggestions. */
  empty?: ReactNode;
  /** Names the conversation for screen readers. */
  label?: string;
  /** The level of the largest heading in an answer. h3 by default. */
  headingLevel?: 2 | 3 | 4;
  /** Draws part kinds Neev doesn't know. */
  renderPart?: RenderPart;
};

/** The scrolling conversation. It follows a streaming reply while you are at the bottom, leaves you
 *  alone when you scroll up, and offers a button back to the latest message. Screen readers hear
 *  each reply once, when it is complete, instead of every word as it streams. */
export function ChatThread({ messages, activity, assistantName: assistantNameProp, avatar, onRetry, onEdit, onFeedback, renderPart, empty, label: labelProp, headingLevel, className, ...props }: ChatThreadProps) {
  const tr = useLabels();
  const assistantName = assistantNameProp === undefined ? tr("Assistant") : assistantNameProp;
  const label = labelProp === undefined ? tr("Conversation") : labelProp;
  const scroller = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(true);
  const [announce, setAnnounce] = useState("");
  const last = messages[messages.length - 1];
  const lastStatus = last?.status;
  const lastId = last?.id;

  useLayoutEffect(() => {
    const el = scroller.current;
    if (el && pinned) el.scrollTop = el.scrollHeight;
  });
  // The composer below can grow, which makes this shorter. The last line stays in view.
  useEffect(() => {
    const el = scroller.current;
    if (!el || !pinned) return;
    const ro = new ResizeObserver(() => {
      el.scrollTop = el.scrollHeight;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [pinned]);

  useEffect(() => {
    if (last?.role !== "assistant") return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (lastStatus === "done") setAnnounce(tr("{name} replied: {answer}", { name: assistantName, answer: last.content.replace(/[*_#>`|]+/g, "").replace(/\s+/g, " ").trim().slice(0, 280) }));
    else if (lastStatus === "error") setAnnounce(tr("{name} could not answer.", { name: assistantName }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastStatus, lastId]);

  const lastAssistant = messages.map((m) => m.role).lastIndexOf("assistant");

  return (
    <div className={cx("nv-thread", className)} {...props}>
      <div
        ref={scroller}
        className="nv-thread__scroll"
        role="log"
        aria-label={label}
        aria-live="off"
        tabIndex={0}
        onScroll={(e) => {
          const el = e.currentTarget;
          setPinned(el.scrollHeight - el.scrollTop - el.clientHeight < 48);
        }}
      >
        <div className="nv-thread__inner">
          {messages.length === 0
            ? empty
            : messages.map((m, i) => (
                <Message
                  key={m.id}
                  message={m}
                  assistantName={assistantName}
                  avatar={avatar}
                  activity={m.status === "streaming" ? activity : undefined}
                  isLast={i === lastAssistant}
                  onRetry={onRetry}
                  onEdit={onEdit && m.role === "user" ? (text) => onEdit(m.id, text) : undefined}
                  onFeedback={onFeedback && m.role === "assistant" ? (v) => onFeedback(m.id, v) : undefined}
                  headingLevel={headingLevel}
                  renderPart={renderPart}
                />
              ))}
        </div>
      </div>
      {!pinned && (
        <button
          type="button"
          className="nv-thread__jump"
          onClick={() => {
            const el = scroller.current;
            el?.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
            setPinned(true);
          }}
        >
          <Icon name="arrow-down" />
          {tr("Latest")}
        </button>
      )}
      <p className="nv-sr-only" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}

/* ---------- Composer ---------- */

/** A command people pick by typing “/” at the start of the message. */
export type SlashCommand = {
  id: string;
  /** What people type after the slash, and see: “summarise”. */
  label: string;
  description?: string;
  icon?: IconSource;
  /** The text that replaces “/command” in the box. */
  insert: string;
};

export type ChatComposerProps = {
  onSend: (text: string, attachments: Attachment[]) => void;
  /** Commands that open when people type “/” at the start. */
  commands?: SlashCommand[];
  /** While true, the send button becomes Stop. */
  busy?: boolean;
  onStop?: () => void;
  placeholder?: string;
  /** Names the text box for screen readers. */
  label?: string;
  /** Lets people attach files. Pass the accepted types, like "image/*,.pdf", or true for any. */
  attachments?: boolean | string;
  /** Controls beside the send button, like a model picker. */
  tools?: ReactNode;
  /** A short line under the composer. Say that AI can be wrong. */
  disclaimer?: ReactNode;
  /** Start with this text, for example from a picked suggestion. Change `draftKey` to set it again. */
  draft?: string;
  draftKey?: string | number;
  disabled?: boolean;
  autoFocus?: boolean;
  className?: string;
};

/** Where people write to the AI. Enter sends, Shift+Enter starts a new line, and Escape stops a reply
 *  that is streaming. The box grows with the text. */
export function ChatComposer({
  onSend,
  busy = false,
  onStop,
  placeholder: placeholderProp,
  label: labelProp,
  attachments = false,
  tools,
  disclaimer: disclaimerProp,
  draft = "",
  draftKey,
  disabled,
  autoFocus,
  commands,
  className,
}: ChatComposerProps) {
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
  const pick = (c: SlashCommand) => {
    setText(c.insert);
    setActive(0);
    area.current?.focus();
  };
  const [files, setFiles] = useState<Attachment[]>([]);
  const area = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  // Thumbnails for pictures, made when picked and released when removed or sent.
  const previews = useRef(new Map<string, string>());
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  useEffect(() => {
    const map = previews.current;
    return () => map.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const lastDraft = useRef(draftKey);
  useEffect(() => {
    // Only a change counts. Taking focus on first show would scroll a page down to the composer;
    // a page that is only a chat can ask for that with autoFocus.
    if (draftKey === lastDraft.current) return;
    lastDraft.current = draftKey;
    // A new draft from outside, such as a picked suggestion, replaces the text.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (draftKey !== undefined) setText(draft);
    area.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftKey]);

  const canSend = !disabled && !busy && (text.trim().length > 0 || files.length > 0);
  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (!canSend) return;
    onSend(text, files);
    previews.current.forEach((url) => URL.revokeObjectURL(url));
    previews.current.clear();
    setThumbs({});
    setText("");
    setFiles([]);
    area.current?.focus();
  };
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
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
    } else if (e.key === "Escape" && busy) {
      onStop?.();
    }
  };

  return (
    <form className={cx("nv-composer", className)} onSubmit={submit} aria-label={tr("Send a message")}>
      <div className="nv-composer__box">
        <AttachmentTray
          label={tr("Files to send")}
          items={files.map((f) => ({ id: f.id, name: f.name, size: f.size, type: f.type, previewUrl: thumbs[f.id] }))}
          onRemove={(fid) => {
            const url = previews.current.get(fid);
            if (url) URL.revokeObjectURL(url);
            previews.current.delete(fid);
            setThumbs(Object.fromEntries(previews.current));
            setFiles((all) => all.filter((x) => x.id !== fid));
            area.current?.focus();
          }}
        />
        {menuOpen && (
          <ul id={`${id}-cmds`} role="listbox" aria-label={tr("Commands")} className="nv-composer__cmds">
            {matches.map((c, i) => (
              <li
                key={c.id}
                id={`${id}-cmd-${c.id}`}
                role="option"
                aria-selected={i === Math.min(active, matches.length - 1)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  pick(c);
                }}
              >
                <Icon name={c.icon ?? "zap"} />
                <span>
                  <strong>/{c.label}</strong>
                  {c.description && <span>{c.description}</span>}
                </span>
              </li>
            ))}
          </ul>
        )}
        <label htmlFor={id} className="nv-sr-only">
          {label}
        </label>
        <textarea
          ref={area}
          id={id}
          rows={1}
          value={text}
          placeholder={placeholder}
          disabled={disabled}
          autoFocus={autoFocus}
          aria-describedby={disclaimer ? `${id}-d` : undefined}
          aria-controls={menuOpen ? `${id}-cmds` : undefined}
          aria-autocomplete={commands?.length ? "list" : undefined}
          aria-activedescendant={menuOpen ? `${id}-cmd-${matches[Math.min(active, matches.length - 1)].id}` : undefined}
          onChange={(e) => {
            setText(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
        />
        <div className="nv-composer__bar">
          {attachments && (
            <>
              <input
                ref={picker}
                type="file"
                multiple
                hidden
                accept={typeof attachments === "string" ? attachments : undefined}
                onChange={(e) => {
                  const picked = Array.from(e.target.files ?? []).map((file) => ({ id: `${file.name}-${file.size}-${file.lastModified}`, name: file.name, size: file.size, type: file.type, file }));
                  for (const p of picked) if (p.type.startsWith("image/") && !previews.current.has(p.id) && typeof URL.createObjectURL === "function") previews.current.set(p.id, URL.createObjectURL(p.file));
                  setThumbs(Object.fromEntries(previews.current));
                  setFiles((all) => [...all, ...picked.filter((p) => !all.some((a) => a.id === p.id))]);
                  e.target.value = "";
                }}
              />
              <Tooltip content="Attach files">
                <button type="button" className="nv-composer__icon" aria-label={tr("Attach files")} onClick={() => picker.current?.click()} disabled={disabled}>
                  <Icon name="paperclip" />
                </button>
              </Tooltip>
            </>
          )}
          <div className="nv-composer__tools">{tools}</div>
          {busy ? (
            <button type="button" className="nv-composer__send" data-stop="" aria-label={tr("Stop answering")} onClick={onStop}>
              <Icon name="stop" />
            </button>
          ) : (
            <button type="submit" className="nv-composer__send" aria-label={tr("Send")} disabled={!canSend}>
              <Icon name="arrow-up" />
            </button>
          )}
        </div>
      </div>
      {disclaimer && (
        <p id={`${id}-d`} className="nv-composer__disclaimer">
          {disclaimer}
        </p>
      )}
    </form>
  );
}
