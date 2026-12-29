"use client";

import { useEffect, useId, useRef, useState, type ClipboardEvent, type DragEvent, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { ActionList } from "../components/action-list.tsx";
import { ModelPicker } from "../components/blocks.tsx";
import { Popup } from "../components/overlays.tsx";
import { Tooltip } from "../components/tooltip.tsx";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { isRtl, useIsoLayoutEffect } from "../lib/hooks.ts";
import { waveform } from "../icons/media.ts";
import { Icon, type IconSource } from "../lib/icons.tsx";
import { reducedMotion, useHeightMotion } from "../lib/motion.ts";
import { useEntrance } from "../lib/press.tsx";
import { AttachmentTray } from "./asking.tsx";
import type { ModelOption } from "./assistant.tsx";
import type { Attachment } from "./types.ts";
import { formatClock, useRecorder, type Recording } from "../lib/voice.ts";
import { Waveform } from "./voice.tsx";

/* ---------- Mention ---------- */

/** Something people can point at with “@”: a call, an order, a file, a person. */
export type Mention = {
  id: string;
  label: string;
  /** A quiet detail after the name, like “Today”. */
  meta?: string;
  icon?: IconSource;
  /** Things with the same group are listed together. */
  group?: string;
  href?: string;
};

/** The small label a mention becomes inside the message. */
export function MentionTag({ mention, onRemove, className }: { mention: Mention; onRemove?: () => void; className?: string }) {
  const tr = useLabels();
  const entering = useEntrance();
  return (
    <span className={cx("nv-mention", className)} data-enter={entering || undefined}>
      <Icon name={mention.icon ?? "doc"} />
      <span className="nv-mention__label">{mention.label}</span>
      {mention.meta && <span className="nv-mention__meta">{mention.meta}</span>}
      {onRemove && (
        <button type="button" className="nv-mention__remove" aria-label={tr("Remove {label}", { label: mention.label })} onClick={onRemove}>
          <Icon name="close" />
        </button>
      )}
    </span>
  );
}

const optionId = (id: string, m: Mention) => `${id}-${m.id.replace(/[^\w-]/g, "_")}`;

/** The list that opens on “@”. The text box keeps the focus; `active` is the row it points at. */
export function MentionList({ id, items, query = "", active, onPick, side = "top", className }: { id: string; items: Mention[]; query?: string; active: number; onPick: (m: Mention) => void; side?: "top" | "bottom"; className?: string }) {
  const tr = useLabels();
  const list = useRef<HTMLDivElement>(null);
  const entering = useEntrance();
  useIsoLayoutEffect(() => {
    list.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.scrollIntoView?.({ block: "nearest" });
  }, [active]);
  if (!items.length)
    return (
      <p className={cx("nv-mentions", "nv-mentions--none", className)} data-side={side} role="status">
        {tr("Nothing called “")}{query}{tr("”. Keep typing to leave it as text.")}
      </p>
    );
  const groups = [...new Set(items.map((m) => m.group ?? ""))];
  return (
    <div ref={list} id={id} role="listbox" aria-label={tr("Add to your message")} className={cx("nv-mentions", className)} data-side={side} data-enter={entering || undefined}>
      {groups.map((g) => (
        <div key={g} role="group" aria-label={g || tr("Suggestions")}>
          {g && (
            <p className="nv-mentions__group" aria-hidden="true">
              {g}
            </p>
          )}
          {items.map(
            (m, i) =>
              (m.group ?? "") === g && (
                <div
                  key={m.id}
                  id={optionId(id, m)}
                  role="option"
                  aria-selected={i === active}
                  className="nv-mentions__item"
                  // Keeps the focus, and the caret, in the message.
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => onPick(m)}
                >
                  <Icon name={m.icon ?? "doc"} />
                  <span>{m.label}</span>
                  {m.meta && <small>{m.meta}</small>}
                </div>
              ),
          )}
        </div>
      ))}
    </div>
  );
}

/* ---------- Ideas ---------- */

export type Idea = { prompt: string; /** Shorter words for the button. */ label?: string; icon?: IconSource };

