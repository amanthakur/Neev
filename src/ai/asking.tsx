"use client";

import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { useHeightMotion } from "../lib/motion.ts";
import { Icon, type IconSource } from "../lib/icons.tsx";
import { Button } from "../components/button.tsx";
import { formatBytes } from "../components/file-uploader.tsx";
import { formatDuration } from "./duration.ts";
import { WorkMark } from "./work.tsx";

/* ---------- Web search ---------- */

export type WebSearchQuery = { id: string; text: string; status: "running" | "done" };
export type WebResult = { id: string; title: string; url: string; snippet?: string };

export type WebSearchProps = {
  queries: WebSearchQuery[];
  results: WebResult[];
  /** searching while queries run; done when the results are in. */
  status: "searching" | "done";
  defaultOpen?: boolean;
  className?: string;
};

const domainOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

/** What the assistant searched for and what it found, so people can see where an answer comes from
 *  and open the pages themselves. */
export function WebSearch({ queries, results, status, defaultOpen, className }: WebSearchProps) {
  const tr = useLabels();
  const [open, setOpen] = useState<boolean | null>(defaultOpen ?? null);
  const isOpen = open ?? status === "searching";
  const id = useId();
  const head =
    status === "searching"
      ? queries.length
        ? tr("Searching the web for “{query}”", { query: queries[queries.length - 1].text })
        : tr("Searching the web")
      : `${queries.length === 1 ? tr("Searched 1 query") : tr("Searched {count} queries", { count: queries.length })}, ${results.length === 1 ? tr("found 1 page") : tr("found {count} pages", { count: results.length })}`;
  const domains = [...new Set(results.map((r) => domainOf(r.url)))];
  const fold = useHeightMotion<HTMLDivElement>(isOpen);
  return (
    <div ref={fold} className={cx("nv-websearch", className)} data-status={status}>
      <button type="button" className="nv-websearch__head" aria-expanded={isOpen} aria-controls={id} onClick={() => setOpen(!isOpen)}>
        <Icon name={status === "searching" ? "loader" : "globe"} className={status === "searching" ? "nv-spin" : undefined} />
        <span className="nv-websearch__title">{head}</span>{" "}
        {!isOpen && domains.length > 0 && (
          <span className="nv-websearch__faces" aria-hidden="true">
            {domains.slice(0, 4).map((d) => (
              <span key={d} className="nv-websearch__favicon">
                {d[0]?.toUpperCase()}
              </span>
            ))}
          </span>
        )}
        <Icon name="chevron-right" className="nv-websearch__chev" />
      </button>
      {isOpen && (
        <div id={id} className="nv-websearch__body">
          <ul className="nv-websearch__queries" aria-label={tr("Searches")}>
            {queries.map((q) => (
              <li key={q.id} data-status={q.status}>
                <Icon name={q.status === "running" ? "loader" : "search"} className={q.status === "running" ? "nv-spin" : undefined} />
                {q.text}
                {q.status === "running" && <span className="nv-sr-only">{tr(", searching")}</span>}
              </li>
            ))}
          </ul>
          {results.length > 0 && (
            <ol className="nv-websearch__results" aria-label={tr("Pages found")}>
              {results.map((r) => (
                <li key={r.id}>
                  <a href={r.url} target="_blank" rel="noreferrer">
                    <span className="nv-websearch__favicon" aria-hidden="true">
                      {domainOf(r.url)[0]?.toUpperCase()}
                    </span>
                    <span className="nv-websearch__text">
                      <span className="nv-websearch__page">{r.title}</span>{" "}
                      <span className="nv-websearch__domain">{domainOf(r.url)}</span>{" "}
                      {r.snippet && <span className="nv-websearch__snippet">{r.snippet}</span>}
                    </span>
                    <span className="nv-sr-only"> {tr("(opens in a new tab)")}</span>
                  </a>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
      <span className="nv-sr-only" role="status">
        {status === "done" ? tr("Found {count} pages", { count: results.length }) : ""}
      </span>
    </div>
  );
}

/* ---------- Questionnaire ---------- */

export type QuestionOption = { value: string; label: string; description?: string };
export type Question = {
  id: string;
  /** The question, as a question. */
  prompt: string;
  /** single: pick one. multiple: pick any. text: type an answer. */
  type: "single" | "multiple" | "text";
  options?: QuestionOption[];
  /** Adds “Something else” with a text box, for single and multiple. */
  allowOther?: boolean;
  /** Hint for the text box. */
  placeholder?: string;
};
export type QuestionnaireAnswers = Record<string, string | string[]>;

export type QuestionnaireProps = {
  questions: Question[];
  /** Why the assistant is asking, in one line: “A few details so the report fits your shop.” */
  title?: string;
  onSubmit: (answers: QuestionnaireAnswers) => void;
  /** Lets people skip all questions and let the assistant decide. */
  onSkip?: () => void;
  submitLabel?: string;
  className?: string;
};

const OTHER = "__other__";

/** Clarifying questions an assistant asks before it starts, one at a time, with choices where it
 *  can offer them. Every question can be skipped; the assistant should then use a sensible default. */
export function Questionnaire({ questions, title, onSubmit, onSkip, submitLabel: submitLabelProp, className }: QuestionnaireProps) {
  const tr = useLabels();
  const submitLabel = submitLabelProp === undefined ? tr("Send answers") : submitLabelProp;
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<QuestionnaireAnswers>({});
  const [other, setOther] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const legend = useRef<HTMLLegendElement>(null);
  const moved = useRef(false);
  const id = useId();
  const q = questions[index];
  const last = index === questions.length - 1;

  useEffect(() => {
    if (moved.current) legend.current?.focus();
  }, [index]);

  if (done) {
    return (
      <div className={cx("nv-quiz", className)} data-done="">
        <p className="nv-quiz__sent" role="status">
          <Icon name="check-circle" /> {tr("Answers sent.")}
        </p>
      </div>
    );
  }
  if (!q) return null;

  const value = answers[q.id];
  const set = (v: string | string[]) => setAnswers((a) => ({ ...a, [q.id]: v }));
  const toggle = (v: string) => {
    const now = Array.isArray(value) ? value : [];
    set(now.includes(v) ? now.filter((x) => x !== v) : [...now, v]);
  };
  const go = (n: number) => {
    moved.current = true;
    setIndex(n);
  };
  const finish = () => {
    const out: QuestionnaireAnswers = {};
    for (const item of questions) {
      const a = answers[item.id];
      if (a === undefined) continue;
      const swap = (x: string) => (x === OTHER ? other[item.id]?.trim() || "" : x);
      out[item.id] = Array.isArray(a) ? a.map(swap).filter(Boolean) : swap(a);
    }
    setDone(true);
    onSubmit(out);
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (last) finish();
    else go(index + 1);
  };
  const otherChosen = value === OTHER || (Array.isArray(value) && value.includes(OTHER));
  const options = [...(q.options ?? []), ...(q.allowOther ? [{ value: OTHER, label: tr("Something else") }] : [])];

  return (
    <form className={cx("nv-quiz", className)} onSubmit={submit} aria-labelledby={title ? `${id}-t` : undefined}>
      <div className="nv-quiz__top">
        {title && (
          <p id={`${id}-t`} className="nv-quiz__title">
            {title}
          </p>
        )}
        {questions.length > 1 && (
          <span className="nv-quiz__count">
            {index + 1} {tr("of")} {questions.length}
          </span>
        )}
      </div>
      <fieldset className="nv-quiz__q">
        <legend ref={legend} tabIndex={-1} className="nv-quiz__prompt">
          {q.prompt}
        </legend>
        {q.type === "text" ? (
          <textarea
            className="nv-field nv-quiz__text"
            rows={3}
            aria-label={q.prompt}
            placeholder={q.placeholder}
            value={typeof value === "string" ? value : ""}
            onChange={(e) => set(e.target.value)}
          />
        ) : (
          <div className="nv-quiz__options">
            {options.map((o) => {
              const checked = q.type === "single" ? value === o.value : Array.isArray(value) && value.includes(o.value);
              return (
                <label key={o.value} className="nv-quiz__option" data-checked={checked || undefined}>
                  <input
                    type={q.type === "single" ? "radio" : "checkbox"}
                    name={`${id}-${q.id}`}
                    value={o.value}
                    checked={checked}
                    onChange={() => (q.type === "single" ? set(o.value) : toggle(o.value))}
                  />
                  <span className="nv-quiz__mark" aria-hidden="true">
                    {checked && <Icon name="check" />}
                  </span>
                  <span className="nv-quiz__label">
                    {o.label}
                    {"description" in o && o.description && <span className="nv-quiz__desc">{o.description}</span>}
                  </span>
                </label>
              );
            })}
            {otherChosen && (
              <input
                className="nv-field"
                aria-label={tr("Your answer")}
                placeholder={tr("Type your answer")}
                value={other[q.id] ?? ""}
                onChange={(e) => setOther((o) => ({ ...o, [q.id]: e.target.value }))}
              />
            )}
          </div>
        )}
      </fieldset>
      <div className="nv-quiz__actions">
        {onSkip && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setDone(true);
              onSkip();
            }}
          >
            {tr("Skip, decide for me")}
          </Button>
        )}
        <span className="nv-quiz__spacer" />
        {index > 0 && (
          <Button size="sm" onClick={() => go(index - 1)}>
            {tr("Back")}
          </Button>
        )}
        <Button size="sm" variant="primary" type="submit">
          {last ? submitLabel : value === undefined ? tr("Skip question") : tr("Next")}
        </Button>
      </div>
    </form>
  );
}

/* ---------- Attachment tray ---------- */

export type TrayItem = {
  id: string;
  name: string;
  size?: number;
  type?: string;
  /** A picture to show for images. Make it with URL.createObjectURL and revoke it when removed. */
  previewUrl?: string;
  status?: "uploading" | "done" | "error";
  /** From 0 to 1 while uploading. */
  progress?: number;
  error?: string;
};

export type AttachmentTrayProps = {
  items: TrayItem[];
  onRemove?: (id: string) => void;
  /** Names the list. */
  label?: string;
  className?: string;
};

export const kindIcon = (type = "", name = ""): IconSource => {
  if (type.startsWith("image/")) return "image";
  if (type.startsWith("audio/")) return "mic";
  if (/\.(csv|xlsx?)$/i.test(name) || type.includes("sheet") || type.includes("csv")) return "table";
  if (/\.(js|ts|tsx|py|json|html|css)$/i.test(name)) return "code";
  return "doc";
};

/** Files waiting to go with a message: pictures as thumbnails, other files as cards with their
 *  type and size, each with upload progress and a remove button. */
export function AttachmentTray({ items, onRemove, label: labelProp, className }: AttachmentTrayProps) {
  const tr = useLabels();
  const label = labelProp === undefined ? tr("Attached files") : labelProp;
  if (!items.length) return null;
  return (
    <ul className={cx("nv-tray", className)} aria-label={label}>
      {items.map((f) => {
        const ext = f.name.includes(".") ? f.name.split(".").pop()!.toUpperCase() : f.type?.startsWith("audio/") ? tr("Recording") : tr("FILE");
        return (
          <li key={f.id} className="nv-tray__item" data-status={f.status ?? "done"} data-image={f.previewUrl ? "" : undefined}>
            {f.previewUrl ? (
              <img src={f.previewUrl} alt={f.name} className="nv-tray__thumb" />
            ) : (
              <>
                <span className="nv-tray__icon" aria-hidden="true">
                  <Icon name={kindIcon(f.type, f.name)} />
                </span>
                <span className="nv-tray__text">
                  <span className="nv-tray__name">{f.name}</span>
                  <span className="nv-tray__meta">
                    {f.status === "error" ? f.error ?? tr("Upload failed") : f.status === "uploading" ? tr("Uploading {percent}%", { percent: Math.round((f.progress ?? 0) * 100) }) : [ext, f.size !== undefined ? formatBytes(f.size) : ""].filter(Boolean).join(", ")}
                  </span>
                </span>
              </>
            )}
            {f.status === "uploading" && (
              <span className="nv-tray__bar" role="progressbar" aria-label={tr("Uploading {name}", { name: f.name })} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((f.progress ?? 0) * 100)}>
                <span style={{ width: `${Math.round((f.progress ?? 0) * 100)}%` }} />
              </span>
            )}
            {onRemove && (
              <button type="button" className="nv-tray__remove" aria-label={tr("Remove {name}", { name: f.name })} onClick={() => onRemove(f.id)}>
                <Icon name="close" />
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- Working indicator ---------- */

export type WorkingIndicatorProps = {
  /** What is happening now, in plain words: “Reading 3 contracts”. */
  label: ReactNode;
  /** When work started, as Date.now(). Shows a timer. */
  startedAt?: number;
  onStop?: () => void;
  className?: string;
};

/** A line above the composer while the assistant works: what it is doing, for how long, and a Stop
 *  button that is always in reach. */
export function WorkingIndicator({ label, startedAt, onStop, className }: WorkingIndicatorProps) {
  const tr = useLabels();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (startedAt === undefined) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [startedAt]);
  const seconds = startedAt === undefined ? undefined : Math.max(0, Math.round((now - startedAt) / 1000));
  return (
    <div className={cx("nv-working", className)}>
      <WorkMark />
      <span className="nv-working__label" role="status">
        {label}
      </span>
      {seconds !== undefined && <span className="nv-working__time">{formatDuration(seconds)}</span>}
      {onStop && (
        <Button size="xs" icon="stop" onClick={onStop}>
          {tr("Stop")}
        </Button>
      )}
    </div>
  );
}

/* ---------- Prompt library ---------- */

export type SavedPrompt = {
  id: string;
  title: string;
  /** The text that goes into the composer. */
  prompt: string;
  category?: string;
  icon?: IconSource;
};

export type PromptLibraryProps = {
  prompts: SavedPrompt[];
  /** Called with the chosen prompt. Put its text in the composer; don't send it for them. */
  onPick: (prompt: SavedPrompt) => void;
  title?: string;
  className?: string;
};

/** Saved prompts and commands, searchable and grouped, for people who ask the same things often. */
export function PromptLibrary({ prompts, onPick, title: titleProp, className }: PromptLibraryProps) {
  const tr = useLabels();
  const title = titleProp === undefined ? tr("Prompt library") : titleProp;
  const [query, setQuery] = useState("");
  const id = useId();
  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const shown = prompts.filter((p) => !q || `${p.title} ${p.prompt} ${p.category ?? ""}`.toLowerCase().includes(q));
    const map = new Map<string, SavedPrompt[]>();
    for (const p of shown) map.set(p.category ?? tr("Saved"), [...(map.get(p.category ?? tr("Saved")) ?? []), p]);
    return [...map];
  }, [prompts, query, tr]);
  return (
    <section className={cx("nv-prompts-lib", className)} aria-labelledby={`${id}-t`}>
      <header className="nv-prompts-lib__head">
        <h3 id={`${id}-t`}>{title}</h3>
        <input type="search" className="nv-field" data-size="sm" aria-label={tr("Search {title}", { title: title.toLowerCase() })} placeholder={tr("Search prompts")} value={query} onChange={(e) => setQuery(e.target.value)} />
      </header>
      {groups.length ? (
        groups.map(([cat, list]) => (
          <div key={cat} className="nv-prompts-lib__group">
            <h4 id={`${id}-${cat}`}>{cat}</h4>
            <ul aria-labelledby={`${id}-${cat}`}>
              {list.map((p) => (
                <li key={p.id}>
                  <button type="button" onClick={() => onPick(p)}>
                    <Icon name={p.icon ?? "chat"} />
                    <span>
                      <strong>{p.title}</strong>
                      <span>{p.prompt}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))
      ) : (
        <p className="nv-prompts-lib__empty" role="status">
          {tr("No saved prompt matches “")}{query}”.
        </p>
      )}
    </section>
  );
}
