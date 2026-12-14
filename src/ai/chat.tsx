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
import { Icon } from "../lib/icons.tsx";
import { Button } from "../components/button.tsx";
import { Tooltip } from "../components/tooltip.tsx";
import { Markdown } from "./markdown.tsx";
import { AgentSteps, AiMark, AiStatus, Reasoning } from "./parts.tsx";
import { SourceList } from "./sources.tsx";
import type { Attachment, ChatMessage } from "./types.ts";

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
  const [copied, setCopied] = useState(false);
  return (
    <div className={cx("nv-msg-actions", className)} role="group" aria-label="Message actions">
      <Tooltip content={copied ? "Copied" : "Copy"}>
        <button
          type="button"
          aria-label="Copy"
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
          <button type="button" aria-label="Try again" onClick={onRetry}>
            <Icon name="refresh" />
          </button>
        </Tooltip>
      )}
      {onFeedback && (
        <>
          <Tooltip content="Good answer">
            <button type="button" aria-label="Good answer" aria-pressed={message.feedback === "up"} onClick={() => onFeedback(message.feedback === "up" ? undefined : "up")}>
              <Icon name="thumb-up" />
            </button>
          </Tooltip>
          <Tooltip content="Bad answer">
            <button type="button" aria-label="Bad answer" aria-pressed={message.feedback === "down"} onClick={() => onFeedback(message.feedback === "down" ? undefined : "down")}>
              <Icon name="thumb-down" />
            </button>
          </Tooltip>
          <span className="nv-msg-actions__thanks" role="status">
            {message.feedback ? "Thanks for the feedback" : ""}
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
  /** Your own avatar for the assistant. Defaults to the AI mark. */
  avatar?: ReactNode;
  /** What the AI is doing, while this message streams. */
  activity?: string;
  /** Show retry and the actions on this message (usually the last reply). */
  isLast?: boolean;
  onRetry?: () => void;
  onEdit?: (text: string) => void;
  onFeedback?: (value: "up" | "down" | undefined) => void;
  className?: string;
};

/** One turn of a conversation. People's messages sit on the right; replies on the left with the AI
 *  mark, their reasoning, steps, sources and actions. */
export function Message({ message, assistantName = "Assistant", avatar, activity, isLast, onRetry, onEdit, onFeedback, className }: MessageProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(message.content);
  const editId = useId();

  if (message.role === "user") {
    return (
      <article className={cx("nv-msg", className)} data-role="user" aria-label="You said">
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
              Edit your message
            </label>
            <textarea id={editId} className="nv-field nv-textarea" value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus />
            <div className="nv-msg__edit-actions">
              <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>
                Cancel
              </Button>
              <Button size="sm" variant="primary" type="submit" disabled={!draft.trim()}>
                Send
              </Button>
            </div>
          </form>
        ) : (
          <>
            {message.attachments && message.attachments.length > 0 && (
              <ul className="nv-msg__files" aria-label="Attached files">
                {message.attachments.map((a) => (
                  <li key={a.id}>
                    <Icon name="doc" />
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
                    aria-label="Edit message"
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
    <article className={cx("nv-msg", className)} data-role="assistant" aria-label={`${assistantName} said`} aria-busy={streaming || undefined}>
      <div className="nv-msg__avatar">{avatar ?? <AiMark />}</div>
      <div className="nv-msg__body">
        <p className="nv-msg__name">{assistantName}</p>
        {message.steps && message.steps.length > 0 && <AgentSteps steps={message.steps} />}
        {message.reasoning && (
          <Reasoning streaming={streaming && !message.content} durationMs={message.reasoningMs}>
            {message.reasoning}
          </Reasoning>
        )}
        {streaming && !message.content && <AiStatus>{activity ?? "Thinking"}</AiStatus>}
        {message.content && (
          <div className="nv-msg__answer" data-streaming={streaming || undefined}>
            <Markdown sources={message.sources}>{message.content}</Markdown>
          </div>
        )}
        {message.status === "stopped" && <p className="nv-msg__note">You stopped this answer.</p>}
        {message.status === "error" && (
          <div className="nv-msg__error" role="alert">
            <Icon name="alert-circle" />
            <span>{message.error || "Something went wrong while answering."}</span>
            {onRetry && (
              <Button size="sm" onClick={onRetry}>
                Try again
              </Button>
            )}
          </div>
        )}
        {message.sources && message.sources.length > 0 && !streaming && <SourceList sources={message.sources} />}
        {!streaming && message.status !== "error" && message.content && <MessageActions message={message} onRetry={isLast ? onRetry : undefined} onFeedback={onFeedback} />}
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
};

/** The scrolling conversation. It follows a streaming reply while you are at the bottom, leaves you
 *  alone when you scroll up, and offers a button back to the latest message. Screen readers hear
 *  each reply once, when it is complete, instead of every word as it streams. */
export function ChatThread({ messages, activity, assistantName = "Assistant", avatar, onRetry, onEdit, onFeedback, empty, label = "Conversation", className, ...props }: ChatThreadProps) {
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

  useEffect(() => {
    if (last?.role !== "assistant") return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (lastStatus === "done") setAnnounce(`${assistantName} replied: ${last.content.slice(0, 280)}`);
    else if (lastStatus === "error") setAnnounce(`${assistantName} could not answer.`);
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
          Latest
        </button>
      )}
      <p className="nv-sr-only" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}

/* ---------- Composer ---------- */

export type ChatComposerProps = {
  onSend: (text: string, attachments: Attachment[]) => void;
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
  placeholder = "Ask anything",
  label = "Message",
  attachments = false,
  tools,
  disclaimer = "AI can make mistakes. Check important information.",
  draft = "",
  draftKey,
  disabled,
  autoFocus,
  className,
}: ChatComposerProps) {
  const id = useId();
  const [text, setText] = useState(draft);
  const [files, setFiles] = useState<Attachment[]>([]);
  const area = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);

  useEffect(() => {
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
    setText("");
    setFiles([]);
    area.current?.focus();
  };
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    } else if (e.key === "Escape" && busy) {
      onStop?.();
    }
  };

  return (
    <form className={cx("nv-composer", className)} onSubmit={submit} aria-label="Send a message">
      <div className="nv-composer__box">
        {files.length > 0 && (
          <ul className="nv-composer__files" aria-label="Files to send">
            {files.map((f) => (
              <li key={f.id}>
                <Icon name="doc" />
                <span>{f.name}</span>
                <button type="button" aria-label={`Remove ${f.name}`} onClick={() => setFiles((all) => all.filter((x) => x.id !== f.id))}>
                  <Icon name="close" />
                </button>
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
          onChange={(e) => setText(e.target.value)}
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
                  setFiles((all) => [...all, ...picked.filter((p) => !all.some((a) => a.id === p.id))]);
                  e.target.value = "";
                }}
              />
              <Tooltip content="Attach files">
                <button type="button" className="nv-composer__icon" aria-label="Attach files" onClick={() => picker.current?.click()} disabled={disabled}>
                  <Icon name="paperclip" />
                </button>
              </Tooltip>
            </>
          )}
          <div className="nv-composer__tools">{tools}</div>
          {busy ? (
            <button type="button" className="nv-composer__send" data-stop="" aria-label="Stop answering" onClick={onStop}>
              <Icon name="stop" />
            </button>
          ) : (
            <button type="submit" className="nv-composer__send" aria-label="Send" disabled={!canSend}>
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