/** What to ask next, in one line that scrolls sideways. */
export function IdeaStrip({ ideas, onPick, label: labelProp, className }: { ideas: Idea[]; onPick: (prompt: string) => void; label?: string; className?: string }) {
  const tr = useLabels();
  const label = labelProp === undefined ? tr("Ideas for what to ask next") : labelProp;
  const row = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: true });
  const entering = useEntrance();
  const measure = () => {
    const el = row.current;
    if (!el) return;
    const start = Math.abs(el.scrollLeft) < 4;
    const end = Math.abs(el.scrollLeft) + el.clientWidth > el.scrollWidth - 4;
    setEdge((e) => (e.start === start && e.end === end ? e : { start, end }));
  };
  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ideas]);
  const go = (way: 1 | -1) => row.current?.scrollBy({ left: way * (isRtl(row.current) ? -1 : 1) * row.current.clientWidth * 0.7, behavior: reducedMotion() ? "auto" : "smooth" });
  return (
    <div className={cx("nv-ideas", className)} data-start={edge.start || undefined} data-end={edge.end || undefined} data-enter={entering || undefined}>
      {!edge.start && (
        <button type="button" className="nv-ideas__go" aria-label={tr("Earlier ideas")} onClick={() => go(-1)}>
          <Icon name="chevron-left" />
        </button>
      )}
      <ul ref={row} aria-label={label} onScroll={measure}>
        {ideas.map((x, i) => (
          <li key={x.prompt} style={{ animationDelay: `${i * 40}ms` }}>
            <button type="button" className="nv-ideas__idea" onClick={() => onPick(x.prompt)}>
              {x.icon && <Icon name={x.icon} />}
              {x.label ?? x.prompt}
            </button>
          </li>
        ))}
      </ul>
      {!edge.end && (
        <button type="button" className="nv-ideas__go" aria-label={tr("More ideas")} onClick={() => go(1)}>
          <Icon name="chevron-right" />
        </button>
      )}
    </div>
  );
}

/* ---------- Drop area ---------- */

/** Turns what somebody pasted into a web address, or null when it isn't one. */
export function readLink(text: string): Mention | null {
  const t = text.trim();
  if (!t || /\s/.test(t)) return null;
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(t) ? t : `https://${t}`);
    if (!/^https?:$/.test(url.protocol) || !/\.[a-z]{2,}$/i.test(url.hostname)) return null;
    const path = url.pathname.replace(/\/$/, "");
    return { id: url.href, label: url.hostname.replace(/^www\./, "") + (path.length > 18 ? `${path.slice(0, 17)}…` : path), icon: "link", href: url.href };
  } catch {
    return null;
  }
}

export type DropAreaProps = {
  onFiles: (files: File[]) => void;
  /** Lets people add a web address. */
  onLink?: (link: Mention) => void;
  /** Types to accept, like "image/*,.pdf". */
  accept?: string;
  title?: string;
  /** What it takes, in a few words. */
  hint?: string;
  /** Something is being held over it. AskComposer sets this; on its own the area works it out. */
  over?: boolean;
  onClose?: () => void;
  /** More ways to add something, as buttons. */
  children?: ReactNode;
  className?: string;
};

/** The doorway for files. The arch opens while something is held over it. Dragging is never the only way. */
export function DropArea({ onFiles, onLink, accept, title: titleProp, hint: hintProp, over: given, onClose, children, className }: DropAreaProps) {
  const tr = useLabels();
  const title = titleProp === undefined ? tr("Drop it here") : titleProp;
  const hint = hintProp === undefined ? tr("Photos, documents, voice notes and links") : hintProp;
  const id = useId();
  const [own, setOwn] = useState(false);
  const [link, setLink] = useState<string | null>(null);
  const [bad, setBad] = useState(false);
  const pick = useRef<HTMLInputElement>(null);
  const photo = useRef<HTMLInputElement>(null);
  const over = given ?? own;
  // Leaving the link box gives the focus back to the button that opened it.
  const ways = useRef<HTMLDivElement>(null);
  const back = useRef(false);
  const closeLink = () => {
    back.current = true;
    setLink(null);
    setBad(false);
  };
  useEffect(() => {
    if (link !== null || !back.current) return;
    back.current = false;
    ways.current?.querySelectorAll<HTMLElement>("button")[1]?.focus();
  }, [link]);
  const entering = useEntrance();
  const take = (list: FileList | null) => list?.length && onFiles([...list]);
  const addLink = () => {
    const found = readLink(link ?? "");
    if (!found) return setBad(true);
    onLink?.(found);
    closeLink();
  };
  return (
    <div
      className={cx("nv-drop", className)}
      data-over={over || undefined}
      data-enter={entering || undefined}
      role="group"
      aria-label={title}
      onDragOver={given === undefined ? (e) => (e.preventDefault(), setOwn(true)) : undefined}
      onDragLeave={given === undefined ? (e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOwn(false) : undefined}
      onDrop={
        given === undefined
          ? (e) => {
              e.preventDefault();
              setOwn(false);
              take(e.dataTransfer.files);
            }
          : undefined
      }
    >
      <svg className="nv-drop__arch" viewBox="0 0 48 42" aria-hidden="true">
        <path d="M4 41V23a20 20 0 0140 0v18" />
        <path d="M13 41V23a11 11 0 0122 0v18" />
      </svg>
      {link === null ? (
        <>
          <p className="nv-drop__text">
            <strong>{over ? tr("Let go to add it") : title}</strong>
            <span>{hint}</span>
          </p>
          <div ref={ways} className="nv-drop__ways">
            <button type="button" className="nv-drop__way" onClick={() => pick.current?.click()}>
              {tr("Browse")}
            </button>
            {onLink && (
              <button type="button" className="nv-drop__way" onClick={() => setLink("")}>
                {tr("Paste a link")}
              </button>
            )}
            <button type="button" className="nv-drop__way nv-drop__way--touch" onClick={() => photo.current?.click()}>
              {tr("Take a photo")}
            </button>
            {children}
            {onClose && (
              <button type="button" className="nv-ask__icon nv-drop__close" aria-label={tr("Close")} onClick={onClose}>
                <Icon name="close" />
              </button>
            )}
          </div>
        </>
      ) : (
        <div className="nv-drop__link">
          <label htmlFor={`${id}-link`} className="nv-sr-only">
            {tr("Web address")}
          </label>
          <input
            id={`${id}-link`}
            className="nv-field"
            inputMode="url"
            autoComplete="off"
            placeholder="example.com/price-list"
            // The person just pressed “Paste a link”, so this is where they are going.
            autoFocus
            value={link}
            aria-invalid={bad || undefined}
            aria-describedby={bad ? `${id}-bad` : undefined}
            onChange={(e) => (setLink(e.target.value), setBad(false))}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addLink();
              } else if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                closeLink();
              }
            }}
          />
          <button type="button" className="nv-drop__way" onClick={addLink}>
            {tr("Add link")}
          </button>
          <button type="button" className="nv-ask__icon" aria-label={tr("Back")} onClick={closeLink}>
            <Icon name="close" />
          </button>
          {bad && (
            <p id={`${id}-bad`} role="alert">
              {tr("Enter a web address, like example.com/price-list.")}
            </p>
          )}
        </div>
      )}
      <input ref={pick} type="file" multiple hidden accept={accept} onChange={(e) => (take(e.target.files), (e.target.value = ""))} />
      <input ref={photo} type="file" accept="image/*" capture="environment" hidden onChange={(e) => (take(e.target.files), (e.target.value = ""))} />
    </div>
  );
}

/* ---------- Recording bar ---------- */

export type RecordingBarProps = {
  state: "asking" | "recording" | "paused";
  /** Seconds so far. */
  elapsed: number;
  /** The live sound, from useMicrophone or useRecorder. */
  analyser?: AnalyserNode | null;
  /** Drawn when there is no live sound, from 0 to 1. */
  peaks?: number[];
  /** What went wrong, and what to do about it. */
  error?: string | null;
  onCancel: () => void;
  onPause: () => void;
  onResume: () => void;
  onDone: () => void;
  doneLabel?: string;
  className?: string;
};

/** A note being recorded, in one line: cancel, the time, the sound, pause, and use it. */
export function RecordingBar({ state, elapsed, analyser, peaks, error, onCancel, onPause, onResume, onDone, doneLabel: doneLabelProp, className }: RecordingBarProps) {
  const tr = useLabels();
  const doneLabel = doneLabelProp === undefined ? tr("Use this note") : doneLabelProp;
  const entering = useEntrance();
  const done = useRef<HTMLButtonElement>(null);
  const paused = state === "paused";
  return (
    <div className={cx("nv-recbar", className)} data-state={error ? "error" : state} data-enter={entering || undefined} role="group" aria-label={tr("Voice note")}>
      <button type="button" className="nv-recbar__cancel" onClick={onCancel}>
        {error ? tr("Close") : tr("Cancel")}
      </button>
      {error ? (
        <p role="alert">{error}</p>
      ) : state === "asking" ? (
        <p role="status">{tr("Allow the microphone to start")}</p>
      ) : (
        <div className="nv-recbar__live">
          <span className="nv-recbar__dot" aria-hidden="true" />
          <span className="nv-sr-only" role="status">
            {paused ? tr("Paused") : tr("Recording")}
          </span>
          <time>{formatClock(elapsed)}</time>
          <Waveform analyser={paused ? null : analyser} peaks={peaks} label={paused ? tr("Paused") : tr("Sound level")} />
        </div>
      )}
      {!error && (
        <>
          <button type="button" className="nv-ask__icon nv-ask__icon--line" aria-label={paused ? tr("Resume") : tr("Pause")} disabled={state === "asking"} onClick={paused ? onResume : onPause}>
            <Icon key={state} name={paused ? "mic" : "pause"} />
          </button>
          <button ref={done} type="button" className="nv-ask__send" aria-label={doneLabel} disabled={state === "asking"} onClick={onDone}>
            <Icon name="check" />
          </button>
        </>
      )}
    </div>
  );
}

/* ---------- AskComposer ---------- */

export type AskTool = { id: string; label: string; icon: IconSource; description?: string };

/** Everything that goes with the words. */
export type AskExtras = {
  mentions: Mention[];
  /** Files, photos and voice notes. */
  files: Attachment[];
  /** Ids of the tools that were on. */
  tools: string[];
  model?: string;
};

export type AskComposerProps = {
  onSend: (text: string, extras: AskExtras) => void;
  /** The AI is answering: Send becomes Stop. */
  busy?: boolean;
  onStop?: () => void;
  placeholder?: string;
  /** Names the text box for screen readers. */
  label?: string;
  /** What “@” offers. */
  mentions?: Mention[];
  models?: ModelOption[];
  defaultModel?: string;
  /** Tools for the next message. The first two sit in the bar, all of them in the menu. */
  tools?: AskTool[];
  defaultTools?: string[];
  /** What to ask next. They take the place of the tools until people type or close them. */
  ideas?: Idea[];
  /** Lets people add files and links. A string limits the types, like "image/*,.pdf". */
  attachments?: boolean | string;
  /** Lets people record a note. It goes with the message as a file, or as text with `transcribe`. */
  voice?: boolean;
  /** Turns a recording into words. The words land in the box, where people can change them. */
  transcribe?: (recording: Recording) => Promise<string>;
  maxSeconds?: number;
  /** Starts a spoken conversation. While the box is empty, Send becomes the button for it. */
  onTalk?: () => void;
  /** One line until somebody uses it. Good at the foot of a page. */
  compact?: boolean;
  /** Start with this in the box. */
  defaultText?: string;
  defaultMentions?: Mention[];
  /** Start with the files doorway open. */
  defaultMode?: "write" | "add";
  /** A short line under the box. Say that AI can be wrong. */
  disclaimer?: ReactNode;
  disabled?: boolean;
  autoFocus?: boolean;
  className?: string;
};

type Mode = "write" | "add" | "record";

const carries = (e: { dataTransfer: DataTransfer | null }) => !!e.dataTransfer && [...e.dataTransfer.types].some((t) => t === "Files" || t === "text/uri-list");

/** One box that changes shape. People write in it, point at things with “@”, drop files on it, and
 *  talk to it, and what they were doing is still there when it changes back. */
export function AskComposer({
  onSend,
  busy = false,
  onStop,
  placeholder: placeholderProp,
  label: labelProp,
  mentions = [],
  models,
  defaultModel,
  tools = [],
  defaultTools = [],
  ideas = [],
  attachments = false,
  voice = false,
  transcribe,
  maxSeconds = 300,
  onTalk,
  compact = false,
  defaultText = "",
  defaultMentions = [],
  defaultMode = "write",
  disclaimer,
  disabled,
  autoFocus,
  className,
}: AskComposerProps) {
  const tr = useLabels();
  const placeholder = placeholderProp === undefined ? tr("Ask anything") : placeholderProp;
  const label = labelProp === undefined ? tr("Message") : labelProp;
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState(defaultText);
  const [added, setAdded] = useState<Mention[]>(defaultMentions);
  const [files, setFiles] = useState<Attachment[]>([]);
  const [model, setModel] = useState(defaultModel ?? models?.[0]?.id);
  const [on, setOn] = useState<string[]>(defaultTools);
  const [mode, setMode] = useState<Mode>(defaultMode);
  const [over, setOver] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [open, setOpen] = useState(false);
  const [writing, setWriting] = useState(false);
  const [note, setNote] = useState("");

  /* Ideas: closing them lasts until there are new ones. */
  const ideaKey = ideas.map((x) => x.prompt).join("|");
  const [closedIdeas, setClosedIdeas] = useState("");
  const showIdeas = mode === "write" && ideas.length > 0 && closedIdeas !== ideaKey && !text && !added.length && !files.length;

  /* “@” */
  const [at, setAt] = useState<{ start: number; end: number; q: string } | null>(null);
  const [active, setActive] = useState(0);
  const [side, setSide] = useState<"top" | "bottom">("top");
  const found = at ? mentions.filter((m) => !added.some((a) => a.id === m.id) && `${m.label} ${m.meta ?? ""} ${m.group ?? ""}`.toLowerCase().includes(at.q.toLowerCase())) : [];
  const groups = [...new Set(found.map((m) => m.group ?? ""))];
  const options = groups.flatMap((g) => found.filter((m) => (m.group ?? "") === g)).slice(0, 6);
  const listOpen = !!at && mentions.length > 0 && mode === "write";
  const spot = Math.min(active, Math.max(0, options.length - 1));
  const look = (value: string, caret: number) => {
    const hit = mentions.length ? /(^|\s)@([^\s@]{0,24})$/.exec(value.slice(0, caret)) : null;
    if (hit && !at) setSide((form.current?.getBoundingClientRect().top ?? 999) < 400 ? "bottom" : "top");
    setAt(hit ? { start: caret - hit[2].length - 1, end: caret, q: hit[2] } : null);
    setActive(0);
  };
  const addMention = (m: Mention) => setAdded((all) => (all.some((a) => a.id === m.id) ? all : [...all, m]));
  const pickMention = (m: Mention) => {
    if (at) setText((text.slice(0, at.start) + text.slice(at.end)).replace(/^\s+/, ""));
    addMention(m);
    setAt(null);
    area.current?.focus();
  };

  /* Pictures are shown while they wait to be sent. */
  const urls = useRef(new Map<string, string>());
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  useEffect(() => {
    const map = urls.current;
    return () => map.forEach((u) => URL.revokeObjectURL(u));
  }, []);
  const forget = (which?: string) => {
    urls.current.forEach((u, key) => {
      if (which !== undefined && key !== which) return;
      URL.revokeObjectURL(u);
      urls.current.delete(key);
    });
    setThumbs(Object.fromEntries(urls.current));
  };
  const addFiles = (list: File[]) => {
    const next = list.map((file) => ({ id: `${file.name}-${file.size}-${file.lastModified}`, name: file.name, size: file.size, type: file.type, file }));
    for (const f of next) if (f.type.startsWith("image/") && !urls.current.has(f.id) && typeof URL.createObjectURL === "function") urls.current.set(f.id, URL.createObjectURL(f.file));
    setThumbs(Object.fromEntries(urls.current));
    setFiles((all) => [...all, ...next.filter((n) => !all.some((a) => a.id === n.id))]);
    if (next.length) setNote(next.length === 1 ? tr("Added {name}", { name: next[0].name }) : tr("Added {count} files", { count: next.length }));
  };

  /* Going from one shape to another keeps the keyboard where the person is. */
  const moveFocus = useRef(false);
  const go = (next: Mode) => {
    moveFocus.current = true;
    setAt(null);
    setMode(next);
  };
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    if (mode === "write") area.current?.focus();
    else form.current?.querySelector<HTMLElement>(mode === "add" ? ".nv-drop__way" : ".nv-recbar__cancel")?.focus();
  }, [mode]);

  /* Files held anywhere over the page open the doorway, so people can see where to let go. */
  useEffect(() => {
    if (!attachments || disabled) return;
    let opened = false;
    const enter = (e: globalThis.DragEvent) => {
      if (opened || !carries(e)) return;
      opened = true;
      setDragging(true);
      setMode((m) => (m === "write" ? "add" : m));
    };
    const end = () => {
      if (!opened) return;
      opened = false;
      setDragging(false);
      setOver(false);
      setMode((m) => (m === "add" ? "write" : m));
    };
    const leave = (e: globalThis.DragEvent) => !e.relatedTarget && end();
    window.addEventListener("dragenter", enter);
    window.addEventListener("dragleave", leave);
    window.addEventListener("dragend", end);
    window.addEventListener("drop", end);
    return () => {
      window.removeEventListener("dragenter", enter);
      window.removeEventListener("dragleave", leave);
      window.removeEventListener("dragend", end);
      window.removeEventListener("drop", end);
    };
  }, [attachments, disabled]);
  const accepted = (f: File) => {
    if (typeof attachments !== "string") return true;
    return attachments.split(",").some((rule) => {
      const r = rule.trim().toLowerCase();
      if (r.startsWith(".")) return f.name.toLowerCase().endsWith(r);
      return r.endsWith("/*") ? f.type.startsWith(r.slice(0, -1)) : f.type === r;
    });
  };
  const receive = (list: File[]) => {
    const good = list.filter(accepted);
    addFiles(good);
    if (good.length < list.length) setNote(tr("{count} not added. This takes {attachments}.", { count: list.length - good.length, attachments: String(attachments) }));
  };
  const drop = {
    onDragOver: (e: DragEvent) => {
      if (!attachments || !carries(e)) return;
      e.preventDefault();
      setOver(true);
    },
    onDragLeave: (e: DragEvent) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false);
    },
    onDrop: (e: DragEvent) => {
      if (!attachments || !carries(e)) return;
      e.preventDefault();
      setOver(false);
      const list = [...e.dataTransfer.files];
      const link = list.length ? null : readLink(e.dataTransfer.getData("text/uri-list").split("\n")[0]);
      if (link) addMention(link);
      receive(list);
      go("write");
    },
  };
  const paste = (e: ClipboardEvent) => {
    const list = [...e.clipboardData.files];
    if (!attachments || !list.length) return;
    e.preventDefault();
    receive(list);
  };

  /* Voice */
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const recorder = useRecorder({
    maxSeconds,
    onStop: async (r) => {
      go("write");
      if (transcribe) {
        setWriting(true);
        try {
          const words = await transcribe(r);
          if (alive.current) setText((t) => (t ? `${t.trimEnd()} ${words}` : words));
        } catch {
          if (alive.current) setNote(tr("That couldn’t be turned into words. The recording is attached instead."));
          if (alive.current) keepNote(r);
        }
        if (alive.current) setWriting(false);
      } else keepNote(r);
    },
  });
  const keepNote = (r: Recording) => {
    const name = tr("Voice note {time}", { time: formatClock(r.duration) });
    const file = new File([r.blob], name, { type: r.mimeType });
    setFiles((all) => [...all, { id: `voice-${r.url}`, name, size: file.size, type: file.type, file }]);
    setNote(tr("{name} added", { name }));
  };
  const record = () => {
    go("record");
    void recorder.start();
  };
  const cancelNote = () => {
    recorder.discard();
    go("write");
  };

  /* One line at rest; opens when used, closes when people go elsewhere and left nothing in it. */
  const filled = !!text || added.length > 0 || files.length > 0 || mode !== "write" || writing;
  const wide = !compact || open || filled || showIdeas;
  useEffect(() => {
    if (!compact || !open) return;
    const away = (e: PointerEvent) => {
      const t = e.target as Element;
      if (!form.current?.contains(t) && !t.closest?.(".nv-popup, [popover]")) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [compact, open]);

  const box = useHeightMotion<HTMLDivElement>(`${mode}${wide}${showIdeas}${added.length}${files.length}`);

  const canSend = !disabled && !busy && !writing && (!!text.trim() || added.length > 0 || files.length > 0);
  const submit = (words = text) => {
    onSend(words.trim(), { mentions: added, files, tools: on, model });
    setText("");
    setAdded([]);
    setFiles([]);
    setNote("");
    forget();
    setAt(null);
    area.current?.focus();
  };
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (listOpen && options.length) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        return setActive((spot + (e.key === "ArrowDown" ? 1 : -1) + options.length) % options.length);
      }
      if ((e.key === "Enter" && !e.shiftKey) || e.key === "Tab") {
        e.preventDefault();
        return pickMention(options[spot]);
      }
    }
    if (e.key === "Escape") {
      if (listOpen) {
        e.preventDefault();
        setAt(null);
      } else if (busy) onStop?.();
      return;
    }
    const caret = e.currentTarget;
    if (e.key === "Backspace" && caret.selectionStart === 0 && caret.selectionEnd === 0 && added.length) {
      e.preventDefault();
      setNote(tr("Removed {name}", { name: added[added.length - 1].label }));
      return setAdded(added.slice(0, -1));
    }
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (canSend) submit();
    }
  };
  const toggle = (tool: string) => setOn((all) => (all.includes(tool) ? all.filter((t) => t !== tool) : [...all, tool]));
  const recState = recorder.state === "paused" ? "paused" : recorder.state === "recording" ? "recording" : "asking";

  return (
    <form
      ref={form}
      className={cx("nv-ask", className)}
      aria-label={tr("Send a message")}
      data-mode={mode}
      data-wide={wide || undefined}
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        if (canSend) submit();
      }}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || mode === "write") return;
        e.preventDefault();
        if (mode === "record") cancelNote();
        else go("write");
      }}
      {...drop}
    >
      {listOpen && <MentionList id={`${id}-at`} items={options} query={at.q} active={spot} onPick={pickMention} side={side} />}
      <div ref={box} className="nv-ask__box">
        {mode === "add" ? (
          <DropArea
            onFiles={(list) => (receive(list), go("write"))}
            onLink={(link) => (addMention(link), go("write"))}
            accept={typeof attachments === "string" ? attachments : undefined}
            title={dragging ? tr("Drop it here") : tr("Add files or links")}
            over={over}
            onClose={() => go("write")}
          />
        ) : mode === "record" ? (
          <RecordingBar
            state={recState}
            elapsed={recorder.elapsed}
            analyser={recorder.mic.analyser}
            error={recorder.supported ? recorder.mic.error : tr("This browser can’t record. Try a recent Chrome, Edge, Safari or Firefox.")}
            onCancel={cancelNote}
            onPause={recorder.pause}
            onResume={recorder.resume}
            onDone={recorder.stop}
          />
        ) : (
          <>
            <div className="nv-ask__field" data-long={text.length > 44 || text.includes("\n") || undefined}>
              <AttachmentTray
                label={tr("Files to send")}
                items={files.map((f) => ({ id: f.id, name: f.name, size: f.size, type: f.type, previewUrl: thumbs[f.id] }))}
                onRemove={(fid) => {
                  forget(fid);
                  setFiles((all) => all.filter((f) => f.id !== fid));
                  area.current?.focus();
                }}
              />
              {added.map((m) => (
                <MentionTag
                  key={m.id}
                  mention={m}
                  onRemove={() => {
                    setAdded((all) => all.filter((a) => a.id !== m.id));
                    area.current?.focus();
                  }}
                />
              ))}
              <label htmlFor={id} className="nv-sr-only">
                {label}
              </label>
              <textarea
                ref={area}
                id={id}
                rows={1}
                value={text}
                placeholder={writing ? tr("Writing out your note…") : added.length || files.length ? tr("What should happen with this?") : placeholder}
                disabled={disabled}
                autoFocus={autoFocus}
                aria-describedby={disclaimer ? `${id}-d` : undefined}
                aria-autocomplete={mentions.length ? "list" : undefined}
                aria-controls={listOpen && options.length ? `${id}-at` : undefined}
                aria-activedescendant={listOpen && options.length ? optionId(`${id}-at`, options[spot]) : undefined}
                onFocus={() => compact && setOpen(true)}
                onChange={(e) => {
                  setText(e.target.value);
                  look(e.target.value, e.target.selectionStart);
                }}
                onClick={(e) => look(text, e.currentTarget.selectionStart)}
                onBlur={() => setAt(null)}
                onPaste={paste}
                onKeyDown={onKeyDown}
              />
            </div>
            {showIdeas ? (
              <button type="button" className="nv-ask__icon nv-ask__first" aria-label={tr("Hide ideas")} onClick={() => (setClosedIdeas(ideaKey), area.current?.focus())}>
                <Icon name="close" />
              </button>
            ) : (
              attachments && (
                <button type="button" className="nv-ask__icon nv-ask__first" aria-label={tr("Add files or links")} disabled={disabled} onClick={() => go("add")}>
                  <Icon name="plus" />
                </button>
              )
            )}
            {wide && (
              <div className="nv-ask__middle">
                {showIdeas ? (
                  <IdeaStrip
                    ideas={ideas}
                    onPick={(prompt) => {
                      if (!busy && !disabled) return submit(prompt);
                      setText(prompt);
                      area.current?.focus();
                    }}
                  />
                ) : (
                  <>
                    {models && model && (
                      <span className="nv-ask__model">
                        <ModelPicker models={models} value={model} onChange={setModel} />
                      </span>
                    )}
                    {tools.slice(0, 2).map((t) => (
                      <Tooltip key={t.id} content={t.label} describes={false}>
                        <button type="button" className="nv-ask__icon nv-ask__tool" aria-label={t.label} aria-pressed={on.includes(t.id)} disabled={disabled} onClick={() => toggle(t.id)}>
                          <Icon name={t.icon} />
                        </button>
                      </Tooltip>
                    ))}
                    {tools.length > 0 && (
                      <Popup
                        label={tr("Tools")}
                        className="nv-ask__menu"
                        trigger={(p) => (
                          <button {...p} type="button" className="nv-ask__icon" data-few={tools.length <= 2 || undefined} disabled={disabled} aria-label={on.length ? tr("Tools, {count} on", { count: on.length }) : tr("Tools")}>
                            <Icon name="more" />
                          </button>
                        )}
                      >
                        <ActionList label={tr("Tools")} selectionMode="multiple" selected={on} onSelectedChange={setOn} items={tools.map((t) => ({ id: t.id, label: t.label, description: t.description, leading: t.icon }))} />
                      </Popup>
                    )}
                  </>
                )}
              </div>
            )}
            <div className="nv-ask__end">
              {voice && (
                <button type="button" className="nv-ask__icon" aria-label={tr("Record a note")} disabled={disabled || writing} onClick={record}>
                  <Icon name="mic" />
                </button>
              )}
              {busy ? (
                <button key="stop" type="button" className="nv-ask__send" aria-label={tr("Stop answering")} onClick={onStop}>
                  <SwapIcon name="stop" />
                </button>
              ) : onTalk && !filled ? (
                <button key="talk" type="button" className="nv-ask__send nv-ask__talk" aria-label={tr("Talk instead of writing")} disabled={disabled} onClick={onTalk}>
                  <SwapIcon name={waveform} />
                </button>
              ) : (
                <button key="send" type="submit" className="nv-ask__send" aria-label={tr("Send")} disabled={!canSend}>
                  <SwapIcon name="arrow-up" />
                </button>
              )}
            </div>
          </>
        )}
      </div>
      <p className="nv-sr-only" role="status">
        {note}
      </p>
      {disclaimer && (
        <p id={`${id}-d`} className="nv-composer__disclaimer">
          {disclaimer}
        </p>
      )}
    </form>
  );
}

function SwapIcon({ name }: { name: IconSource }) {
  const entering = useEntrance();
  return <Icon name={name} className={entering ? "nv-ask__swap" : undefined} />;
}
